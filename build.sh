#!/bin/bash
# Assemble the single-page model from the parts in src/ into index.html (served as-is by GitHub Pages).
# Order matters: page + engine, materials, shared helpers, shell, then each floor, then the UI.
set -e
cd "$(dirname "$0")"
PARTS="p1.html p2.js p2b.js p3h.js p3s.js p3g.js p3m.js p3f2.js p3f3.js p3f4.js p4.js"
{ for p in $PARTS; do cat "src/$p"; done; printf '</script>\n</body>\n</html>\n'; } > index.html
echo "built index.html"
