# Gradle Template für Android Spiele

Dieses Verzeichnis enthält eine funktionierende Gradle-Konfiguration für Android-Spiele-Projekte.

## 📁 Dateien

- `build.gradle` - Root-Level Gradle Config
- `settings.gradle` - Projekt-Struktur Definition
- `gradle.properties` - Globale Gradle Properties
- `local.properties` - Lokale SDK-Konfiguration
- `app-build.gradle` - App-Modul Gradle Config

## 🔧 Verwendung

1. Kopiere alle Dateien in dein neues Projekt
2. Passe `local.properties` an (SDK-Pfad)
3. Starte Build mit: `./gradlew clean assembleRelease`

## ⚙️ Wichtige Settings

- **compileSdk**: 30 (stabil, breit kompatibel)
- **minSdk**: 19 (maximale Kompatibilität)
- **targetSdk**: 30
- **Java**: 1.8 (Lambda-kompatibel für viele Devices)

## 🚀 Schnell-Start

```bash
cp -r gradle-template/* /dein/neues/projekt/
cd /dein/neues/projekt
./gradlew clean assembleRelease
```

Fertig! Die APK wird in `app/build/outputs/apk/release/` generiert.
