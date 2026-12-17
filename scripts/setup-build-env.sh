#!/usr/bin/env bash
# Richtet die komplette Build-Umgebung für Windows-EXE und Android-APK ein.
# Idempotent: kann beliebig oft ausgeführt werden (z.B. nach Codespace-Neustart).
#
#   ./scripts/setup-build-env.sh          # alles
#   ./scripts/setup-build-env.sh windows  # nur Windows (wine + Electron)
#   ./scripts/setup-build-env.sh android  # nur Android (SDK-Pakete + Gradle-Check)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WHAT="${1:-all}"

log() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }

# sudo: im Codespace meist ohne Passwort; sonst Passwortabfrage (-A) nutzen
SUDO="sudo"
if sudo -n true 2>/dev/null; then SUDO="sudo -n"; elif [ -n "${SUDO_ASKPASS:-}" ]; then SUDO="sudo -A"; fi

setup_windows() {
  log "Windows: wine (für EXE-Icon/Versionsinfo via electron-builder)"
  if ! command -v wine >/dev/null 2>&1; then
    # wine braucht die i386-Architektur (wine32), sonst 'Unable to locate package'
    $SUDO dpkg --add-architecture i386
    $SUDO apt-get update -qq
    $SUDO DEBIAN_FRONTEND=noninteractive apt-get install -y -qq wine wine64
  fi
  wine --version

  log "Windows: Electron + electron-builder (desktop/node_modules)"
  (cd "$ROOT/desktop" && npm install --no-audit --no-fund)
  # Hinweis: electron-builder lädt Electron-Win32-Zip, NSIS und winCodeSign beim ersten Build
  # selbst herunter (~120 MB, Cache in ~/.cache/electron und ~/.cache/electron-builder).
}

setup_android() {
  log "Android: SDK-Komponenten"
  export ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"
  export ANDROID_SDK_ROOT="$ANDROID_HOME"
  SDKMANAGER="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
  if [ ! -x "$SDKMANAGER" ]; then
    echo "sdkmanager nicht gefunden unter $SDKMANAGER – Android SDK fehlt." >&2
    exit 1
  fi
  # Java 17/21 für sdkmanager + AGP (Java 25 wird von AGP 8.x nicht unterstützt)
  if [ -d /usr/local/sdkman/candidates/java/21.0.13.0+2-ms ]; then
    export JAVA_HOME=/usr/local/sdkman/candidates/java/21.0.13.0+2-ms
    export PATH="$JAVA_HOME/bin:$PATH"
  fi
  yes | "$SDKMANAGER" --licenses >/dev/null 2>&1 || true
  "$SDKMANAGER" "platforms;android-34" "build-tools;34.0.0" "platform-tools" >/dev/null
  echo "sdk.dir=$ANDROID_HOME" > "$ROOT/android/local.properties"

  log "Android: Gradle-Wrapper prüfen"
  (cd "$ROOT/android" && ./gradlew --version | grep -E "Gradle|JVM")
}

case "$WHAT" in
  windows) setup_windows ;;
  android) setup_android ;;
  all)     setup_windows; setup_android ;;
  *) echo "Unbekannt: $WHAT (windows|android|all)" >&2; exit 2 ;;
esac

log "Fertig. Builds: ./scripts/build-windows.sh  |  ./scripts/build-android.sh"
