# V2 · Messung Rechenzeit (Konzept 16.4)

> GÉNÉRÉ par `node scripts/v2-mess/messen.mjs` — ne pas éditer à la main.
> Gemessen: 2026-12-18T15:09:15.319Z · Node v22.23.5 · 20 Läufe je Größe (+1 Aufwärmlauf, nicht gezählt) · erfundene Zustände (grosseWelt.js, Saat 1217…).
> Gemessen im Container (Node), nicht im Browser: Größenordnung, auf dem Gerät zu bestätigen.

Weg der Bildschirme: `rechnenSchrittweise` — (1) Plan lesen und prüfen = erstes nutzbares Ergebnis (Lage), (2) jede Doppelbelegung einzeln, (3) Vergleich P0/P1, (4) Krise. Zwischen zwei Schritten wird die Hand zurückgegeben; „Abbrechen“ greift zwischen zwei Schritten.

| Größe | Baustellen | Schichten | Posten | Personen | Doppelbelegungen (Median) | erstes Ergebnis p50 / p95 | alles p50 / p95 | längster Block p50 / p95 | erneut lesen (Cache) p50 / p95 |
|---|---|---|---|---|---|---|---|---|---|
| klein (Übung Kap. 09) | 4 | 21 | 52 | 12 | 0 | 6 ms / 115 ms | 13 ms / 181 ms | 6 ms / 115 ms | 0 ms / 0 ms |
| realistisch (volle Woche) | 30 | 148 | 447 | 90 | 3 | 869 ms / 1133 ms | 1698 ms / 2034 ms | 869 ms / 1133 ms | 2 ms / 6 ms |
| groß (doppelte Woche) | 60 | 299 | 884 | 180 | 7 | 2413 ms / 2900 ms | 4563 ms / 5225 ms | 2413 ms / 2900 ms | 5 ms / 7 ms |

## Gegen die Entwurfsziele (16.4: nicht gemessene Hypothesen)

| Größe | erstes nutzbares Ergebnis < 5 s (p95) | lokale Interaktion < 300 ms (Cache, p95) | längster Block < 300 ms (p95) |
|---|---|---|---|
| klein (Übung Kap. 09) | erreicht (115 ms) | erreicht (0 ms) | erreicht (115 ms) |
| realistisch (volle Woche) | erreicht (1133 ms) | erreicht (6 ms) | nicht erreicht (1133 ms) |
| groß (doppelte Woche) | erreicht (2900 ms) | erreicht (7 ms) | nicht erreicht (2900 ms) |

## Lesart

- Ein Rechenschritt läuft am Stück: der längste Block ist die Zeit, in der die Seite nicht reagiert, und die Zeit bis „Abbrechen“ greift.
- Über 300 ms: der Schritt „Plan prüfen“ (gemeinsame Besetzung aller Schichten) ist der Engpass; nächster Hebel: diesen Schritt in einen Worker verlegen oder nur die geänderten Objekte neu rechnen (16.8, `neuberechnen.js`).
- „erneut lesen“: derselbe Zustand, derselbe Tag → derselbe Rechenlauf aus dem Cache (kein zweiter Rechenlauf, LOT 6).
