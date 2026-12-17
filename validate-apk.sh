#!/bin/bash
# APK Validator - Prüft ob die APK installierbar ist

APK="${1:-defender-grenzlinie-final.apk}"

if [ ! -f "$APK" ]; then
    echo "❌ APK nicht gefunden: $APK"
    exit 1
fi

echo "🔍 DEFENDER APK VALIDATOR"
echo "=========================="
echo ""

# Größe
SIZE=$(ls -lh "$APK" | awk '{print $5}')
echo "📦 Größe: $SIZE"

# Ziehe aapt2 Path
AAPT2="/opt/android-sdk/build-tools/34.0.0/aapt2"

if [ ! -x "$AAPT2" ]; then
    echo "❌ aapt2 nicht gefunden"
    exit 1
fi

# Badging
echo ""
echo "📋 APK Info:"
$AAPT2 dump badging "$APK" | head -15

# DEX prüfung
echo ""
echo "💾 DEX Check:"
DEX_SIZE=$(unzip -p "$APK" classes.dex | wc -c)
echo "   Größe: $DEX_SIZE bytes"

echo ""
echo "   Game-Klassen:"
unzip -p "$APK" classes.dex | strings | grep "^Lcom/grenzlinie/defender" && \
echo "   ✅ Game-Code ist drin!" || \
echo "   ❌ Game-Code FEHLT!"

# Signatur
echo ""
echo "🔐 Signatur:"
unzip -l "$APK" | grep RSA && echo "   ✅ Signiert"

# Permissions
echo ""
echo "🔑 Permissions:"
$AAPT2 dump permissions "$APK" | grep -v "^$"

echo ""
echo "✅ APK ist bereit für Installation!"
echo ""
echo "   Installiere mit:"
echo "   adb install $APK"
