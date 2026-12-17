#!/usr/bin/env bash
# Stellt das spielbare Web-Bundle in dist/www zusammen (Basis für Windows-EXE und Android-APK).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/dist/www"

rm -rf "$OUT"
mkdir -p "$OUT/assets"
cp "$ROOT/index.html" "$ROOT/game-enhanced.js" "$ROOT/style-pro.css" "$OUT/"
cp -r "$ROOT/assets/images" "$ROOT/assets/sounds" "$OUT/assets/"

echo "www-Bundle erstellt: $OUT ($(du -sh "$OUT" | cut -f1))"
