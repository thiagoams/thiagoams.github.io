# Portifa

Portfolio site. The top of the page (name, line, button, and points) lives in `content/site.json`. The contact button uses the `email` field. Each point’s hover text is the `tooltip` field.

Every folder with a `page.json` becomes a page in the tree on the left. Folders inside folders become subpages.

## Highlight card

In `content/work/selection-2026/`, copy a numbered folder (`01`, `02`, …). Inside it, edit `card.json`:

```json
{
  "title": "Project name",
  "text": "One line about it",
  "link": "https://example.com",
  "image": "cover.png",
  "order": 1
}
```

`image` is the image file in that same folder. `link` can be left empty.

## Essay or long case

Create a folder, for example `content/work/case-name/`, with:

- `page.json`: `{ "title": "Case name", "type": "page", "order": 3 }`
- `body.md`: the write-up. One paragraph per block, with a blank line between blocks.

## Comic or artwork

The `comics` folder (and `artwork`) shows thumbnails. For each piece, create a subfolder with:

- `page.json`: `{ "title": "Title", "type": "image", "text": "Short description", "thumb": "thumb.png", "full": "full.png" }`
- `thumb.png`: the thumbnail
- `full.png`: the full image

Clicking the thumbnail, or the name in the tree, opens the full image.

After you edit, commit and push. GitHub publishes the site. To preview on your machine first, run `python3 build.py` and open the `_site` folder.
