# MuMu Player Installation Guide

## APK Status ✅

Die **defender-grenzlinie-final.apk** ist:
- ✅ 5.9KB klein
- ✅ Mit echtem Game-Code kompiliert (DefenderGame, GameView, GameThread)
- ✅ Signiert mit gültigem Zertifikat
- ✅ minSdk 21, targetSdk 34 (kompatibel)
- ✅ Alle Berechtigungen gesetzt

## Installation auf MuMu Player

### Schritt 1: ADB aktivieren
1. MuMu öffnen
2. Settings → Debug (falls nötig)
3. Stelle sicher dass ADB läuft

### Schritt 2: APK installieren
```bash
adb install defender-grenzlinie-final.apk
```

### Schritt 3: App starten
1. MuMu App Drawer öffnen
2. "Defender Grenzlinie" suchen und tippen

## Troubleshooting

### "Invalid APK" auf MuMu
- Versuche: `adb install -r defender-grenzlinie-final.apk` (force update)
- Oder: APK löschen und neu installieren

### App startet nicht
- Prüfe: `adb logcat` für Fehler
- Typisch: Activity nicht initialisiert

### APK zu groß angezeigt
- Das ist ein MuMu Display-Bug (zeigt manchmal falsche Größe)
- Echte Größe: `ls -lh defender-grenzlinie-final.apk` → 5.9K

## Validierung

Vor Installation: APK prüfen
```bash
./validate-apk.sh
```

Output sollte zeigen:
- ✅ Game-Code ist drin
- ✅ Signiert
- ✅ APK ist bereit für Installation

## Neubauen

```bash
./build-gradle.sh
```

Erstellt neue signierte APK mit aktuellem Game-Code.

---

**Wenn immer noch Probleme: Der MuMu Player braucht evtl. aktuelle Android Version + Developer Mode aktiviert!**
