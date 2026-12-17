#!/bin/bash
# Defender Grenzlinie - Gradle Build Script
# Einfach nur ./build-gradle.sh aufrufen!

set -e

echo "🎮 DEFENDER GRENZLINIE - Gradle Build"
echo "======================================"

# Setze Android SDK
export ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"

if [ ! -d "$ANDROID_HOME" ]; then
    echo "❌ Android SDK nicht gefunden unter $ANDROID_HOME"
    exit 1
fi

echo "✅ ANDROID_HOME=$ANDROID_HOME"

# Clean und Release Build
echo "🔨 Baue APK..."
./gradlew --no-daemon clean assembleRelease

# Signiere
echo "🔐 Signiere APK..."
jarsigner -verbose \
  -sigalg SHA256withRSA -digestalg SHA-256 \
  -keystore defender-grenzlinie.keystore \
  -storepass "DefenderGame2024!" \
  app/build/outputs/apk/release/app-release-unsigned.apk defender-grenzlinie 2>/dev/null

# Kopiere Final
cp app/build/outputs/apk/release/app-release-unsigned.apk defender-grenzlinie-final.apk

echo ""
echo "✅ FERTIG!"
echo "📱 Installiere mit:"
echo "   adb install defender-grenzlinie-final.apk"
echo ""
ls -lh defender-grenzlinie-final.apk
