# 🎮 DEFENDER: GRENZLINIE - APK Bau-Anleitung

## ✨ Features

- 🎯 Vollständige Steuerung (Maus, Touch, Gamepad, Fernbedienung)
- 🎨 Schöne moderne UI mit Arcade-Stil
- 🌞 Tag/Nacht-Modus mit Farb-Overlays
- 📊 Schwierigkeitsgrade (Einfach, Normal, Schwer, Extrem)
- 🏆 Highscore-System
- 🔊 Sound und Musik
- 📱 Responsive Design für alle Geräte
- 🎮 Gamepad & Fernbedienung kompatibel

## 📋 Voraussetzungen

- Node.js & npm (v16+)
- Java Development Kit (JDK 11+)
- Android SDK (API Level 30+)
- Cordova CLI

## 🚀 Installation & Build

### 1. Abhängigkeiten installieren

```bash
# Install Cordova globally
npm install -g cordova

# Install project dependencies
npm install
```

### 2. Android Platform hinzufügen

```bash
# Add Android platform
cordova platform add android

# Or if already added:
cordova platform update android
```

### 3. Plugins installieren

```bash
# Screen orientation plugin (optional)
cordova plugin add cordova-plugin-screen-orientation

# Full screen plugin (optional)
cordova plugin add cordova-plugin-fullscreen

# Status bar plugin
cordova plugin add cordova-plugin-statusbar
```

### 4. Baue die APK

```bash
# Debug build
npm run build-dev

# Release build (für Veröffentlichung)
npm run build
```

### 5. APK Installation

```bash
# Automatisch auf verbundenem Gerät installieren und starten
npm run run

# Oder manuell:
adb install -r platforms/android/app/build/outputs/apk/debug/app-debug.apk
adb install -r platforms/android/app/build/outputs/apk/release/app-release.apk
```

## 🔧 Umgebungs-Setup

### Windows
```batch
set JAVA_HOME=C:\Program Files\Java\jdk-11
set ANDROID_HOME=C:\Users\%USERNAME%\AppData\Local\Android\Sdk
set PATH=%PATH%;%ANDROID_HOME%\tools;%ANDROID_HOME%\platform-tools
```

### Linux/Mac
```bash
export JAVA_HOME=/usr/lib/jvm/java-11-openjdk-amd64
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools
```

## 📁 Projektstruktur

```
Defender-Grenzlinie/
├── index-enhanced.html      # HTML Interface
├── game-enhanced.js         # Game Engine
├── style-enhanced.css       # Styles
├── config.xml              # Cordova Config
├── package.json            # Dependencies
├── assets/
│   ├── images/            # Game Graphics
│   └── sounds/            # Game Audio
├── res/                   # App Icons & Splash (später)
└── platforms/
    └── android/           # Android Build Output
```

## 🎮 Steuerung

### Tastatur
- **↑/↓/←/→** = Bewegung
- **W/A/S/D** = Alternative Bewegung
- **Leertaste** = Schießen
- **P** = Pause
- **ESC** = Menü

### Touchscreen (Mobiltelefon)
- **D-Pad** = Bewegung
- **🔥 Button** = Schießen
- **💣 Button** = Bombe

### Gamepad/Fernbedienung
- **Analogstick** = Bewegung
- **A/Cross** = Schießen
- **B/Circle** = Bombe
- **D-Pad** = Alternative Bewegung

## 📦 Release-Build für Play Store

```bash
# 1. Generate signing key (einmalig)
keytool -genkey -v -keystore defender-grenzlinie.keystore -keyalg RSA -keysize 2048 -validity 10000 -alias defender-grenzlinie

# 2. Build release APK
cordova build android --release

# 3. Sign APK
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 \
  -keystore defender-grenzlinie.keystore \
  platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk \
  defender-grenzlinie

# 4. Optimize APK
zipalign -v 4 \
  platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk \
  defender-grenzlinie.apk
```

## 🐛 Fehlerbehandlung

### "Command not found: cordova"
```bash
npm install -g cordova
```

### "JAVA_HOME is not set"
Stelle sicher, dass die Java-Umgebungsvariablen korrekt gesetzt sind (siehe Setup oben)

### "No Android SDK found"
Installiere das Android SDK und setze `ANDROID_HOME`

### "Build fails with: Error executing aapt"
```bash
cordova clean
cordova platform remove android
cordova platform add android
npm run build-dev
```

## 📱 Test auf Gerät

```bash
# Verbinde dein Android-Gerät via USB
adb devices

# Starte die App
npm run run

# Oder mit Logging
adb logcat | grep chromium
```

## 🎨 Anpassungen

### Icons ändern
Ersetze Dateien in `res/icon-android-*.png`

### Splash Screen
Ersetze Dateien in `res/splash-android-*.png`

### Farben & Styling
Bearbeite `style-enhanced.css`

### Spiel-Parameter
Bearbeite `game-enhanced.js` (Spielgeschwindigkeit, Schwierigkeitsgrade, etc.)

## 📊 Tipps zur Optimierung

1. **APK-Größe reduzieren**: Komprimiere Assets und entferne ungenutzte Plugins
2. **Performance**: Deaktiviere "effectsEnabled" auf älteren Geräten
3. **Batterie**: Nutze Canvas für Rendering statt DOM
4. **Speicher**: Begrenzte Particle-Effekte

## 🚀 Veröffentlichung

1. Erstelle Google Play Developer Account
2. Signiere die APK (siehe Release-Build)
3. Lade APK ins Play Store hoch
4. Setze Beschreibung, Screenshots, etc.
5. Veröffentliche!

## 📝 Lizenz

MIT - Frei verwendbar für private und kommerzielle Projekte

---

**Viel Spaß mit Defender: Grenzlinie! 🎮⚔️**
