#!/usr/bin/env bash
# Packs the theme with the shared assets into fluid.zip, ready for Appearance > Themes > Upload.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; out="${1:-$here/fluid.zip}"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
cp -r "$here/fluid" "$tmp/fluid"; cp -r "$here/../assets" "$tmp/fluid/assets"
cp "$here/screenshot.png" "$tmp/fluid/screenshot.png"
rm -f "$out"; (cd "$tmp" && zip -qr "$out" fluid); echo "$out"
