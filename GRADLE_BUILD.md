# Gradle Build Anleitung

## Schnellstart
```bash
./build-gradle.sh
```

Das ist alles! Die APK wird gebaut und signiert.

## Manueller Build
```bash
export ANDROID_HOME=/opt/android-sdk
./gradlew --no-daemon clean assembleRelease
jarsigner -keystore defender-grenzlinie.keystore -storepass "DefenderGame2024!" app/build/outputs/apk/release/app-release-unsigned.apk defender-grenzlinie
```

## Wichtige Dateien
- **gradle-template/** - Vollständige Gradle-Konfiguration (kopiert zur Wiederverwendung)
- **build.gradle** - Root Gradle (minimal)
- **app/build.gradle** - App-spezifische Einstellungen
- **gradle.properties** - Android-Einstellungen (AndroidX enabled)
- **local.properties** - Android SDK Pfad

## APK Ausgabe
- `app/build/outputs/apk/release/app-release-unsigned.apk` - Unsigned Gradle-Build
- `defender-grenzlinie-final.apk` - Final signierte APK (zum Installieren)

## Troubleshooting

### "ANDROID_HOME nicht gefunden"
```bash
export ANDROID_HOME=/opt/android-sdk
```

### Gradle Daemon Fehler
```bash
./gradlew --stop
./build-gradle.sh
```

### Lint Fehler
Die Lint-Checks sind deaktiviert (siehe `app/build.gradle`)
