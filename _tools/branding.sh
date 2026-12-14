#!/bin/sh
# Run from the repository root with ImageMagick 7 and librsvg or sharp.
set -eu
font=${FONT:-/System/Library/Fonts/Supplemental/Arial Bold.ttf}
tmp=$(mktemp -d)
trap 'rm -f "$tmp/logo.png"; rmdir "$tmp"' EXIT
if command -v rsvg-convert >/dev/null; then
  rsvg-convert -w 512 octopus.svg -o "$tmp/logo.png"
else
  node -e 'require("sharp")("octopus.svg", {density: 288}).resize(512).png().toFile(process.argv[1])' "$tmp/logo.png"
fi
magick "$tmp/logo.png" -define icon:auto-resize=64,48,32,16 favicon.ico
magick "$tmp/logo.png" -resize 152x152 -gravity center -background white \
  -extent 180x180 -alpha remove -alpha off apple-touch-icon.png
magick -size 1200x630 xc:'#f8f6fc' -gravity center \
  \( "$tmp/logo.png" -resize 164x164 \) -geometry +0-74 -composite \
  -font "$font" -pointsize 80 -kerning -3 -fill '#1b0b2e' \
  -annotate +0+64 'Lonely Octopus' -depth 8 -strip social.png
