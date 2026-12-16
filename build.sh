#!/bin/bash

echo "🎮 DEFENDER: GRENZLINIE - Real Android APK Builder (Gradle)"
echo "==========================================================="
echo ""

# Prüfe Gradle
if ! command -v gradle &> /dev/null && ! [ -f "./gradlew" ]; then
    echo "❌ Gradle nicht gefunden"
    echo ""
    echo "💡 INSTALLIERE auf deinem Rechner:"
    echo "   - Java JDK 11+: https://adoptopenjdk.net"
    echo "   - Android SDK: https://developer.android.com/studio"
    echo "   - Gradle: https://gradle.org/install"
    echo ""
    echo "ODER nutze Android Studio (empfohlen)"
    echo ""
    exit 2
fi

echo "✅ Gradle gefunden"
echo "🔧 Baue APK..."
echo ""

# Erstelle APK mit Gradle
gradle clean assembleRelease 2>&1 | tail -20

echo ""
ls -lh app/build/outputs/apk/release/*.apk 2>/dev/null && \
echo "✅ APK erfolgreich gebaut!" || \
echo "❌ Build fehlgeschlagen"
