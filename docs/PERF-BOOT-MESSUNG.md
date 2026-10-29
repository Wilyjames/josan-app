# K4-PERF-BOOT · Messung (29.10.2026, Basis c7e0a2b6c)

Lokal, `node scripts/r355/boot-zeit.mjs --rollen master,lohn,mitarbeiter --geraete desktop --laeufe 1 --vorlauf nein`
(gebaute App, PGlite-Welt der boot-bank, app_state 132 Schlüssel / 8,3 MB, RTT 150 ms, 1,5 MB/s, 6 Verb., kalt). EXIT=1.

| Rolle | Maske | Klick | Login→bedienbar | Boot | JS KB gz (n) | SB Req / KB | Wellen | LT Σ / max |
|---|---|---|---|---|---|---|---|---|
| master | 1086 | 3328 | 1729 | **5057** | 2043 (13) | 20 / 76 | 5 | 544 / 113 |
| lohn | 1112 | 2058 | 1614 | 3672 | 2046 (14) | 22 / 75 | 6 | 225 / 73 |
| mitarbeiter | 1100 | 1329 | 2238 | 3567 | 2123 (18) | 29 / 40 | 6 | 112 / 58 |

Chunks (vite build): Einstieg `index` 745 KB roh / 247 KB gz (synchron in index.html);
`App` (legacy/App.jsx, `faul(import)` in main.jsx) 1337 KB roh / 400 KB gz; `original` 442 / 183 KB gz;
groß, aber nur bei Bedarf: exceljs 930, excel 503, pdf 428, jspdf 392 KB roh.

Befund: master wartet 2,2 s zwischen Maske und Klick (Hauptthread durch Laden/Auswerten der Chunks belegt),
≈ 2 MB gz statisches JS vor dem ersten Bild (≈ 1,4 s Leitung bei 1,5 MB/s), Supabase 5–6 Wellen (≈ 0,75–0,9 s RTT).
