# 🎮 Defender Grenzlinie - APK Builds

## 📦 Verfügbare APK-Dateien

### **defender-grenzlinie-signed.apk** ✅
- **Status:** Signiert mit privatem Keystore
- **Größe:** ~14 KB
- **Verwendung:** Installation auf Android-Geräten oder Play Store Upload
- **Signatur:** Self-Signed mit RSA-2048
- **Gültigkeit:** Zertifikat gültig bis 2054

### **defender-grenzlinie-unsigned.apk** (Entwicklung)
- **Status:** Unsigniert
- **Größe:** ~14 KB
- **Verwendung:** Debug-Builds, Test-Installations auf Entwicklungsgeräten
- **Installation:** Meist nicht auf Produktionsgeräten zulässig

## 🔐 Signaturdetails

```
Keystore: defender-grenzlinie.keystore
Passwort: [PRIVAT - nicht im Git speichern]
Alias: defender-grenzlinie
Algorithmus: SHA256withRSA
Key-Größe: 2048 bits
```

## 📱 Installation

### Auf Android-Gerät:
1. APK auf Gerät transferieren:
   ```bash
   adb install defender-grenzlinie-signed.apk
   ```

2. Oder manuelle Installation:
   - APK-Datei auf das Gerät kopieren
   - Dateimanager öffnen → APK anklicken → Installieren

### Über Play Store:
Die signierte APK kann direkt zu Google Play Console hochgeladen werden.

## 🎮 Spiel-Features

- **Steuerung:** Tastatur, Maus, Touch, Gamepad
- **Schwierigkeitsgrade:** Easy, Normal, Hard, Insane
- **Tag/Nacht-Modus:** Mit visuellen Overlays
- **Highscore-System:** Lokale Speicherung
- **Responsive Design:** Für alle Bildschirmgrößen optimiert

## 📋 Anforderungen

- **Minimum SDK:** Android 21 (5.0 Lollipop)
- **Target SDK:** Android 34
- **Internet:** Für Musik/Sounds (optional)
- **RAM:** ~50 MB

## 🔧 Weitere APK-Builds erstellen

```bash
./build-signed-apk.sh
```

**Nicht vergessen:** build-signed-apk.sh Script verwendet gespeicherte Keystore-Passwörter!

---

**Erstellt:** 2024-12-16
**Version:** 1.0
