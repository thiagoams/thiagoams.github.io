#!/bin/sh
# Builds the site, then lays the header prototype over a copy of it in _site/top-prototype/.
# Preview: python3 -m http.server -d _site/top-prototype
set -e
cd "$(dirname "$0")/../.."
python3 build.py
out=$(mktemp -d)
cp -R _site/. "$out"
cp -R prototypes/top/index.html prototypes/top/proto.css prototypes/top/proto.js prototypes/top/art "$out"
# The timeline needs a fly that can turn around; the rest of its files come from the site.
cp prototypes/top/mosca/mosca.js "$out/assets/mosca/mosca.js"
# The prototype sits on the page as it was before the timeline moved into it.
git show 65614f6:app.js > "$out/app.js"
git show 65614f6:styles.css > "$out/styles.css"
mv "$out" _site/top-prototype
chmod 755 _site/top-prototype
# Hosts that skip dot folders still get the gallery thumbnails.
mv _site/top-prototype/content/artwork/.thumbs _site/top-prototype/content/artwork/thumbs
sed 's/\.thumbs/thumbs/' _site/tree.json > _site/top-prototype/tree.json
