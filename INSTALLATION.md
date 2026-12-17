# Installation auf MuMu Player

## 📥 Installation Schritt-für-Schritt

### 1. APK-Datei vorbereiten
```bash
# Die APK befindet sich hier:
defender-grenzlinie-final.apk
```

### 2. MuMu Player starten
- Öffne MuMu Player
- Stelle sicher, dass der Emulator vollständig gestartet ist

### 3. APK installieren

**Option A: Drag & Drop**
1. Ziehe `defender-grenzlinie-final.apk` in das MuMu-Fenster
2. Die Installation startet automatisch

**Option B: ADB (Android Debug Bridge)**
```bash
# Stelle sicher, dass ADB im PATH ist
adb devices  # Sollte das MuMu-Device zeigen

# Dann:
adb install defender-grenzlinie-final.apk
```

**Option C: Über MuMu Manager**
1. MuMu Manager öffnen
2. "Datei" → "APK installieren"
3. Wähle `defender-grenzlinie-final.apk`

### 4. App starten
- In MuMu: "DEFENDER GRENZLINIE" icon suchen
- Oder im Launcher nach "Defender" suchen
- Klick zum Starten

## 🎮 Steuerung in MuMu

### Maus-Steuerung
1. **MuMu Settings** öffnen (Zahnrad-Icon)
2. "Steuerungstyp" → "Maus + Keyboard"
3. "mit Tastatur steuern" **DEAKTIVIEREN** (wichtig!)
4. Speichern und neu starten

Dann:
- **Maus bewegen**: Spieler folgt Mauszeiger
- **Linksklick**: Menü-Buttons auswählen
- Schießen funktioniert automatisch

### Gamepad-Steuerung
1. Gamepad mit Computer verbinden
2. In MuMu Settings: "Gamepad" aktivieren
3. D-Pad zum Bewegen
4. Button A zum Schießen

## ✅ Installation erfolgreich wenn:
- App startet ohne Fehler
- Hauptmenü mit "START" und "SETTINGS" erscheint
- Touch/Maus reagiert auf das Menu

## 🐛 Troubleshooting

### "Invalid APK"
- APK-Datei ist beschädigt
- Versuche neu zu downloaden oder zu bauen

### "Installation fehlgeschlagen"
- Genug Speicher verfügbar? (benötigt ~20MB)
- MuMu komplett neustarten
- Alte Version deinstallieren: `adb uninstall com.grenzlinie.defender`

### Maus funktioniert nicht
- Stelle sicher "mit Tastatur steuern" ist DEAKTIVIERT
- Versuche "Maus + Keyboard" Modus neu zu wählen

### Spiel laggt
- Reduziere die Emulator-Auflösung in MuMu Settings
- Schließe andere Programme

## 📊 System-Anforderungen
- **Windows/Mac/Linux** mit ausreichend RAM (empfohlen: 4GB+)
- **MuMu Player** aktuell
- **Android API 19+** (wird vom Emulator bereitgestellt)

---

Bei Problemen: Spiele im EASY-Modus zum Testen!
