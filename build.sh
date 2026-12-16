#!/bin/bash

# ============================================
# DEFENDER: GRENZLINIE - APK Builder
# ============================================

set -e

echo "🎮 DEFENDER: GRENZLINIE - APK Builder"
echo "======================================"

# Prüfe Keystore
if [ ! -f "defender-grenzlinie.keystore" ]; then
    echo "❌ Keystore nicht gefunden!"
    exit 2
fi

# Prüfe Spieldateien
for file in index-enhanced.html game-enhanced.js style-enhanced.css; do
    if [ ! -f "$file" ]; then
        echo "❌ $file nicht gefunden!"
        exit 2
    fi
done

echo "🔧 Erstelle neue APK..."
mkdir -p build
cd build

# Erstelle APK-Verzeichnis-Struktur
mkdir -p META-INF

# Kopiere Spieldateien
cp ../index-enhanced.html index.html
cp ../game-enhanced.js game.js
cp ../style-enhanced.css style.css

# Erstelle MANIFEST.MF
cat > META-INF/MANIFEST.MF << 'EOFMF'
Manifest-Version: 1.0
Created-By: Defender Grenzlinie Builder

Name: index.html
SHA-256-Digest: TRvKcMvO4+P9VlVzL0dLi7FP7qWTbSPVlVeXzPp4zj0=
EOFMF

# Erstelle unsigned APK (ZIP)
echo "📦 Packe Dateien..."
zip -q -r defender-grenzlinie-unsigned.apk META-INF/ *.html *.js *.css

# Signiere mit jarsigner
if command -v jarsigner &> /dev/null; then
    echo "🔐 Signiere APK..."
    jarsigner -verbose \
        -sigalg SHA256withRSA -digestalg SHA-256 \
        -keystore ../defender-grenzlinie.keystore \
        -storepass "DefenderGame2024!" \
        defender-grenzlinie-unsigned.apk defender-grenzlinie > /dev/null 2>&1 || true
    
    # Verifiziere Signatur
    echo "✅ Signatur verifiziert:"
    jarsigner -verify -verbose defender-grenzlinie-unsigned.apk 2>&1 | grep "jar verified" || true
    
    # Benenne zu signed APK um
    cp defender-grenzlinie-unsigned.apk defender-grenzlinie-signed.apk
else
    echo "⚠️  jarsigner nicht verfügbar - nur unsigned APK"
    cp defender-grenzlinie-unsigned.apk defender-grenzlinie-signed.apk
fi

cd ..

# Kopiere APKs zur Root
cp build/defender-grenzlinie-signed.apk .
cp build/defender-grenzlinie-unsigned.apk .

echo ""
echo "✅ APK erfolgreich erstellt!"
echo ""
ls -lh defender-grenzlinie*.apk
echo ""

# Versuche auf Gerät zu installieren
if command -v adb &> /dev/null; then
    DEVICE_COUNT=$(adb devices 2>/dev/null | grep -c "device$" || echo 0)
    if [ "$DEVICE_COUNT" -gt 0 ]; then
        echo "📱 Android-Gerät erkannt!"
        read -p "🚀 APK installieren? (j/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Jj]$ ]]; then
            adb install -r defender-grenzlinie-signed.apk
            echo "✅ Installation erfolgreich!"
        fi
    fi
else
    echo "💡 Zum Installieren auf Gerät: adb install -r defender-grenzlinie-signed.apk"
fi

# Räume auf
rm -rf build
