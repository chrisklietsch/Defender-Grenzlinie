#!/bin/bash

# ============================================
# DEFENDER: GRENZLINIE - Quick Build Script
# ============================================

set -e

echo "🎮 DEFENDER: GRENZLINIE - APK Builder"
echo "======================================"

# Check if Cordova is installed
if ! command -v cordova &> /dev/null; then
    echo "❌ Cordova nicht gefunden. Installiere..."
    npm install -g cordova
fi

# Check if Android SDK is set
if [ -z "$ANDROID_HOME" ]; then
    echo "⚠️  ANDROID_HOME nicht gesetzt. Versuche Standard-Pfad..."
    if [ -d "$HOME/Android/Sdk" ]; then
        export ANDROID_HOME="$HOME/Android/Sdk"
        export PATH="$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools"
    elif [ -d "$HOME/Library/Android/sdk" ]; then
        export ANDROID_HOME="$HOME/Library/Android/sdk"
        export PATH="$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools"
    else
        echo "❌ Android SDK nicht gefunden. Bitte ANDROID_HOME setzen."
        exit 1
    fi
fi

echo "📦 Installiere Abhängigkeiten..."
npm install

echo "🔧 Bereite Cordova vor..."
cordova prepare android 2>/dev/null || true

echo "🏗️  Baue APK..."
BUILD_TYPE=${1:-debug}

if [ "$BUILD_TYPE" = "release" ]; then
    echo "📋 Erstelle Release-APK..."
    cordova build android --release
    APK_PATH="platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk"
else
    echo "🐛 Erstelle Debug-APK..."
    cordova build android
    APK_PATH="platforms/android/app/build/outputs/apk/debug/app-debug.apk"
fi

if [ -f "$APK_PATH" ]; then
    echo ""
    echo "✅ APK erfolgreich erstellt!"
    echo "📁 Pfad: $APK_PATH"
    echo "📊 Größe: $(du -h "$APK_PATH" | cut -f1)"
    echo ""
    
    # Check if device is connected
    if adb devices | grep -q "device$"; then
        read -p "📱 Gerät gefunden. Installieren? (j/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Jj]$ ]]; then
            echo "📲 Installiere auf Gerät..."
            adb install -r "$APK_PATH"
            adb shell am start -n de.grenzlinie.defender/.MainActivity
            echo "✅ Spiel gestartet!"
        fi
    else
        echo "💡 Verbinde ein Android-Gerät via USB und führe aus:"
        echo "   adb install -r $APK_PATH"
    fi
else
    echo "❌ Build fehlgeschlagen!"
    exit 1
fi
