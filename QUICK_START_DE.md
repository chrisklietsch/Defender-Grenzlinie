# DEFENDER GRENZLINIE - QUICK START GUIDE

## 🎮 Spiel Starten

### Web-Version
```bash
# index.html im Browser öffnen
# Oder lokaler Server:
python3 -m http.server 8000
# Dann: http://localhost:8000
```

### Android APK
```bash
./build.sh
# APK befindet sich in app/build/outputs/apk/
```

---

## 🎯 Steuerung

| Taste | Aktion |
|-------|--------|
| **Maus bewegen** | Spieler bewegen |
| **Linksklick / Leertaste** | Schießen |
| **Pfeiltasten / WASD** | Alternative Bewegung |
| **D** | Schwierigkeit (LEICHT → MITTEL → SCHWER → EXTREM) |
| **V** | Vision (TAG → NACHT → NACHTSICHT) |
| **S** | SoFunk Befehle (EIN/AUS) |
| **P** | Pause |

---

## 📂 Wichtige Dateien

| Datei | Funktion |
|-------|----------|
| `game.js` | 🔴 **HAUPT-SPIELLOGIK** |
| `index.html` | 🔴 **HAUPT-HTML** |
| `style.css` | 🔴 **HAUPT-STYLES** |
| `DEVELOPER_HANDOVER.md` | Diese ausführliche Doku |
| `APK_INFO.md` | Android Build Info |
| `BUILD_GUIDE.md` | Detaillierte Build-Anleitung |

---

## 🔧 Zu Fixen (KRITISCH)

### Bug #1: Debug-Code in game.js (Zeile ~418)
```javascript
// ENTFERNEN:
drawDrohne(gameState.drohnen[0]); // ← Das ist Debug!
```

### Bug #2: Friendly-Fire Scoring
Spieler bekommt +10 Punkte für das Abschießen von **Verbündeten**!
- Fix: Verbündete nicht zählen ODER negative Punkte

---

## 🎨 Schwierigkeitsstufen

| Level | Speed | Spawn | Health |
|-------|-------|-------|--------|
| LEICHT | 2.0 | 1000ms | 100 |
| MITTEL | 3.5 | 700ms | 60 |
| SCHWER | 5.0 | 500ms | 40 |
| EXTREM | 7.0 | 300ms | 30 |

---

## 👁️ Vision-Modi

- **TAG**: Blauer Himmel, Wolken (freundlich)
- **NACHT**: Finsternis, Sterne, rote Flugzeuge
- **NACHTSICHT**: Grüner Monochrom mit Glow-Effekt

---

## 🔊 SoFunk-System

Dynamische Befehle:
- `⚠ ANGRIFF VON RECHTS` - Warnung
- `✓ Verbündete erkannt` - Support
- `⬆ LEVEL UP` - Progression

---

## 📊 Scoring

- Feindliche Drohne abschießen: **+50 Punkte** ✅
- Verbündete treffen: **+10 Punkte** ⚠️ (sollte -20 sein!)
- Dauerhaftes Spielen: **+1 Punkt/Frame**

---

## 🐛 Gameplay-Logik

```
Spieler (Mittel unten)
  ↓ schießt nach OBEN
  
Angreifer (von RECHTS)
  ← schießen nach LINKS
  
Verbündete (40%)
  → unterstützen den Spieler
```

---

## 🚀 Nächste Schritte

1. **Bugs fixen** (siehe oben)
2. **Sound hinzufügen** (SoFunk Audio)
3. **Animationen** (Explosionen, Effekte)
4. **UI polishen** (Leaderboard, etc.)
5. **APK testen & deployen**

---

**Viel Spaß! 🎮🚀**
