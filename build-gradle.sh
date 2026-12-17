#!/bin/bash
# Defender Grenzlinie - Gradle Build Script (FUNCTIONAL)

set -e

echo "🎮 DEFENDER GRENZLINIE - Gradle Build"
echo "======================================"

# Setze Android SDK
export ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"
export PATH="$ANDROID_HOME/build-tools/34.0.0:$PATH"

if [ ! -d "$ANDROID_HOME" ]; then
    echo "❌ Android SDK nicht gefunden unter $ANDROID_HOME"
    exit 1
fi

echo "✅ ANDROID_HOME=$ANDROID_HOME"
echo ""

# Clean und Release Build
echo "🔨 Baue APK mit Gradle..."
./gradlew --no-daemon clean assembleRelease

# Signiere
echo ""
echo "🔐 Signiere APK..."
jarsigner -verbose \
  -sigalg SHA256withRSA -digestalg SHA-256 \
  -keystore defender-grenzlinie.keystore \
  -storepass "DefenderGame2024!" \
  app/build/outputs/apk/release/app-release-unsigned.apk defender-grenzlinie 2>/dev/null

# Kopiere Final
cp app/build/outputs/apk/release/app-release-unsigned.apk defender-grenzlinie-final.apk

echo ""
echo "✅ BUILD FERTIG!"
echo ""
ls -lh defender-grenzlinie-final.apk
echo ""
echo "📱 Installiere mit:"
echo "   adb install defender-grenzlinie-final.apk"
echo ""
echo "🔍 Validiere mit:"
echo "   ./validate-apk.sh"
