#!/usr/bin/env bash
# Baut die signierte Android-APK (Release) nach dist/android/.
# Voraussetzung: ./scripts/setup-build-env.sh android
#
# Signatur: ../defender-grenzlinie.keystore (Alias defender-grenzlinie).
# Passwörter per Env überschreibbar: DEFENDER_KEYSTORE_PASSWORD, DEFENDER_KEY_ALIAS, DEFENDER_KEY_PASSWORD
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# AGP 8.x braucht JDK 17–21 (JDK 25 wird abgelehnt) -> festes JDK 21 aus sdkman
export JAVA_HOME="${JAVA_HOME_ANDROID:-/usr/local/sdkman/candidates/java/21.0.13.0+2-ms}"
export PATH="$JAVA_HOME/bin:$PATH"
export ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"

[ -f "$ROOT/defender-grenzlinie.keystore" ] || { echo "Keystore fehlt: $ROOT/defender-grenzlinie.keystore" >&2; exit 1; }
[ -f "$ROOT/android/local.properties" ] || echo "sdk.dir=$ANDROID_HOME" > "$ROOT/android/local.properties"

# Spiel-Bundle in die App-Assets kopieren
"$ROOT/scripts/build-www.sh"
rm -rf "$ROOT/android/app/src/main/assets/www"
mkdir -p "$ROOT/android/app/src/main/assets"
cp -r "$ROOT/dist/www" "$ROOT/android/app/src/main/assets/www"

cd "$ROOT/android"
./gradlew --no-daemon -q assembleRelease

mkdir -p "$ROOT/dist/android"
VERSION=$(grep -oP "versionName '\K[^']+" app/build.gradle)
OUT="$ROOT/dist/android/Defender-Grenzlinie-$VERSION.apk"
cp app/build/outputs/apk/release/app-release.apk "$OUT"

# Signatur verifizieren (apksigner aus den Build-Tools)
APKSIGNER=$(ls "$ANDROID_HOME"/build-tools/*/apksigner | tail -1)
"$APKSIGNER" verify --print-certs "$OUT" | head -3

echo
echo "APK: $OUT ($(du -h "$OUT" | cut -f1))"
