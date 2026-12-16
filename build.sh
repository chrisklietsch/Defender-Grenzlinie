#!/bin/bash

# ============================================
# DEFENDER: GRENZLINIE - Simple APK Installer
# ============================================

set -e

echo "🎮 DEFENDER: GRENZLINIE - APK Installer"
echo "======================================"

# Check if ADB is available
if ! command -v adb &> /dev/null; then
    echo "❌ adb nicht gefunden. Android SDK Tools erforderlich."
    echo "Downloade von: https://developer.android.com/tools"
    exit 2
fi

# Check if APK exists
if [ ! -f "defender-grenzlinie-signed.apk" ]; then
    echo "❌ APK nicht gefunden: defender-grenzlinie-signed.apk"
    exit 2
fi

echo "📱 Prüfe angeschlossene Geräte..."
DEVICE_COUNT=$(adb devices | grep -c "device$")

if [ "$DEVICE_COUNT" -eq 0 ]; then
    echo "❌ Kein Android-Gerät angeschlossen!"
    echo ""
    echo "💡 So verbindest du dein Gerät:"
    echo "   1. Verbinde Gerät via USB"
    echo "   2. Aktiviere USB-Debugging in Einstellungen > Entwickleroptionen"
    echo "   3. Bestätige die USB-Debugging-Berechtigung auf dem Gerät"
    echo "   4. Führe dieses Script erneut aus"
    exit 1
fi

echo "✅ Gerät(e) gefunden: $DEVICE_COUNT"
echo ""
echo "📦 Installiere APK..."
adb install -r defender-grenzlinie-signed.apk

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Installation erfolgreich!"
    echo ""
    
    read -p "🚀 Spiel starten? (j/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Jj]$ ]]; then
        echo "🎮 Starte Defender Grenzlinie..."
        adb shell am start -n com.grenzlinie.defender/.MainActivity || true
    fi
else
    echo ""
    echo "⚠️  Installation fehlgeschlagen!"
    echo ""
    echo "💡 Mögliche Lösungen:"
    echo "   - Stelle sicher, dass USB-Debugging aktiviert ist"
    echo "   - Autorisiere dein Gerät auf dem Desktop"
    echo "   - Deinstalliere die alte Version erst: adb uninstall com.grenzlinie.defender"
    exit 2
fi
