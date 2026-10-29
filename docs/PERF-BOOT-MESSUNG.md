# K4-PERF-BOOT · Messung (29.10.2026, Basis c7e0a2b6c)

**Nicht belastbar:** je Rolle 1 Lauf, `--vorlauf nein`, nur desktop. Median aus 3 Läufen mit Vorlauf und Gerät 390/CPU ×4: OFFEN.

Bank: `scripts/r355/boot-zeit.mjs` (gebaute App, PGlite-Welt der boot-bank, app_state 132 Schlüssel / 8,3 MB,
RTT 150 ms, 1,5 MB/s, 6 Verb., kalt). Rohdaten: `PERF-BOOT-MESSUNG.json` (`laeufe[0]` = Lauf A, `laeufe[1]` = Lauf B).

## Lauf A · `--rollen master,lohn,mitarbeiter --geraete desktop --laeufe 1 --vorlauf nein` → EXIT=1

| Rolle | Maske | Klick | Login→bedienbar | Boot | JS KB gz (n) | SB Req / KB | Wellen | LT Σ / max |
|---|---|---|---|---|---|---|---|---|
| master | 1086 | 3328 | 1729 | 5057 ⚠ Erst-Lauf | 2043 (13) | 20 / 76 | 5 | 544 / 113 |
| lohn | 1112 | 2058 | 1614 | 3672 | 2046 (14) | 22 / 75 | 6 | 225 / 73 |
| mitarbeiter | 1100 | 1329 | 2238 | 3567 | 2123 (18) | 29 / 40 | 6 | 112 / 58 |

master lief als **erste Rolle im kalten Bank-Prozess** (kein Vorlauf). Der ROT-Wert 5057 ist ein Erst-Lauf-Effekt
und kein Befund der App.

## Lauf B (Gegenlauf) · `--rollen mitarbeiter,master --geraete desktop --laeufe 1 --vorlauf nein` → EXIT=0

| Rolle | Maske | Klick | Login→bedienbar | Boot | JS KB gz (n) | SB Req / KB | Wellen | LT Σ |
|---|---|---|---|---|---|---|---|---|
| mitarbeiter | 1120 | 1391 | 2235 | 3626 | 2115 (17) | 29 / 40 | 7 | 63 |
| master | 1015 | 2695 | 1494 | **4189** | 2043 (13) | 20 / 76 | 5 | 186 |

Lokal liegen alle gemessenen Rollen unter 5000 ms. Die 7–9 s aus dem Staging-Sweep zeigt diese Bank nicht.

## Chunks (vite build)

Einstieg `index` 745 KB roh / 247 KB gz (synchron in index.html); `App` (legacy/App.jsx, `faul(import)` in main.jsx)
1337 KB roh / 400 KB gz; `original` 442 / 183 KB gz. exceljs 930, excel 503, pdf 428, jspdf 392 KB roh werden nur bei Bedarf geladen.

## Hebel

1. ~~Hauptthread zwischen Maske und Klick (master)~~ — **GESTRICHEN.** Der Befund „master wartet 2,2 s“ aus Lauf A
   ist ein Erst-Lauf-Effekt. Beobachtung ohne Hebel: auch in Lauf B wartet master 1,7 s zwischen Maske und Klick
   (MA 0,27 s). Bei 1 Lauf ist das nicht belastbar. Erst mit 3 Läufen und Vorlauf prüfen.
2. **≈ 2 MB gz statisches JS vor dem ersten Bild** (≈ 1,4 s Leitung bei 1,5 MB/s) — OFFEN.
3. **5–7 Supabase-Wellen vor „bedienbar“** (je RTT 150 ms) — OFFEN, Ladepfade mit den Egress-Zweigen abstimmen.
