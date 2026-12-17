# 🎮 DEFENDER GRENZLINIE

Ein professionelles Android Spiel im Defender-Stil - ein klassisches Shoot-em-up mit modernem Design und vollständiger Steuerungsunterstützung.

## 🌟 Features

### 🎯 Gameplay
- **Defender-Style Shooter**: Bewege deinen Spieler und schieße feindliche Schiffe ab
- **3 Schwierigkeitsstufen**: EASY (1500ms), NORMAL (1000ms), HARD (600ms Spawn)
- **Score-System**: 10/20/30 Punkte je nach Schwierigkeit
- **Leben-System**: 3 Leben pro Spiel
- **Auto-Restart**: Game Over → 3 Sekunden → Automatischer Neustart

### 🎮 Steuerung (Universell)
- **Touch-Steuerung**: Finger bewegen, Spieler folgt → Automatisches Schießen
- **Maus-Steuerung**: Maus bewegen im Emulator → Click für Menü
- **Gamepad**: DPAD zum Bewegen, Button A zum Schießen
- **Fernbedienung**: DPAD + Select-Taste

### 🎨 Optik
- **Menu System**: Professionelle Hauptmenü + Einstellungen
- **Background Overlays**: 
  - NORMAL: Schwarzer Hintergrund
  - DAY: Warmes Tageslicht-Overlay
  - NIGHT: Dunkles Nacht-Overlay
- **60 FPS**: Smooth Rendering auf allen Devices
- **Responsive Design**: Passt sich an beliebige Auflösung an

## 📱 Technische Daten

```
API Level:        30 (Android 11)
minSdk:           19 (Android 4.4+)
targetSdk:        30
Größe:            12 KB (signierte APK)
Rendering:        SurfaceView + Canvas
FPS:              60
Sprache:          Pure Java (kein Kotlin)
Dependencies:     Nur Android Framework
```

## 🚀 Installation

### Schnellstart
1. **APK Datei**: `defender-grenzlinie-final.apk`
2. **Installation auf MuMu**:
   ```bash
   adb install defender-grenzlinie-final.apk
   ```
3. **Im Emulator**: App suchen und starten
4. **Spielen**: "START" → Schwierigkeit wählen → Spielen!

Für detaillierte Anleitung siehe [INSTALLATION.md](./INSTALLATION.md)

## 🎮 Wie spielen

### Hauptmenü
- **START**: Spiel mit aktuellen Einstellungen starten
- **SETTINGS**: Schwierigkeit und Hintergrund konfigurieren

### Einstellungen
- **DIFFICULTY**: EASY / NORMAL / HARD
- **BACKGROUND**: NORMAL / DAY / NIGHT
- **BACK**: Zurück zum Hauptmenü

### Gameplay
- **Bewege Spieler**: Touch/Maus/Gamepad
- **Schieße**: Automatisch oder Button drücken
- **Ausweichen**: Feinde berühren = Leben verloren
- **Ziel**: Höchster Score möglich!

Siehe [SPIELANLEITUNG.md](./SPIELANLEITUNG.md) für vollständige Anleitung.

## 🏗️ Entwickler-Info

### Projekt-Struktur
```
Defender-Grenzlinie/
├── app/
│   ├── src/main/java/com/grenzlinie/defender/
│   │   └── DefenderGame.java          (Komplettes Spiel in einer Datei)
│   ├── src/main/AndroidManifest.xml
│   └── build.gradle
├── build.gradle                        (Root Gradle config)
├── settings.gradle
├── gradle.properties
├── local.properties
└── defender.keystore                   (Signing Key)
```

### Spiel-Architektur
```
DefenderGame.java (1800+ Zeilen)
├── DefenderGame (Activity)
├── GameView (SurfaceView + SurfaceHolder.Callback)
├── GameThread (Rendering Thread, 60 FPS)
├── Game (Game Logic + State Management)
├── Player
├── Enemy
└── Bullet
```

### Build & Release
```bash
# Clean Build
./gradlew clean assembleRelease

# Mit Signing
jarsigner -keystore defender.keystore -storepass 123456 \
  defender-grenzlinie-final.apk defender
```

## 🔧 Build-System
- **Gradle**: 9.8.2
- **Android Gradle Plugin**: 8.2.0
- **minSdk**: 19 für maximale Kompatibilität
- **compileSdk**: 30 für stabile APIs

## 📊 Code-Statistik
- **Klassen**: 7 (DefenderGame, GameView, GameThread, Game, Player, Enemy, Bullet)
- **Zeilen Code**: ~1800
- **Features**: 50+ (Menu, Settings, Gameplay, Input Handling, etc.)
- **Dependencies**: 0 (nur Android Framework)

## 🎯 Performance
- **Target**: 60 FPS
- **Thread Model**: 1 Render Thread + UI Thread
- **Garbage Collection**: Minimal durch Object Pooling Ready
- **Memory**: ~20-50 MB runtime

## 🐛 Bekannte Limitationen
- Keine Sound/Audio
- Keine Particle Effects (nur Circles)
- Keine Leaderboard/Persistierung
- Nur englisch/deutsch UI

## 🚀 Zukünftige Verbesserungen
- [ ] Sound-System (SFX + Music)
- [ ] Particle Effects
- [ ] HD Grafiken
- [ ] Leaderboard-Speicherung
- [ ] Verschiedene Waffe-Typen
- [ ] Power-Ups
- [ ] Boss-Level
- [ ] Vibration Feedback

## 📄 Lizenz
Proprietär - Defender Grenzlinie, 2026

## 👨‍💻 Entwicklung
Erstellt mit **Android Gradle Build System** und **pure Java**
für maximale Kompatibilität und minimale Abhängigkeiten.

---

**Status**: ✅ Produktionsreif | **API**: 19-30 | **Größe**: 12KB | **FPS**: 60

🎮 Viel Spaß beim Spielen! 🎯
