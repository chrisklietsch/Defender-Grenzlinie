#!/usr/bin/env bash
# Baut den Windows-Installer (NSIS, mit Installation/Deinstallation) nach dist/windows/.
# Voraussetzung: ./scripts/setup-build-env.sh windows
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

command -v wine >/dev/null 2>&1 || { echo "wine fehlt – bitte ./scripts/setup-build-env.sh windows ausführen" >&2; exit 1; }
[ -d "$ROOT/desktop/node_modules" ] || (cd "$ROOT/desktop" && npm install --no-audit --no-fund)

export WINEDEBUG=-all   # wine-Debug-Spam unterdrücken
cd "$ROOT/desktop"
npm run build:win

echo
echo "Installer: $(ls -1 "$ROOT"/dist/windows/Defender-Grenzlinie-Setup-*.exe)"
