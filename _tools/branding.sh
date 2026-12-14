#!/bin/sh
# Run from the repository root with ImageMagick 7.
set -eu
font=${FONT:-/System/Library/Fonts/Supplemental/Arial Bold.ttf}
tmp=$(mktemp -d)
trap 'rm -f "$tmp/logo.png"; rmdir "$tmp"' EXIT
magick -background none -size 256x256 MSVG:octopus.svg -depth 8 -strip "$tmp/logo.png"
magick "$tmp/logo.png" -define icon:auto-resize=64,48,32,16 favicon.ico
magick "$tmp/logo.png" -resize 128x128 -gravity center -background white \
  -extent 180x180 -alpha remove -alpha off apple-touch-icon.png
magick -size 1200x630 xc:'#f8f6fc' -gravity center \
  \( "$tmp/logo.png" -resize 108x108 \) -geometry +0-73 -composite \
  -font "$font" -pointsize 80 -kerning -3 -fill '#1b0b2e' \
  -annotate +0+58 'Lonely Octopus' -depth 8 -strip social.png
