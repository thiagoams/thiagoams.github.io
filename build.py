#!/usr/bin/env python3
"""Read content/ and write the site into _site/."""

import html
import json
import re
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT / "content"
SITE = ROOT / "_site"
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
THUMB_WIDTH = 720


def markdown_paragraphs(text):
    blocks = []
    for chunk in text.replace("\r\n", "\n").split("\n\n"):
        chunk = chunk.strip()
        if not chunk:
            continue
        escaped = html.escape(chunk).replace("\n", "<br>")
        blocks.append(f"<p>{escaped}</p>")
    return "".join(blocks)


def rel_id(path):
    return path.relative_to(CONTENT).as_posix()


def public_file(path):
    return path.relative_to(ROOT).as_posix()


def title_from_stem(stem):
    cleaned = re.sub(r"[_\-]+", " ", stem).strip()
    return cleaned or stem


def is_image_file(path):
    name = path.name.lower()
    if name.startswith("."):
        return False
    if "-thumb." in name or name.endswith(".thumb.png") or name.endswith(".thumb.jpg"):
        return False
    return path.suffix.lower() in IMAGE_EXTS


def load_card(folder):
    meta = json.loads((folder / "card.json").read_text(encoding="utf-8"))
    card = {
        "title": meta.get("title", ""),
        "text": meta.get("text", ""),
        "link": meta.get("link", ""),
    }
    image = meta.get("image") or ""
    if image and (folder / image).exists():
        card["image"] = public_file(folder / image)
    return card


def make_thumb(source, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        image = image.convert("RGBA") if image.mode in ("P", "RGBA") else image.convert("RGB")
        width, height = image.size
        if width > THUMB_WIDTH:
            ratio = THUMB_WIDTH / width
            image = image.resize((THUMB_WIDTH, max(1, round(height * ratio))), Image.Resampling.LANCZOS)
        if dest.suffix.lower() in {".jpg", ".jpeg"}:
            if image.mode == "RGBA":
                background = Image.new("RGB", image.size, (243, 244, 245))
                background.paste(image, mask=image.split()[-1])
                image = background
            else:
                image = image.convert("RGB")
            image.save(dest, "JPEG", quality=85, optimize=True)
        else:
            image.save(dest, "PNG", optimize=True)


def loose_image_node(image_path, thumbs_needed):
    stem = image_path.stem
    folder = image_path.parent
    caption_path = folder / f"{stem}.txt"
    text = ""
    if caption_path.exists():
        text = caption_path.read_text(encoding="utf-8").strip()

    thumb_name = f"{stem}-thumb.jpg"
    thumb_source = folder / ".thumbs" / thumb_name
    thumbs_needed.append((image_path, thumb_source))

    node = {
        "id": rel_id(folder / stem),
        "title": title_from_stem(stem),
        "order": 0,
        "type": "image",
        "full": public_file(image_path),
        "thumb": public_file(thumb_source),
    }
    if text:
        node["text"] = text
    return node


def load_page(folder, thumbs_needed):
    meta = json.loads((folder / "page.json").read_text(encoding="utf-8"))
    node = {
        "id": rel_id(folder),
        "title": meta.get("title") or folder.name,
        "order": meta.get("order", 0),
    }
    body = folder / "body.md"
    if body.exists():
        rendered = markdown_paragraphs(body.read_text(encoding="utf-8"))
        if rendered:
            node["body"] = rendered

    cards = []
    children = []
    child_dirs = set()
    for child in folder.iterdir():
        if not child.is_dir() or child.name.startswith("."):
            continue
        child_dirs.add(child.name)
        if (child / "card.json").exists():
            card = load_card(child)
            card["order"] = json.loads((child / "card.json").read_text(encoding="utf-8")).get(
                "order", 0
            )
            card["name"] = child.name
            cards.append(card)
        elif (child / "page.json").exists():
            children.append(load_page(child, thumbs_needed))

    kind = meta.get("type")
    if not kind:
        kind = "folder" if children else "page"
    node["type"] = kind

    if kind == "gallery":
        used_stems = {Path(child["id"]).name for child in children}
        for image_path in sorted(folder.iterdir(), key=lambda item: item.name.lower()):
            if not image_path.is_file() or not is_image_file(image_path):
                continue
            stem = image_path.stem
            if stem in used_stems or stem in child_dirs:
                continue
            children.append(loose_image_node(image_path, thumbs_needed))
            used_stems.add(stem)

    cards.sort(key=lambda item: (item.get("order", 0), item.get("name", "")))
    for card in cards:
        card.pop("order", None)
        card.pop("name", None)
    children.sort(key=lambda item: (item.get("order", 0), item["title"].lower()))
    if cards:
        node["cards"] = cards
    if children:
        node["children"] = children
        if meta.get("open"):
            node["open"] = True

    for key in ("thumb", "full"):
        filename = meta.get(key) or ""
        if filename and (folder / filename).exists():
            node[key] = public_file(folder / filename)
    if meta.get("text"):
        node["text"] = meta["text"]
    return node


def main():
    if SITE.exists():
        shutil.rmtree(SITE)
    SITE.mkdir()

    thumbs_needed = []
    tree = []
    for child in CONTENT.iterdir():
        if child.is_dir() and (child / "page.json").exists():
            tree.append(load_page(child, thumbs_needed))
    tree.sort(key=lambda item: (item.get("order", 0), item["title"].lower()))

    site = json.loads((CONTENT / "site.json").read_text(encoding="utf-8"))
    (SITE / "tree.json").write_text(
        json.dumps({"site": site, "tree": tree}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    for name in ("index.html", "styles.css", "app.js", "timeline.css", "timeline.js"):
        shutil.copy2(ROOT / name, SITE / name)
    shutil.copytree(CONTENT, SITE / "content")
    if (ROOT / "assets").exists():
        shutil.copytree(ROOT / "assets", SITE / "assets")

    for source, thumb_path in thumbs_needed:
        dest = SITE / thumb_path.relative_to(ROOT)
        make_thumb(source, dest)

    samples = [str(stop["year"]) for stop in site.get("timeline", []) if stop.get("sample")]
    if samples:
        print(f"note: sample years still in content/site.json: {', '.join(samples)}")
    print(f"built {SITE}")


if __name__ == "__main__":
    main()
