# Unsichtbar · AR-Ausstellung

WebAR-Projekt mit drei Stationen. Besucher scannen am Eingang einen QR-Code, tippen auf «Kamera starten» und halten das Handy auf ein Plakat. Dann breitet sich Papier über dem Plakat aus, und eine Zeichnung zeigt, was dahintersteckt. Keine App nötig.

Online: https://c-a-s-k-o-n.github.io/unsichtbar/unsichtbar-ar/

## Was drin ist

| Ordner / Datei | Inhalt |
|---|---|
| `index.html` | Startseite und AR-Szene, oben im Script die Einstellungen (Zeiten, Ruhe) |
| `inhalte.js` | Alle Texte, Zahlen, Quellen und die Positionen von Zahlen und Pfeilen |
| `ar.js` | Der Ablauf: Papier, Tusche, Farbe, Zahlen, Zettel, Antippen |
| `zeichnungen/` | Alle Zeichnungen. `pfeil…`, `kreis…` und `strich…` stammen 1:1 aus dem Skizzenbuch |
| `vorschau.html` | Alle Zeichnungen und Fakten ohne Kamera (Backup, falls AR nicht klappt) |
| `quellen.html` | Alle Quellen mit Links |
| `eingang.html` | Eingangsschild A4 mit QR-Code, wird automatisch erzeugt |
| `plakate/` | Die drei Plakate als PNG und als Druck-PDF (A3) |
| `targets/targets.mind` | Erkennungsdaten der drei Plakate |
| `lib/` | A-Frame 1.5.0, MindAR 1.2.5, QR-Code (alles lokal) |
| `videos/`, `karten/` | Alte Version, werden nicht mehr gebraucht |

## Was passiert, wenn ein Plakat erkannt wird

1. **Papier** breitet sich über dem Plakat aus.
2. **Tusche:** Die Zeichnung zeichnet sich Strich für Strich.
3. **Farbe** läuft in die Zeichnung hinein.
4. **Zahlen** erscheinen, rote Pfeile zeigen auf die passende Stelle. Zu jeder Zahl fliegt ein **Zettel** mit dem Text an seinen Platz, zwei über und zwei unter dem Plakat.
5. **Antippen:** Ein roter Kreis zeichnet sich um die Zahl, und ihr Zettel kommt gross nach vorne. Nochmals oder daneben tippen legt ihn zurück.

Verliert die Kamera das Plakat kurz, bleibt alles stehen. Erst nach 6 Sekunden wird es zurückgesetzt (`GRACE_MS` in `index.html`).

## Testen ohne Kamera und Plakat

`index.html?demo` öffnen (auf der Startseite der Link «Effekte testen»). Oben links wechselst du die Station, oder mit den Tasten 1, 2, 3.
Lokal geht das nur über einen kleinen Server, z. B. die Extension «Live Server» in VS Code.

## Drucken

- `plakate/plakate-A3-druck.pdf` auf A3 oder grösser drucken, **matt**. Nichts daran ändern, sonst erkennt die Kamera die Plakate nicht mehr.
- `eingang.html` über die **Online-Adresse** öffnen und drucken (A4, ohne Ränder, mit Hintergrundgrafiken).

## Ändern

- **Texte und Zahlen:** `inhalte.js` gilt für die Vorschau. In der AR sind Zahlen (`z-…png`) und Zettel (`notiz-…webp`) gezeichnete Bilder und müssen bei einer Änderung neu erstellt werden.
- **Tempo:** `TIMING` in `index.html`. **Leben der Linien:** `WACKELN`, 0 = ganz ruhig.
- **Plakat ändern:** Dann braucht es neue Erkennungsdaten. Die drei Plakate in der Reihenfolge 01, 02, 03 im MindAR Compiler (https://hiukim.github.io/mind-ar-js-doc/tools/compile) hochladen und als `targets/targets.mind` speichern.

## Tipps für den Ausstellungstag

- Gleichmässiges Licht auf die Plakate, keine Spots, die blenden.
- Plakate auf Augenhöhe, ca. 1 bis 2 Meter Abstand.
- WLAN oder Handyempfang prüfen. Die Seite lädt ca. 8 MB.
- Ein Tablet mit `vorschau.html` bereitlegen. Auf dem iPhone in Safari öffnen.
