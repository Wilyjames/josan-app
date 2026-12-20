# MESSUNG F13 — C2-SOLVEUR-SCHNELL (Konto 2, 19.12.2026) — Schlüssel `concept:v2_perf_1219`

Gemessen mit `node scripts/v2-mess/messen.mjs --n 20` (20 Läufe je Größe + 1 Aufwärmlauf, erfundene Zustände `grosseWelt.js`,
Saat 1217…), Node v22.23.5 im Container, nicht im Browser: Größenordnung, auf dem Gerät zu bestätigen.
Drei Läufe auf demselben Rechner, direkt nacheinander:

- **AUS** : Karte leer (heutiger Stand in Prod) — `node scripts/v2-mess/messen.mjs --n 20`
- **AN ohne F13** : nur der WIP C2-PERF (`suchenSchnell`, Stand e795082d44) — `--an concept:v2_perf_1219`
- **AN mit F13** : + `kandidatPruefen` je Person × Funktion × Segment gemerkt (dieser Lot) — `--an concept:v2_perf_1219`

## Erstes nutzbares Ergebnis (Lage = „Plan prüfen“, der längste Block), ms

| Welt | Posten | Personen | AUS p50 / p95 | AN ohne F13 p50 / p95 | AN mit F13 p50 / p95 |
|---|---|---|---|---|---|
| klein (Übung Kap. 09) | 52 | 12 | 7 / 146 | 7 / 19 | 6 / 22 |
| realistisch (volle Woche) | 447 | 90 | 1090 / 1349 | 222 / 283 | **177 / 229** |
| groß (doppelte Woche) | 884 | 180 | 2835 / 3525 | 699 / 807 | **456 / 568** |

## Alles (Lage + Doppelbelegungen + Vergleich + Krise), ms

| Welt | AUS p50 / p95 | AN ohne F13 p50 / p95 | AN mit F13 p50 / p95 |
|---|---|---|---|
| klein | 14 / 191 | 13 / 43 | 12 / 39 |
| realistisch | 2054 / 2378 | 470 / 623 | **367 / 434** |
| groß | 5490 / 6124 | 1528 / 1683 | **1001 / 1129** |

## Längster Block p95 (Ziel < 300 ms, Konzept 16.4)

| Welt | AUS | AN ohne F13 | AN mit F13 |
|---|---|---|---|
| klein | 146 ms erreicht | 19 ms erreicht | 22 ms erreicht |
| realistisch | 1349 ms nicht erreicht | 286 ms erreicht (knapp) | **229 ms erreicht** |
| groß | 3525 ms nicht erreicht | 814 ms nicht erreicht | 568 ms nicht erreicht |

„Erneut lesen (Cache)“ bleibt unverändert (≤ 12 ms p95 in allen drei Läufen).

## Was bleibt
- Die Suche erreicht in allen drei Größen weiterhin die Grenze von 200 000 Knoten (`suche: { vollstaendig: false, knoten: 200001 }`,
  Saat 1217). Ein neuer Schnitt (Élagage) würde `knoten` ändern — und damit die Ausgabe: nicht in diesem Lot, das byte-gleich bleibt.
- groß (doppelte Woche) bleibt über 300 ms. Nächster Hebel, ausgabeändernd und daher eigener Schlüssel: eine engere obere Schranke
  (Teams, deren offene Posten keinen Kandidaten mehr haben) oder die Rechnung im Worker (BESOIN COMPTE 1, anschluss/rechnen.js).

## Gleichheit
`src/modules/v2/personal/__tests__/suchen-schnell-1219.test.js` — 200 Welten AN = AUS byte-gleich (`knoten`, `vollstaendig` inklusive,
die Hälfte mit kleiner `grenzeKnoten`), Schlüssel AUS: derselbe Weg (`suchenSchnell` nie aufgerufen).
