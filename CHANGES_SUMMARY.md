# Änderungen für Flieger-Ausrichtung und Spielfluss

## Hauptproblem behoben:
Die Gegner (Bomber und Drohnen) fielen vertikal von oben, aber ihre Bilder waren seitlich ausgerichtet.

## Lösung:
In der `drawEnemy()` Funktion (game-fixed.js, Zeile 976-983):
- Rotation um **-90 Grad** hinzugefügt, damit seitliche Bilder korrekt nach unten zeigen
- Koordinaten für das Canvas-Rendering angepasst (width und height getauscht)

## Code-Änderung:
```javascript
// VORHER:
ctx.drawImage(gameImages.bomber, -enemy.width/2, -enemy.height/2, enemy.width, enemy.height);

// NACHHER:
ctx.rotate(-Math.PI / 2);  // -90° Rotation
ctx.drawImage(gameImages.bomber, -enemy.height/2, -enemy.width/2, enemy.height, enemy.width);
```

## Bereits implementierte Features (nicht geändert):
✅ Bomber schießen zurück auf die Batterie
✅ Triebwerk-Glow-Effekte (Orange für Bomber, Grün für Drohnen)
✅ Hintergrund mit Vision-Modi (Tag, Nacht, Nachtsicht, Dämmerung)
✅ Spielfluss: Intro → Einstellungen → Briefing → Controls → Spiel
✅ Mobile Controls für Touchscreen
✅ Rahmen (grüner Border um die Spielfläche)

## Getestete Dateien:
- game-fixed.js: JavaScript-Syntax überprüft ✓
- index.html: Lädt game-fixed.js ✓
- Keine neuen Abhängigkeiten hinzugefügt ✓
