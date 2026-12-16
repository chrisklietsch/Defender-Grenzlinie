#!/usr/bin/env bash

# ============================================
# DEFENDER: GRENZLINIE - Setup Assistant
# ============================================

cat << "EOF"

╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║           🎮 DEFENDER: GRENZLINIE - Setup Guide 🎮           ║
║                                                                ║
║              Ein modernes Arcade-Spiel für Android           ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝

✨ FEATURES:
════════════════════════════════════════════════════════════════
  ✅ Vollständige Steuerung (Tastatur, Maus, Touch, Gamepad)
  ✅ 4 Schwierigkeitsgrade (Einfach → Extrem)
  ✅ Tag/Nacht-Modus mit Farb-Overlays
  ✅ Schöne moderne UI mit Arcade-Stil
  ✅ Highscore-System
  ✅ Progressive Levels mit Bosses
  ✅ Sound & Musik
  ✅ Responsive Design (Handy, Tablet, PC)


🕹️ SPIELWEISE:
════════════════════════════════════════════════════════════════

TASTATUR:        TOUCH-SCREEN:        GAMEPAD:
  ↑/↓/←/→         D-Pad Buttons       Analogstick
  W/A/S/D         🔥 Schießen         A-Button
  Leertaste       💣 Bombe            B-Button
  P = Pause       ⏸ Pause             D-Pad
  ESC = Menü      ⚙️ Settings         Start

ZIEL: Zerstöre alle Gegner, bevor sie die linke Seite erreichen!


🚀 SCHNELL STARTEN:
════════════════════════════════════════════════════════════════

1️⃣  HTML-Version (Browser):
   
   Öffne im Browser:
   → index-enhanced.html
   
   Oder starte Web-Server:
   $ python3 -m http.server 8000
   $ open http://localhost:8000

2️⃣  Android APK bauen:
   
   Benötigt: Node.js, Android SDK, Cordova

   $ npm install
   $ ./build.sh
   
   Oder manuell:
   $ cordova platform add android
   $ cordova build android
   $ adb install -r platforms/android/app/build/outputs/apk/debug/app-debug.apk


📋 SYSTEM-ANFORDERUNGEN:
════════════════════════════════════════════════════════════════

FÜR WEB/BROWSER:
  • Moderner Browser (Chrome, Firefox, Safari, Edge)
  • 50 MB Speicher
  • JavaScript aktiviert

FÜR APK (Android):
  • Android 7.0+ (API Level 24+)
  • 30 MB freier Speicher
  • Node.js v16+ (zum Bauen)
  • Java JDK 11+
  • Android SDK


🛠️ ABHÄNGIGKEITEN INSTALLIEREN:
════════════════════════════════════════════════════════════════

Ubuntu/Debian:
  $ sudo apt-get install nodejs npm default-jdk

macOS:
  $ brew install node java cordova

Windows:
  Lade herunter:
  • Node.js: https://nodejs.org
  • Java JDK: https://www.oracle.com/java/technologies/downloads/
  • Android Studio: https://developer.android.com/studio


📁 PROJEKTSTRUKTUR:
════════════════════════════════════════════════════════════════

Defender-Grenzlinie/
├── index-enhanced.html         👈 HTML Interface
├── game-enhanced.js            👈 Game Engine
├── style-enhanced.css          👈 Styling
├── config.xml                  👈 Cordova Config
├── package.json                👈 Dependencies
├── BUILD_GUIDE.md              👈 Detaillierte APK-Anleitung
├── build.sh                    👈 Build-Script
├── assets/
│   ├── images/                 (Bilder)
│   └── sounds/                 (Audio-Dateien)
└── README.md                   👈 Diese Datei


⚡ QUICK COMMANDS:
════════════════════════════════════════════════════════════════

npm install                      Abhängigkeiten installieren
npm run build-dev               Debug APK bauen
npm run build                   Release APK bauen
npm run run                     Auf Gerät starten
npm run clean                   Clean bauen
./build.sh                      Interactive Build Script


📚 WEITERFÜHRENDE DOKUMENTATION:
════════════════════════════════════════════════════════════════

Detaillierte APK-Anleitung:     → BUILD_GUIDE.md
Spielbeschreibung:               → README.md
Game-Code:                       → game-enhanced.js
Styling & UI:                    → style-enhanced.css
Cordova-Konfiguration:          → config.xml


🎮 SPIELANLEITUNG:
════════════════════════════════════════════════════════════════

HAUPTMENÜ:
  🎮 SPIEL STARTEN    - Neues Spiel starten
  ⚙️ EINSTELLUNGEN    - Schwierigkeit, Sound, Zeit
  🏆 BESTENLISTE      - Top 10 Highscores anzeigen
  ℹ️ ÜBER             - Spielinformationen

WÄHREND DES SPIELS:
  Obere Leiste:       Punkte, Leben, Level, Bomben, Schild
  Rechte Buttons:     Pause, Einstellungen
  Gegner:             Rot (Drohnen), Magenta (Boss)
  Schüsse:            Gelb (dein Feuer), Rot (Gegner)


🎯 TIPPS ZUM SPIELEN:
════════════════════════════════════════════════════════════════

💡 Anfänger:
   • Starte mit "EINFACH"
   • Halte den Spieler in Bewegung
   • Schieße kontinuierlich

💪 Fortgeschrittene:
   • Nutze Bomben für kritische Situationen
   • Meide Gegner durch präzise Bewegung
   • Maximaliere die Feuerrate

🔥 Profis:
   • Spiele auf "EXTREM"
   • Perfektioniere Bullet-Timing
   • Versuche alle Gegner zu zerstören


⚙️ EINSTELLUNGEN:
════════════════════════════════════════════════════════════════

SCHWIERIGKEIT:
  🟢 EINFACH    - Langsame Gegner, weniger pro Level
  🟡 NORMAL     - Standard-Schwierigkeit
  🔴 SCHWER     - Schnelle Gegner, mehr pro Level
  ⚫ EXTREM     - Maximum Challenge!

TAGESZEIT:
  🌞 TAG        - Helles Overlay
  🌙 NACHT      - Dunkles blaues Overlay
  🔄 AUTO       - Wechselt automatisch mit Zeit

VOLUME:
  0-100%        - Lautstärke anpassen
  
EFFEKTE:
  AN/AUS        - Visuelle Effekte (Explosionen, Partikel)


🏆 HIGHSCORES:
════════════════════════════════════════════════════════════════

Die besten 100 Scores werden lokal gespeichert.
(Automatisch, keine Registrierung nötig)

Löschen: Browser Local Storage Clear
  Chrome:  Einstellungen → Datenschutz → Cookies & Daten → Alle löschen
  Firefox: Einstellungen → Datenschutz → Cookies & Webseitendaten


📦 APK VERÖFFENTLICHUNG:
════════════════════════════════════════════════════════════════

Nach dem Bauen:

Release APK Signieren:
  keytool -genkey -v -keystore defender.keystore \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -alias defender

  jarsigner -verbose -sigalg SHA256withRSA \
    -keystore defender.keystore \
    app-release-unsigned.apk defender

Google Play Console:
  1. Erstelle Developer Account
  2. Lade APK hoch
  3. Füge Beschreibung & Screenshots hinzu
  4. Veröffentliche!


🐛 TROUBLESHOOTING:
════════════════════════════════════════════════════════════════

"cordova: command not found"
  $ npm install -g cordova

"JAVA_HOME is not set"
  Linux/Mac: export JAVA_HOME=/path/to/java
  Windows:   setx JAVA_HOME "C:\Program Files\Java\jdk-11"

"Android SDK not found"
  Installiere Android Studio oder setze ANDROID_HOME

"Build failed"
  $ cordova clean
  $ cordova platform remove android
  $ cordova platform add android
  $ cordova build android

"Sounds nicht zu hören"
  • Überprüfe Volume-Einstellungen im Spiel
  • Stelle sicher, dass assets/sounds/ existiert
  • Versuche im Browser-DevTools zu debuggen


📞 HILFE & SUPPORT:
════════════════════════════════════════════════════════════════

Fragen? Erstelle ein GitHub Issue:
→ https://github.com/chrisklietsch/Defender-Grenzlinie/issues

Weitere Infos:
→ README.md
→ BUILD_GUIDE.md


🎉 VIEL SPASS!
════════════════════════════════════════════════════════════════

Enjoye Defender: Grenzlinie! 🎮⚔️

Tipps teilen? Pull Requests willkommen! 🚀


════════════════════════════════════════════════════════════════
Version 1.0.0 | Lizenz: MIT | 2024
════════════════════════════════════════════════════════════════

EOF
