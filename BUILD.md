# Builds: Windows-Installer (EXE) und Android-APK

Beide Pakete enthalten dasselbe Spiel-Bundle (`index.html`, `game-enhanced.js`, `style-pro.css`, `assets/`),
das von `scripts/build-www.sh` nach `dist/www/` zusammengestellt wird.

## Schnellstart

```bash
./scripts/setup-build-env.sh      # einmalig (oder nach Codespace-Neustart): wine, npm-Pakete, Android-SDK-Pakete
./scripts/build-windows.sh        # -> dist/windows/Defender-Grenzlinie-Setup-<version>.exe
./scripts/build-android.sh        # -> dist/android/Defender-Grenzlinie-<version>.apk (signiert)
```

Die Skripte sind idempotent und enthalten alle Workarounds, die beim ersten Einrichten nötig waren (siehe unten).

## Windows (Electron + electron-builder / NSIS)

- Projekt: `desktop/` (`main.js` = Fenster-Hülle, `package.json` = electron-builder-Konfiguration)
- Installer-Typ: NSIS-Assistent (`oneClick: false`), Installationspfad wählbar, Desktop- und Startmenü-Verknüpfung,
  Deinstallation über *Apps & Features* (Uninstaller wird von NSIS automatisch erzeugt), deutsche Sprache.
- Version: `desktop/package.json` → `version`.
- **Nicht code-signiert**: Windows SmartScreen zeigt beim ersten Start „Unbekannter Herausgeber“ → *Weitere Informationen → Trotzdem ausführen*.
  Für Tester normal; für eine Verteilung ohne Warnung wäre ein Code-Signing-Zertifikat nötig.
- F11 oder der VOLLBILD-Button schalten das Fenster in Vollbild.

### Stolpersteine (bereits in den Skripten gelöst)

| Problem | Lösung |
|---|---|
| `wine is required` – electron-builder setzt Icon/Versionsinfo der EXE unter Linux per wine | `dpkg --add-architecture i386 && apt-get install wine wine64` (ohne i386 gibt es `Unable to locate package wine32`) |
| `Cannot read properties of null (reading 'channel')` nach erfolgreichem Build | `"publish": null` in der build-Konfiguration (kein Auto-Update/Repository konfiguriert) |
| wine-Debug-Ausgaben fluten das Log | `WINEDEBUG=-all` |
| Electron-Postinstall wird von npm 12 geblockt | nicht nötig für den Build – electron-builder lädt die Win32-Electron-Binaries selbst (Cache `~/.cache/electron`) |

## Android (WebView-App, Gradle)

- Projekt: `android/` – `MainActivity` lädt das Spiel aus `assets/www/` über `WebViewAssetLoader`
  (`https://appassets.androidplatform.net/...`), damit Audio/Medien nicht an `file://`-Beschränkungen scheitern.
- Landscape, immersiver Vollbildmodus, Bildschirm bleibt an, Zurück-Taste = ESC im Spiel (im Intro: App beenden),
  Leanback-Launcher-Eintrag für Android TV / Fernbedienung.
- Version: `android/app/build.gradle` → `versionCode` **(bei jedem Release erhöhen, sonst verweigert Android das Update)** und `versionName`.
- Signatur: `defender-grenzlinie.keystore` im Repo-Root, Alias `defender-grenzlinie`. Passwörter per Umgebungsvariable
  `DEFENDER_KEYSTORE_PASSWORD`, `DEFENDER_KEY_ALIAS`, `DEFENDER_KEY_PASSWORD` überschreibbar (Default steht in `app/build.gradle`).
  **Denselben Keystore für alle Versionen verwenden**, sonst lässt sich ein Update nur nach Deinstallation installieren.
- Installation auf dem Gerät: APK übertragen → öffnen → „Unbekannte Quellen“ für den Dateimanager/Browser erlauben.

### Stolpersteine (bereits in den Skripten gelöst)

| Problem | Lösung |
|---|---|
| AGP 8.x lehnt JDK 25 ab | `JAVA_HOME=/usr/local/sdkman/candidates/java/21.0.13.0+2-ms` (im Skript gesetzt) |
| Gradle-Daemon stirbt („Gradle build daemon disappeared unexpectedly“) – zu wenig RAM im Codespace (8 GB, VS-Code-Java-Extension belegt viel) | `org.gradle.daemon=false`, `-Xmx1536m`, `parallel=false` in `android/gradle.properties`; `--no-daemon` im Skript. Alte Daemons ggf. mit `ps -eo pid,args | grep GradleDaemon` finden und `kill <pid>` |
| Gradle-Wrapper | `android/gradlew` (Gradle 8.5, passend zu AGP 8.2.2); erzeugt via `gradle wrapper --gradle-version 8.5` |
| SDK | `/opt/android-sdk` mit `platforms;android-34`, `build-tools;34.0.0`; `local.properties` wird vom Skript geschrieben |

## Ausgabe

```
dist/
├── www/        Spiel-Bundle (Quelle für beide Pakete)
├── windows/    Defender-Grenzlinie-Setup-<version>.exe  (+ win-unpacked/ zum Direktstart ohne Installation)
└── android/    Defender-Grenzlinie-<version>.apk
```

`dist/` ist nicht versioniert. Für Tester die Dateien z.B. als GitHub-Release anhängen:

```bash
gh release create v1.1.0 dist/windows/Defender-Grenzlinie-Setup-*.exe dist/android/Defender-Grenzlinie-*.apk --title "Defender Grenzlinie 1.1.0" --notes "Testversion"
```

## Veraltete Build-Reste

`app/`, `src/`, `res/`, `apk-build/`, `build.gradle`, `settings.gradle` im Repo-Root, `*.sh` im Root sowie die
`defender-grenzlinie-*.apk` stammen aus einem früheren, nativen Java-Ansatz und werden **nicht** mehr verwendet.
