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

## Nachtrag 28.10.2026 — Koordinator-Antworten und Tablet (768 px)

**wortlaut-442.** Die Bank war auf `ext/ma-mobil` rot, und zwar durch mich. Die Angabe
„auf der Basis identisch rot“ in RENDU df9a5630 war falsch: Auf `0440fc7d` ist sie grün.
Ursache: Mein Kommentar *hinter* `.dka-liste:has(.dka-pad){…}` klebte für den Regex-Leser
der Bank am Selektor der Folgeregel `.table-scroll.mv-journal-wrap`. Alle EXT-11-Kommentare
stehen jetzt *im* Deklarationsblock. Vermerk im Kommentar: „Ausnahme genehmigt,
Koordinator 28.10.2026“.

**Tablet 768×1024** (gleiche Sonden, `EXT11_FENSTER=768x1024`). Ohne Rolle, CLS 0.
Abgrenzung zu `fix/r34-tablet` (Touch-Ziele in `.maapp` und Satz-Matrix): Deren
`TABLET_CSS` habe ich zur Messung eingespielt (`EXT11_CSS`), aber nicht übernommen.

| # | 768 px vorher | nachher (auch mit `TABLET_CSS`) | Korrektur (`src/styles.js`, zeilenneutral) |
|---|---|---|---|
| T① | Art-Wahl 776 px, Modale 754 | 754 | l.1308: `.modal>.jw.inp` in `calc(100% - 44px)` |
| T② | Toast 966–1006, Tab-Leiste ab 979 | 904–944 | l.171: `.app-bg:has(.maapp>.tabbar)>.toasts` über der Leiste |
| T③ | „Unterschrift speichern“ bei 779 in einer 400-px-Box (962/400) | 962/962, Knopf getroffen | l.20229: dieselbe genehmigte Ausnahme im Block ≥ 621 px |
| T⑤ | Tab-Namen gekürzt: „Stunden“ 50/39 px, „Material“, „Anträge“ (Leiste 520 px, `padding:0 var(--sp-4)`) | ganz | l.19591: `padding:0 var(--sp-1)` |
| ④ | Meldung frei (699–737, Knopfreihe ab 755) | — | — |

**Offen (FRAGE, nicht angefasst):**
- Bei 768 px stehen viele Texte in 9–10 px (Heute 56, Profil 77 Elemente unter 12 px),
  weil die Telefon-Typografie dort nicht mehr greift. `fix/r34-tablet` schreibt „Nach 3.2:
  KEINE Schrift- und keine globale Größenänderung“.
- Mit `TABLET_CSS` bleiben die drei Social-Links im Profil (`a.soc`, 39 px) unter 44 px;
  `a` ohne `.linkbtn`/`.btn-wa` fällt durch die Ziel-Liste von `src/styles/tablet.js`.

Captures: `tablet-avant/`, `tablet-apres/`. Bank: dieselbe Datei, jetzt 390 und 768 px
(15 Tests; ohne die Tablet-Korrekturen 4 rot).

## Nachtrag 2 · 28.10.2026 — die beiden FRAGEN, beantwortet (Koordinator 05:25Z)

Basis: `origin/integration/r34` (2168e92e2) und `origin/fix/r34-tablet` (919bf35e9, schon im
3.5-Zug) in `ext/ma-mobil` gemergt, damit `src/styles/tablet.js` hier liegt.

**FRAGE 1 — Schrift, 621 bis 1024 px, nur Mitarbeiter.** `src/styles.js` l.21108 (zeilenneutral,
hinter dem Ende des 495-Blocks): eine Media-Query `(min-width:621px) and (max-width:1024px)`
unter `.maapp`. Sie definiert die Telefon-Tokens neu (`--fs-3xs` 11 … `--fs-md` 14, Werte aus dem
Block unter 640 px) und, weil `--t-*` schon auf `:root` aufgelöst vererbt werden, auch die
`--t-*`-Rollen. Dazu kommen die zwei Rollen-Regeln des 495-Blocks (Labels und `small` →
`--t-klein`, Chips → `--t-mikro`). Keine neue Größe; die Dispo bleibt unberührt
(Gegenprobe in der Bank).

| Elemente < 12 px | Heute | Plan | Stunden | Chat | Material | Anträge | Profil |
|---|---|---|---|---|---|---|---|
| 768 vorher | 56 | 64 | 15 | 53 | 27 | 20 | 77 |
| 768 nachher | 3 | 3 | 5 | 7 | 6 | 2 | 2 |
| 1024 vorher | 56 | 63 | 15 | 53 | 27 | 20 | 77 |
| 1024 nachher | 3 | 2 | 5 | 7 | 6 | 2 | 2 |

Was übrig bleibt, gilt auch am Telefon: `--fs-xxs` 11,5 px (`.ma-sub`, Kopf von Stunden),
die Glocken-Pastille 11 px, `.csk-ini` 8 px. Keine horizontale Rolle, CLS 0 bei 768 und
1024 (ein einzelner Lauf zeigte 0,0219 auf Plan, die Wiederholung 0).

**FRAGE 2 — `a.soc`.** `src/styles/tablet.js`: `a.soc` steht in `ZIELE`. Profil bei 768 px:
Ziele < 44 px 3 → 0.

**Bänke:** `ext11.ma-mobil-390.test.js`, neu ⑥ (390 und 768 px, Dispo-Gegenprobe) und ⑦
(`a.soc` ≥ 44 px, echt gemessen); `r35-tablet-touch-und-satzmatrix.test.js`, neu ④b.
Ohne die Korrekturen sind 4 rot, mit ihnen 26/26 grün.
Vorbestehend und nicht angefasst: ESLint `'__dirname' is not defined` in
`r35-tablet-touch-und-satzmatrix.test.js` l.90 (Test ⑥ von `fix/r34-tablet`).
