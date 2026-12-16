# 🎮 DEFENDER: GRENZLINIE

Ein **klassisches Arcade-Spiel** im modernen Gewand! Spielbar auf PC, Mobiltelefon und Tablet mit vollständiger Steuerungsunterstützung.

## ✨ Features

### 🎮 Gameplay
- **Klassisches Defender-Gameplay** mit modernem Twist
- **4 Schwierigkeitsgrade**: Einfach, Normal, Schwer, Extrem
- **Progressive Levels** mit anwachsender Schwierigkeit
- **Boss-Kämpfe** alle 5 Level
- **Bomben-Power-Up** zum Vernichten aller Gegner
- **Highscore-System** mit Bestenliste

### 🕹️ Steuerung
- **Tastatur**: Pfeiltasten + Leertaste (klassisch)
- **Maus**: Click zum Schießen
- **Touchscreen**: D-Pad + Buttons (Mobiltelefone & Tablets)
- **Gamepad**: Analogstick + Action-Buttons (Xbox, PlayStation, etc.)
- **Fernbedienung**: Vollständige Unterstützung

### 🎨 Visuals
- **Tag/Nacht-Modus** mit Farb-Overlays
- **Particle Effects** für Explosionen
- **Arcade-Stil UI** mit Neon-Optik
- **Responsive Design** für alle Bildschirmgrößen
- **Smooth Animations** und Übergänge

### 🔊 Audio & Einstellungen
- **Hintergrund-Musik** und Sound-Effekte
- **Einstellbare Lautstärke**
- **Steuerbare Effekte**
- **Schwierigkeits-Einstellungen**
- **Speicherte Highscores** (Local Storage)

## 🚀 Quick Start

### Für PC/Web
```bash
# Öffne einfach die HTML-Datei im Browser
open index-enhanced.html
```

### Für Android APK
```bash
# Benötigt: Cordova, Android SDK, Node.js

# 1. Abhängigkeiten installieren
npm install

# 2. Build-Script ausführen
./build.sh

# oder manuell:
cordova platform add android
cordova build android
```

Siehe [BUILD_GUIDE.md](BUILD_GUIDE.md) für detaillierte Anleitung.

## 🎯 Wie man spielt

### Ziel
- Zerstöre alle Gegner-Drohnen, bevor sie die linke Seite erreichen
- Sammle Punkte und erreiche höhere Level
- Bestige Boss-Gegner für große Punktzahlen

### Steuerung
| Aktion | Tastatur | Touch | Gamepad |
|--------|----------|-------|---------|
| Hoch | ↑ / W | Wischen ↑ | Stick ↑ |
| Runter | ↓ / S | Wischen ↓ | Stick ↓ |
| Links | ← / A | Wischen ← | Stick ← |
| Rechts | → / D | Wischen → | Stick → |
| Schießen | Leertaste | 🔥 Button | A/Cross |
| Bombe | B | 💣 Button | B/Circle |
| Pause | P | ⏸ Button | - |
| Menü | ESC | Settings | - |

### Tipps & Tricks
- 🎯 **Precision Shooting**: Kleine Pausen zwischen Schüssen für maximale Präzision
- 💣 **Bomben sparen**: Nutze Bomben erst bei kritischen Situationen
- 🏃 **Bewegung**: Ständige Bewegung = bessere Überlebenschancen
- 📊 **Schwierigkeit**: Starte mit "Einfach" und arbeite dich hoch
- 🌙 **Tag/Nacht**: Nutze verschiedene Zeiten für unterschiedliche Challenges

## 📁 Dateistruktur

```
Defender-Grenzlinie/
├── index-enhanced.html          ← Hauptspiel-Interface
├── game-enhanced.js             ← Game Engine & Logik
├── style-enhanced.css           ← Styling & Layout
├── config.xml                   ← Cordova Konfiguration
├── BUILD_GUIDE.md               ← Detaillierte APK-Anleitung
├── build.sh                     ← Quick Build Script
├── assets/
│   ├── images/
│   │   ├── player.png          ← Spieler-Grafik
│   │   ├── drone.png           ← Gegner-Grafik
│   │   ├── bomber.png          ← Boss-Grafik
│   │   ├── bullet.png          ← Schuss-Grafik
│   │   ├── explosion.png       ← Explosions-Effekt
│   │   └── background.png      ← Hintergrund
│   └── sounds/
│       ├── musik.mp3           ← Hintergrund-Musik
│       ├── shoot.wav           ← Schuss-Sound
│       ├── hit.wav             ← Treffer-Sound
│       ├── powerup.wav         ← Power-up Sound
│       └── gameover.wav        ← Game Over Sound
└── res/                        ← Icons & Splash (für APK)
```

## 🛠️ Entwicklung

### Setup
```bash
# 1. Repository klonen/öffnen
cd Defender-Grenzlinie

# 2. Dependencies installieren
npm install

# 3. Lokaler Test (Browser)
# Öffne index-enhanced.html im Browser

# 4. Android Development
npm run build-dev    # Debug APK
npm run build        # Release APK
npm run run          # Auf Gerät starten
```

### Anpassungen
- **Farben**: Siehe `:root` in `style-enhanced.css`
- **Spiel-Parameter**: Siehe `gameState` in `game-enhanced.js`
- **Schwierigkeiten**: Siehe `createDrone()` in `game-enhanced.js`
- **UI**: Bearbeite `index-enhanced.html`

## 📊 Technologie-Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Graphics**: Canvas 2D API
- **Mobile**: Cordova/PhoneGap
- **Platform**: Android 7.0+ (API Level 24+)

## 🎮 Browser-Kompatibilität

| Browser | ✅ Support |
|---------|-----------|
| Chrome | ✅ Vollständig |
| Firefox | ✅ Vollständig |
| Safari | ✅ Vollständig |
| Edge | ✅ Vollständig |
| Android Browser | ✅ Vollständig |
| iOS Safari | ⚠️ Limited (kein Gamepad) |

## 📱 Mobilgeräte

- ✅ Android 7.0+ (API Level 24+)
- ✅ Tablets (iPad, Android Tablets)
- ✅ Alle modernen Smartphones
- ✅ Externe Controller (Gamepad, Fernbedienung)

## 🐛 Häufige Probleme

### "Spiel lädt nicht"
- Stelle sicher, dass `assets/` Ordner mit Bildern und Sounds vorhanden ist
- Öffne Browser-Konsole (F12) für Error-Meldungen

### "Sounds spielen nicht ab"
- Überprüfe `assets/sounds/` Pfad
- Benutzer muss Seite mit Ton starten
- Chrome/Safari können Autoplay blockieren

### "Touch funktioniert nicht auf Android"
- Aktiviere `touch-action: none` in CSS
- Teste mit Chrome Dev Tools (Device Mode)

### "APK ist zu groß"
- Komprimiere Assets
- Entferne ungenutzte Plugins
- Nutze Proguard für Minification

## 🤝 Contributing

Verbesserungsvorschläge sind willkommen! Bitte erstelle einen Pull Request oder Issue.

### Verbesserungs-Ideen
- [ ] Multiple Spieler (Multiplayer)
- [ ] Verschiedene Waffen-Upgrades
- [ ] Lore & Story-Mode
- [ ] Verschiedene Level-Themes
- [ ] In-Game Achievements
- [ ] Social Sharing
- [ ] Cloud Highscores

## 📄 Lizenz

MIT License - Frei verwendbar für private und kommerzielle Projekte

## 🚀 Version History

### v1.0.0 (Aktuell)
- ✅ Kern-Gameplay implementiert
- ✅ Vollständige Steuerung (Tastatur, Maus, Touch, Gamepad)
- ✅ Tag/Nacht-System
- ✅ Schwierigkeitsgrade
- ✅ Highscore-System
- ✅ APK-Build-Support
- ✅ Mobile-Optimierung

---

**Viel Spaß mit DEFENDER: GRENZLINIE! ⚔️🎮**

*Ein Arcade-Klassiker für das moderne Zeitalter.*
