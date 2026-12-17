#!/bin/bash

echo "🎮 DEFENDER: GRENZLINIE - APK Builder"
echo "========================================"
echo ""

# Prüfe Prerequisites
export ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"
export PATH="$ANDROID_HOME/build-tools/34.0.0:$PATH"

if ! command -v javac &> /dev/null; then
    echo "❌ Java nicht gefunden - installiere Java 11+"
    exit 1
fi

echo "✅ Build-Tools gefunden"
echo "🔧 Baue APK..."
echo ""

# Cleanup
rm -rf build/classes build/dex build/apk-final

# 1. Kompiliere Java Code
mkdir -p build/classes build/dex
echo "📝 Kompiliere Game Engine..."
javac --release 8 \
  -d build/classes \
  -cp "$ANDROID_HOME/platforms/android-34/android.jar" \
  src/main/java/com/grenzlinie/defender/DefenderGame.java

if [ ! -f build/classes/com/grenzlinie/defender/DefenderGame.class ]; then
    echo "❌ Kompilation fehlgeschlagen"
    exit 1
fi

echo "✅ Kompiliert! $(find build/classes -name '*.class' | wc -l) Klassen"

# 2. Konvertiere zu DEX
echo "📦 Erstelle DEX..."
d8 \
  --lib "$ANDROID_HOME/platforms/android-34/android.jar" \
  --output build/dex \
  build/classes/com/grenzlinie/defender/*.class

if [ ! -f build/dex/classes.dex ]; then
    echo "❌ DEX-Erstellung fehlgeschlagen"
    exit 1
fi

echo "✅ DEX fertig ($(ls -lh build/dex/classes.dex | awk '{print $5}'))"

# 3. Baue APK
echo "📦 Baue APK..."
mkdir -p build/apk-final
cp -r apk-build/* build/apk-final/
cp build/dex/classes.dex build/apk-final/

cd build/apk-final
zip -qr ../../defender-grenzlinie.apk .
cd /workspaces/Defender-Grenzlinie

# 4. Signiere APK
echo "🔐 Signiere APK..."
jarsigner -verbose \
  -sigalg SHA256withRSA -digestalg SHA-256 \
  -keystore defender-grenzlinie.keystore \
  -storepass "DefenderGame2024!" \
  defender-grenzlinie.apk defender-grenzlinie 2>/dev/null

mv defender-grenzlinie.apk defender-grenzlinie-signed.apk

# Success
if [ -f defender-grenzlinie-signed.apk ]; then
    echo ""
    echo "✅ APK FERTIG!"
    ls -lh defender-grenzlinie-signed.apk
    echo ""
    echo "🚀 Installiere mit:"
    echo "   adb install defender-grenzlinie-signed.apk"
else
    echo "❌ Build fehlgeschlagen"
    exit 1
fi
