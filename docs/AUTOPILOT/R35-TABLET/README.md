# R35 · 3.5 — Tablett auf der Baustelle (27.10.2026)

Regeln: `src/styles/tablet.js` (eine Media-Query `screen and (min-width:768px) and (max-width:1180px)`),
angeschlossen zeilenneutral in `src/styles.js` (Zeile 6: Import, letzte Zeile: `+TABLET_CSS`).
Banc: `src/__tests__/r35-tablet-touch-und-satzmatrix.test.js`.

Aufnahmen: Dev-Server im Demo-Modus, Administrator bzw. Mitarbeiter-App, Uhr fest auf 28.10.2026 09:00,
`reducedMotion`, deviceScaleFactor 1. `vorher/` = b2271c3a4, `nachher/` = fix/r34-tablet.

## Desktop: Pixel-Diff = 0

| Ansicht | 1920 | 1366 |
|---|---|---|
| 01 Durchführung | 0 | 0 |
| 02 Glocke (offen) | 0 | 0 |
| 03 Stundenlöhne, Matrix | 0 | 0 |
| 04 Lohn → Konditionen, Satz-Matrix | 0 | 0 |
| 05 Checkliste | 0 | 0 |
| 06 Kontrolle, digitale Erfassung | 0 | 0 |
| 07 MA-Plan | 0 | 0 |

(Pixelvergleich PIL `ImageChops.difference`, Bounding-Box leer.)

## Tablet: Touch-Ziele unter 44 px (gemessen im Scope der fünf Schirme)

| Schirm | 1024 vorher | 1024 nachher | 820 vorher | 820 nachher |
|---|---|---|---|---|
| Glocke (Panel offen) | 77 | 0 | 0 | 0 |
| Durchführung, Board | 158 | 0 | 0 | 0 |
| Durchführung, Zeiterfassung | 56 | 0 | 0 | 0 |
| Checkliste (inkl. A-Nummer-Wahl) | 1 | 0 | 0 | 0 |
| Kontrolle + Erfassung | 1 | 0 | 0 | 0 |
| MA-App Heute / Plan / Stunden / Material / Anträge | 14 / 39 / 11 / 8 / 8 | 0 | 4 / 14 / 7 / 4 / 4 | 0 |

## Satz-Matrix

`08-stundenloehne-matrix-gescrollt-*` und `09-konditionen-satzmatrix-gescrollt-*`: Kasten waagrecht
gescrollt (scrollLeft 260 bzw. 55). Vorher läuft die Namensspalte aus dem Bild, nachher bleibt sie stehen;
der Kopf ist fixiert (Kasten `max-height:min(64vh,600px)`, wie `.tbl-wrap`). Der Kasten endet bei
1024 px an x=977, bei 820 px an x=785; die Seite bleibt so breit wie der Schirm (keine Seitenverschiebung).
