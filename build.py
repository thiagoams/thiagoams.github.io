#!/usr/bin/env python3
"""Read content/ and write the site into _site/."""

import html
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT / "content"
SITE = ROOT / "_site"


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


def load_page(folder):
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
    for child in folder.iterdir():
        if not child.is_dir() or child.name.startswith("."):
            continue
        if (child / "card.json").exists():
            card = load_card(child)
            card["order"] = json.loads((child / "card.json").read_text(encoding="utf-8")).get(
                "order", 0
            )
            card["name"] = child.name
            cards.append(card)
        elif (child / "page.json").exists():
            children.append(load_page(child))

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

    kind = meta.get("type")
    if not kind:
        kind = "folder" if children else "page"
    node["type"] = kind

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

    tree = []
    for child in CONTENT.iterdir():
        if child.is_dir() and (child / "page.json").exists():
            tree.append(load_page(child))
    tree.sort(key=lambda item: (item.get("order", 0), item["title"].lower()))

    site = json.loads((CONTENT / "site.json").read_text(encoding="utf-8"))
    (SITE / "tree.json").write_text(
        json.dumps({"site": site, "tree": tree}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    for name in ("index.html", "styles.css", "app.js"):
        shutil.copy2(ROOT / name, SITE / name)
    shutil.copytree(CONTENT, SITE / "content")
    if (ROOT / "assets").exists():
        shutil.copytree(ROOT / "assets", SITE / "assets")

    print(f"built {SITE}")


if __name__ == "__main__":
    main()
