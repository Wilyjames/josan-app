# V2 · Messung Rechenzeit (Konzept 16.4)

> GÉNÉRÉ par `node scripts/v2-mess/messen.mjs` — ne pas éditer à la main.
> Gemessen: 2026-12-18T14:38:30.477Z · Node v22.23.5 · 20 Läufe je Größe (+1 Aufwärmlauf, nicht gezählt) · erfundene Zustände (grosseWelt.js, Saat 1217…).
> Gemessen im Container (Node), nicht im Browser: Größenordnung, auf dem Gerät zu bestätigen.

Weg der Bildschirme: `rechnenSchrittweise` — (1) Plan lesen und prüfen = erstes nutzbares Ergebnis (Lage), (2) jede Doppelbelegung einzeln, (3) Vergleich P0/P1, (4) Krise. Zwischen zwei Schritten wird die Hand zurückgegeben; „Abbrechen“ greift zwischen zwei Schritten.

| Größe | Baustellen | Schichten | Posten | Personen | Doppelbelegungen (Median) | erstes Ergebnis p50 / p95 | alles p50 / p95 | längster Block p50 / p95 | erneut lesen (Cache) p50 / p95 |
|---|---|---|---|---|---|---|---|---|---|
| klein (Übung Kap. 09) | 4 | 21 | 52 | 12 | 0 | 4 ms / 134 ms | 7 ms / 200 ms | 4 ms / 134 ms | 0 ms / 1 ms |
| realistisch (volle Woche) | 30 | 148 | 447 | 90 | 3 | 813 ms / 1184 ms | 1588 ms / 2192 ms | 813 ms / 1184 ms | 2 ms / 3 ms |
| groß (doppelte Woche) | 60 | 299 | 884 | 180 | 7 | 1500 ms / 2718 ms | 3802 ms / 5020 ms | 1971 ms / 2718 ms | 5 ms / 7 ms |

## Gegen die Entwurfsziele (16.4: nicht gemessene Hypothesen)

| Größe | erstes nutzbares Ergebnis < 5 s (p95) | lokale Interaktion < 300 ms (Cache, p95) | längster Block < 300 ms (p95) |
|---|---|---|---|
| klein (Übung Kap. 09) | erreicht (134 ms) | erreicht (1 ms) | erreicht (134 ms) |
| realistisch (volle Woche) | erreicht (1184 ms) | erreicht (3 ms) | nicht erreicht (1184 ms) |
| groß (doppelte Woche) | erreicht (2718 ms) | erreicht (7 ms) | nicht erreicht (2718 ms) |

## Lesart

- Ein Rechenschritt läuft am Stück: der längste Block ist die Zeit, in der die Seite nicht reagiert, und die Zeit bis „Abbrechen“ greift.
- Über 300 ms: der Schritt „Plan prüfen“ (gemeinsame Besetzung aller Schichten) ist der Engpass; nächster Hebel: diesen Schritt in einen Worker verlegen oder nur die geänderten Objekte neu rechnen (16.8, `neuberechnen.js`).
- „erneut lesen“: derselbe Zustand, derselbe Tag → derselbe Rechenlauf aus dem Cache (kein zweiter Rechenlauf, LOT 6).
