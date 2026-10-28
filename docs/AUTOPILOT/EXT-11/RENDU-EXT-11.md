# EXT-11 · MA-Bildschirme am Telefon (390 px) — 28.10.2026

Branch `ext/ma-mobil`, Basis `origin/integration/r34` (0440fc7d). Alles lokal: `npx vite`, Harnais
`?dev=ma&mid=…` (Demo-Daten im Speicher), Playwright/Chromium 390×844, `isMobile`, `hasTouch`.
Jede Anfrage nach `*.supabase.co`, `*.workers.dev`, `josan-cockpit.de` wird im Browser abgefangen
(2 pro Lauf, keine durchgelassen).

## Durchgespielt

| Tab | h-Scroll | Ziele < 44 px | CLS beim Wechsel |
|---|---|---|---|
| Heute | nein | 0 / 40 | 0 |
| Plan | nein | 0 / 72 | 0 |
| Stunden | nein | 0 / 17 | 0 |
| Chat | nein | 0 / 34 | 0 |
| Material | nein | 0 / 18 | 0 |
| Anträge | nein | 0 / 23 | 0 |
| Profil | nein | 0 / 60 | 0 |

`node scripts/ext11/ma-mobil-sonde.mjs <phase>` (vorher und nachher gleich). Das LN-Pad
(Sakra-Mappe → Leistungsnachweis → „In der App unterschreiben“ → „Hier unterschreiben“,
als Bertil Bornemann) ist 306×180 px groß, `touch-action:none`, ein Fingerstrich zeichnet
(5 804 Pixel Tinte), die Seite scrollt beim Strich nicht, „Löschen“ ist 44 px hoch.

## Befunde und Korrekturen

| # | Befund (vorher, gemessen) | nachher | Korrektur |
|---|---|---|---|
| ① | Antrags-Modale (Urlaub, Krank, Gespräch, Sonstiges): Label, Art-Wahl, Textfeld enden bei 394 px, die Modale bei 382 px; Text und „▾“ abgeschnitten | breitestes Kind 382 = Rand | `src/styles.js` l.5552: `.modal>textarea.inp`, `.modal>.jw.inp`, `.modal>.lbl` in die Regel `calc(100% - 24px)` |
| ② | Fehler-Toast bei 793–834 px: liegt auf der Tab-Leiste (ab 779); bei offener Modale auf „Senden“ | 723–764, über der Leiste; mit Modale oben, über dem Schleier | `src/styles.js` l.5557: `.app-bg:has(.maapp>.tabbar)>.toasts`, `.app-bg:has(.modal)>.toasts` |
| ③ | LN-Pad: „Unterschrift speichern“ (689 px) in der begrenzten Liste `.dka-liste` (Box endet 658 px, 1 163 px Inhalt in 473); der Knopf ist verdeckt, erreichbar nur durch Scrollen in der inneren Box, deren Pad den Finger schluckt | Liste 1 163/1 163, Knopf getroffen | `src/styles.js` l.20257: `.dka-liste:has(.dka-pad)` hebt die Grenze auf, solange ein Pad offen ist. Wortlaut 442 bleibt: ohne Pad behält die Liste ihre Grenze (Gegenprobe in der Bank) |
| ④ | Urlaub → „Senden“ ohne Eingabe: „⚠ Bitte Datum wählen.“ bei 676–717, die klebende Knopfreihe beginnt bei 708; die Meldung liegt halb unter „Abbrechen“ | 659–700, ganz sichtbar | neu `src/lib/fehlerInSicht.js` (Blatt-Modul, nur Geometrie); `AntragModal` (App.jsx l.99, l.21935, l.22078, zeilenneutral) ruft es auf, sobald `fehler` gesetzt wird |

Captures: `docs/AUTOPILOT/EXT-11/avant/` und `apres/` (`befund-1-2-urlaub-senden.png`,
`befund-2-profil-passwort.png`, `befund-3-ln-pad.png`); Messwerte aus
`node scripts/ext11/befunde-captures.mjs <phase>`.

Nicht korrigiert, nur festgehalten: die Tab-Beschriftungen und der Gruß stehen in 11 px
(das ist die iOS-Norm für Tab-Leisten); die Initialen in den Chat-Schicht-Avataren `.csk-ini` stehen in 8 px (Dekor im Kreis).

## Bank

`src/__tests__/ext11.ma-mobil-390.test.js`: 8 Tests in echtem Chromium mit der echten Feuille
(`css` aus `src/styles.js`). Ohne die Korrekturen: ①②③ 4 rot, ④ rot (Quelle). Mit ihnen: 8 grün.
Ohne Chromium im Container sagt die Bank das und wird übersprungen.

Ergebnisse unverändert, keine Geschäftslogik berührt. `src/legacy/App.jsx` 22 520 und `src/styles.js` 21 440 Zeilen, wie vorher.
