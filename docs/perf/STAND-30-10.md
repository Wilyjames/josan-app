# K4-GPT-PERF-STAND · Boot-Zeit je Rolle, „vorher“-Stand (30.10.2026, Basis r363 `ad11ace5f`)

> **Lokal gemessen, kein Prod-Wert.** Alle Zeiten und Bytes in diesem Dokument stammen aus der lokalen
> Bank (gebaute App, simuliertes Netz, PGlite-Double der Supabase, erfundene Welt). Es gab keine echte
> Leitung, kein echtes Telefon und keine Prod- oder Staging-Daten. Der echte Wert kommt aus der
> Prod-Messung des Deploy (siehe „Bitte an den Deploy“).

Auftrag: Koordinator #43 6517876057, Punkt 4, im Auftrag des Inhabers. Ziele des Inhabers:
**warm ≤ 3 s, kalt ≤ 5 s** bis zur ersten bedienbaren Ansicht. Dieses Dokument ist der offizielle
„vorher“-Stand für die drei Perf-Zweige **D2** (`perf/d2-dokumente-tables`), **WELLE**
(`perf/boot-ladewelle`) und **BUNDLE** (`perf/bundle-geteilt`). Am App-Code wurde nichts geändert.

## Kurzbefund (lokal gemessen, kein Prod-Wert)

- **Kalt Desktop:** 16 von 16 Rollen ≤ 5 s (Median 3,83–4,20 s).
- **Warm Desktop:** 16 von 16 Rollen ≤ 3 s (1,77–1,88 s; `mitarbeiter` 2,51 s).
- **Kalt 390 px:** 15 von 16 ≤ 5 s. **`mitarbeiter` 5,15 s ✗** (alle 5 Läufe 4,99–5,45 s). Die Dispo-Rollen
  liegen im Median bei 4,05–4,90 s, aber 11 von 15 haben **Einzelläufe über 5 s**: Es gibt keine Reserve.
- **Warm 390 px:** nur **3 von 16 ≤ 3 s** (`statistiker` 2,99, `projektmanager` 2,91, `qm` 2,95). Die übrigen
  Dispo-Rollen liegen bei 3,00–3,22 s, also auf der Kante, `mitarbeiter` bei 3,94 s. Übers Netz geht warm fast
  nichts (≈ 1 KB statisch + ≈ 75 KB Supabase): **warm 390 ist CPU-gebunden** (Script 0,93–1,33 s je Rolle
  bis bedienbar unter CPU ×4).
- **Alle vier Ziele zugleich:** 3 von 16 Rollen (`statistiker`, `projektmanager`, `qm`).

## Methode

- **Basis:** `ad11ace5f` (r363, `ext/train-r363`), Zweig `perf/stand-messung`. Kein App-Code geändert.
- **Bauten (eigene, im Scratchpad, nie committet):** `vite build` mit Schein-Adresse und
  `VITE_MA_SCHLANK=aus` wie Prod. Kalt: Staging-Ziel `https://bank.supabase.co`. Warm: Staging-Ziel
  `http://sb.bank.localhost:54391`. `geteilt` = 4 277 397 B roh / 1 165 218 B gz, wie im Prod-Build.
- **Kalt:** `scripts/k4/boot-messung.mjs` (Hülle um `scripts/r355/boot-zeit.mjs`). Je Zelle 1 Vorlauf
  (verworfen) + 3 gezählte Läufe, nur Block `vor`, Lastwächter ≤ 1 fremder Kern, Nachholen 1 Runde.
  Jeder Lauf: neuer Kontext, kein Cache, kein Service Worker, gzip, ab `page.goto` mit sofortigem Login.
- **Warm:** `scripts/r355/warm-zeit.mjs --modi sw`. Je Lauf ein Kontext: Erstbesuch mit Login bis
  bedienbar + 3 s Ruhe (SW installiert, Caches voll), dann **neue Seite** im selben Kontext = Warmstart
  (Sitzung gespeichert, kein Login, `/assets/*` immutable, Brotli, SW cache-first). Gemessen ab `page.goto`.
  Die Warm-Bank hat **keinen Lastwächter**.
- **Netzmodell beider Bänke:** RTT 150 ms je Antwort, eine gemeinsame Leitung 1,5 MB/s, 6 Verbindungen
  (HTTP/1.1). Supabase = PGlite-Double mit allen Migrationen und der erfundenen Welt der boot-bank.
- **Geräte:** Desktop 1280×800, CPU ×1. „390“ = 390×844, `isMobile`, CPU-Drosselung ×4 per CDP
  (Desktop-Prozessor mit Bremse, kein echtes Telefon).
- **Uhr „bedienbar“ = erste Interaktion:** kein `.boot`, keine Maske, Navigation da, kein „Lädt …“.
  Kalt steht daneben „Maske“ (E-Mail-Feld da) und „Klick“ (Anmelde-Klick angenommen).
- **Zusammenführung mit K4-AUDIT-32** (Hinweis des Leitstands; `audit/business-32` @ `2655e3ab5`,
  `32-boot-messung.md`, gleiche Basis, gleiche Bänke, gleiche Build-Werte): Je Zelle zählt der **Median aller
  gezählten Läufe** beider Messungen (n in der Tabelle).
  - Kalt: 3 eigene + 2 AUDIT-32 = 5. Für `lnb`/390 und `qm`/390 kamen 3 eigene Nachmessungen dazu (n = 8),
    weil der erste Block dort streute (6,66 s und 7,12 s, `lnb` unter Last).
  - Warm Desktop: 2 Läufe AUDIT-32 (nicht neu gemessen).
  - Warm 390: für die 10 Rollen aus dem lauten ersten Block von AUDIT-32 (`master` … `lohn`,
    `projektmanager`) 3 eigene Läufe + die 2 von AUDIT-32 = 5; für `material`, `lnb`, `unterkunft`,
    `fahrgemeinschaft`, `qm`, `mitarbeiter` die 2 Läufe aus dem zweiten AUDIT-32-Block.
  - Bei geradem n ist der Median das Mittel der beiden mittleren Werte.
- **Last:** Die Maschine ist geteilt (4 Kerne, bis zu 15 Agenten). Der erste Kalt-Desktop-Block lag ganz über
  1 fremdem Kern (1,1–1,5) und wurde vollständig nachgeholt (danach 0,1–0,4). Kalt 390: 0,1 fremde Kerne vor
  dem Block. Warm ohne Lastwächter: Die eigenen Warm-390-Läufe (10 Rollen) lagen 2,68–3,19 s, die
  AUDIT-32-Läufe derselben Rollen 3,10–3,59 s (Script 1,25–1,46 s statt ≈ 1,0 s). Diese Streuung von
  ≈ 0,3–0,5 s ist so groß wie der Abstand zur 3-s-Grenze.
- **Staging: nicht gemessen.** `boot-messung.mjs` hat **keinen Staging-Modus**. Es ist absichtlich
  „NUR LOCALHOST“: Exit 2, sobald ein Argument oder der Build eine Adresse außerhalb von localhost nennt oder
  ein Lauf eine Anfrage nach außen zählt. `warm-zeit.mjs` ebenso (Supabase-Double auf localhost). Ein
  Staging-Lauf hätte ein neues Werkzeug gebraucht, also übersprungen. Es wurden keine Zugangsdaten gelesen.
- **Rohdaten:** `docs/perf/STAND-30-10.json` (zusammengeführte Werte je Rolle × Gerät × kalt/warm).
  Die Rohläufe liegen im Scratchpad des Leitstands (`perf-stand/`, `audit/32/`).

## Ergebnis: 16 Rollen × 4 Maße (lokal gemessen, kein Prod-Wert)

Sekunden bis bedienbar, Median (min–max, n). ✓ = Ziel erfüllt (kalt ≤ 5 s, warm ≤ 3 s), ✗ = verfehlt.

| Rolle (drole) | 390 kalt | 390 warm | Desktop kalt | Desktop warm |
|---|---|---|---|---|
| `master` | 4,17 ✓ (4,05–4,35, n=5) | 3,15 ✗ (2,77–3,53, n=5) | 3,86 ✓ (3,75–3,94, n=5) | 1,80 ✓ (1,78–1,81, n=2) |
| `chefin` | 4,87 ✓ (4,14–5,23, n=5) | 3,04 ✗ (2,89–3,29, n=5) | 4,10 ✓ (3,98–4,26, n=5) | 1,88 ✓ (1,86–1,90, n=2) |
| `teamleiter` | 4,26 ✓ (4,05–4,42, n=5) | 3,18 ✗ (2,90–3,79, n=5) | 4,12 ✓ (3,99–4,18, n=5) | 1,88 ✓ (1,87–1,89, n=2) |
| `einsatzleiter` | 4,30 ✓ (4,20–5,20, n=5) | 3,12 ✗ (3,06–3,36, n=5) | 4,04 ✓ (3,90–4,62, n=5) | 1,83 ✓ (1,82–1,84, n=2) |
| `statistiker` | 4,15 ✓ (3,92–4,34, n=5) | 2,99 ✓ (2,89–3,24, n=5) | 4,20 ✓ (3,85–4,42, n=5) | 1,80 ✓ (1,74–1,87, n=2) |
| `kraftstoff` | 4,09 ✓ (3,98–5,02, n=5) | 3,19 ✗ (2,72–3,42, n=5) | 4,07 ✓ (3,90–4,25, n=5) | 1,88 ✓ (1,87–1,89, n=2) |
| `fuhrpark` | 4,31 ✓ (3,95–5,23, n=5) | 3,00 ✗ (2,86–3,20, n=5) | 4,03 ✓ (3,89–4,20, n=5) | 1,87 ✓ (1,84–1,91, n=2) |
| `verwaltung` | 4,06 ✓ (3,96–4,93, n=5) | 3,22 ✗ (2,85–3,27, n=5) | 3,94 ✓ (3,73–4,02, n=5) | 1,85 ✓ (1,81–1,89, n=2) |
| `lohn` | 4,21 ✓ (4,05–5,53, n=5) | 3,07 ✗ (2,92–3,33, n=5) | 4,01 ✓ (3,85–4,14, n=5) | 1,77 ✓ (1,74–1,79, n=2) |
| `material` | 4,19 ✓ (3,81–5,31, n=5) | 3,11 ✗ (2,74–3,47, n=2) | 3,84 ✓ (3,74–4,13, n=5) | 1,79 ✓ (1,77–1,82, n=2) |
| `lnb` | 4,90 ✓ (4,01–6,66, n=8) | 3,16 ✗ (3,04–3,27, n=2) | 4,06 ✓ (3,92–4,17, n=5) | 1,84 ✓ (1,76–1,92, n=2) |
| `projektmanager` | 4,26 ✓ (4,05–5,36, n=5) | 2,91 ✓ (2,67–3,52, n=5) | 4,15 ✓ (3,91–4,29, n=5) | 1,82 ✓ (1,77–1,88, n=2) |
| `unterkunft` | 4,47 ✓ (4,08–5,28, n=5) | 3,15 ✗ (2,88–3,41, n=2) | 4,04 ✓ (3,96–4,07, n=5) | 1,83 ✓ (1,82–1,84, n=2) |
| `fahrgemeinschaft` | 4,05 ✓ (3,87–5,85, n=5) | 3,15 ✗ (3,12–3,18, n=2) | 3,95 ✓ (3,79–4,28, n=5) | 1,83 ✓ (1,83–1,84, n=2) |
| `qm` | 4,52 ✓ (3,98–7,12, n=8) | 2,95 ✓ (2,93–2,98, n=2) | 4,03 ✓ (3,88–4,37, n=5) | 1,88 ✓ (1,84–1,92, n=2) |
| `mitarbeiter` | 5,15 ✗ (4,99–5,45, n=5) | 3,94 ✗ (3,86–4,03, n=2) | 3,83 ✓ (3,69–3,87, n=5) | 2,51 ✓ (2,50–2,52, n=2) |

**Zählung:** 390 kalt 15/16 · 390 warm 3/16 · Desktop kalt 16/16 · Desktop warm 16/16 · **alle vier: 3/16**.
`fuhrpark`/390 warm 3,001 s und `statistiker`/390 warm 2,986 s sind Grenzfälle, im Rauschen der Maschine.

### Anfragen, Wellen, Bytes (eigene Kalt-Messung, Median; lokal gemessen, kein Prod-Wert)

Maske/Klick in ms ab `page.goto`. Anfragen = Supabase-Anfragen bis bedienbar, Wellen = aufeinander wartende
Supabase-Gruppen ab dem Klick. JS = statisch übertragen bis bedienbar (KiB gz, 13 Dateien), Daten =
Supabase-Antworten bis bedienbar (KiB gz). LT = Summe der Long Tasks bis bedienbar (ms).

| Rolle | Maske / Klick D · 390 | Anfragen / Wellen D · 390 | JS KiB gz | Daten KiB gz | LT D · 390 |
|---|---|---|---|---|---|
| `master` | 1088 / 2353 · 1215 / 1793 | 20 / 4 · 20 / 6 | 1964 | 76 | 368 · 1179 |
| `chefin` | 1099 / 2526 · 1236 / 2692 | 20 / 4 · 20 / 5 | 1964 | 76 | 379 · 1366 |
| `teamleiter` | 1122 / 2470 · 1192 / 1732 | 23 / 6 · 21 / 6 | 1967 | 77 | 389 · 1305 |
| `einsatzleiter` | 1167 / 2727 · 1186 / 1635 | 23 / 5 · 21 / 5 | 1967 | 77 | 554 · 1389 |
| `statistiker` | 1159 / 2643 · 1179 / 1599 | 22 / 5 · 21 / 6 | 1967 | 76 | 366 · 1217 |
| `kraftstoff` | 1186 / 2570 · 1195 / 1650 | 22 / 5 · 21 / 5 | 1967 | 76 | 381 · 1202 |
| `fuhrpark` | 1080 / 2331 · 1234 / 2767 | 22 / 6 · 21 / 5 | 1967 | 76 | 389 · 1173 |
| `verwaltung` | 1081 / 2369 · 1208 / 1762 | 23 / 6 · 21 / 5 | 1967 | 77 | 311 · 1244 |
| `lohn` | 1143 / 2512 · 1256 / 1819 | 22 / 5 · 21 / 5 | 1967 | 76 | 283 · 1447 |
| `material` | 1113 / 2252 · 1279 / 1824 | 23 / 5 · 21 / 6 | 1967 | 77 | 304 · 1321 |
| `lnb` | 1140 / 2559 · 1240 / 3031 | 22 / 5 · 21 / 5 | 1967 | 76 | 428 · 1274 |
| `projektmanager` | 1142 / 2450 · 1252 / 1833 | 23 / 6 · 21 / 6 | 1967 | 77 | 330 · 1334 |
| `unterkunft` | 1079 / 2452 · 1191 / 2863 | 23 / 6 · 21 / 5 | 1967 | 77 | 216 · 1297 |
| `fahrgemeinschaft` | 1114 / 2382 · 1144 / 1600 | 22 / 5 · 21 / 6 | 1967 | 76 | 228 · 1125 |
| `qm` | 1087 / 2463 · 1668 / 3132 | 22 / 6 · 21 / 5 | 1967 | 76 | 185 · 1956 |
| `mitarbeiter` | 1065 / 1439 · 1179 / 1433 | 37 / 7 · 37 / 8 | 2044 | 54 | 125 · 1010 |

**Warm** (AUDIT-32 Desktop + eigene 390, Median): Dispo 19–23 Supabase-Anfragen, ≈ 75 KiB Daten;
übers Netz ≈ 1 KiB statisch (7 Revalidierungen per 304, 13–14 Dateien aus dem SW). `mitarbeiter` 36 Anfragen,
≈ 53 KiB, 9–10 Wellen. Script-Zeit bis bedienbar (Median je Rolle): Desktop 0,22–0,34 s, 390 px 0,93–1,33 s.

**Vor bedienbar wird nicht geschrieben:** In den protokollierten Abläufen (je Rolle und Gerät der erste
Lauf, also der Vorlauf; 16 × 2 Abläufe) gab es bis bedienbar nur `POST token` (Login), GETs und lesende RPCs
(`*_lesen`). `state:dokumente` und die Menü-Köpfe werden in keiner Rolle vor bedienbar gelesen (`kopf_roh` leer, außer `mitarbeiter`: `dokumente_wahlkoepfe_lesen` 3 KiB, `dokumente_ketten_lesen`
13 KiB).

### Vergleich

- **AUDIT-32 (gleiche Basis):** Die eigenen Kalt-Mediane weichen am Desktop je Zelle um ≤ 0,46 s ab
  (`einsatzleiter`, `statistiker`; sonst ≤ 0,21 s), auf 390 px bei den streuenden Rollen um 1,0–1,6 s (`qm`, `lnb`,
  `fuhrpark`, `unterkunft`). Darum gilt in der Tabelle der Median aller Läufe. Gleiche Aussage: `mitarbeiter`/390 kalt > 5 s,
  Dispo-Rollen warm 390 an oder über 3 s.
- **`docs/PERF-BOOT-MESSUNG.md` (29.10., Basis `a87aea4a3`):** Desktop kalt damals 3,64–4,24 s, jetzt
  3,83–4,20 s. `mitarbeiter`/390 kalt damals 5,10 s, jetzt 5,15 s. Seit dem 29.10. kein Gewinn auf dem Bootweg.

## Die 5 größten Hebel

| # | Hebel | Beleg | Wirkung (Schätzung aus den Audits, nicht gemessen) | Zweig |
|---|---|---|---|---|
| 1 | **`rechte.js` zieht den ganzen `geteilt`-Chunk (1 138 KiB gz) in den Startweg** | `src/supabase.js:608` `import("./lib/rechte.js")`, Gruppe `geteilt` in `vite.config.js:70` (audit-34 Nr. 1). `geteilt` lädt vor der Maske; die Rechte-Lesung wartet auf sein Ende (≈ 0,8 s Lücke bei MA/390). Kalt ≈ 56 % der 1 964 KiB JS. | Rechte-Lesung ≈ 1 s früher, parallel zum Profil. | **BUNDLE** (Gruppe `start` mit `rechte.js`) |
| 2 | **`geteilt` mischt Boot- und Spät-Code (`geteilt-spaet`)** | 116 Module (≈ 200 KB gz) erreicht `App`/`index` statisch nicht, sie laden trotzdem (audit-34 Nr. 3); dazu `vendor-start` und `styles.js` eigen, damit ein Deploy nicht ≈ 1,8 MB gz neu lädt (audit-34 Nr. 4). | −200 KB gz für alle 16 Rollen, weniger Parse/Eval unter CPU ×4; warm nach Deploy −140–280 KB. | **BUNDLE** (`geteilt-spaet`, `vendor-start`, `stil`) |
| 3 | **Statische Hülle von `App.jsx`** | 242 `import`-Zeilen, 357 statische Modul-Importe; `App` 393 KiB gz + 352 von 468 `geteilt`-Modulen ≈ 1,4 MB gz für jede Rolle (audit-34 Nr. 2). Hauptteil der CPU-Zeit **warm 390** (Script 0,93–1,33 s), also der Hebel für warm ≤ 3 s. | 15 Schirme faul ≈ −118 KB gz, LN-Postfachlage ≈ −50 KB, Demo ≈ −8 KB. | **kein Zweig** (Umbau in `App.jsx`, zeilenneutral nötig); BUNDLE nimmt nur den Chunk-Schnitt |
| 4 | **MA-Ladewelle und Doppel-Lesungen** | `mitarbeiter`: 37 Anfragen in 7–8 Wellen kalt, 9–10 warm; leerer GET → `app_state_eigen_lesen` (`src/supabase.js:210-214`, `:288`), `profiles` ×2 und `read_from` ×2 (`AuthGate.jsx:590-591`, `planung.js:131`, `backendFlag.js:62`) (audit-34 Nr. 5/6, audit-32 Nr. 1/2/6). Einzige Rolle mit kalt 390 > 5 s. | MA 8 → 6 Wellen, ≈ −6 Anfragen, kalt 390 ≈ 4,4–4,6 s, warm 390 ≈ 3,1 s; alle Rollen −2 Anfragen. | **WELLE** (`perf/boot-ladewelle`: Profil, Config, Köpfe, Ablauf) |
| 5 | **Egress nach dem Boot: `state:dokumente` ganz und Köpfe ganz** | Jedes Echo einer Schreibung lädt in jedem sichtbaren Büro-Tab die ganze Zeile (Prod ≈ 4,4 MB) und alle Köpfe (≈ 1,4 MB) (audit-33 Nr. 1/2/5). **Kein Boot-Hebel** in dieser Messung (vor bedienbar nicht gelesen), aber der größte Egress-Posten und Last nach dem Boot. | 70–80 % des Egress; Boot-Zeit unverändert. | **D2** (`read_from["kvs:dokumente"]=tables`); Köpfe-Delta (audit-33 Nr. 2): **kein Zweig** |

**Hinweis für die drei Zweige:** Für den „nachher“-Wert dieselben Befehle mit denselben Build-Werten nehmen
(Abschnitt „Nachmessen“). `perf/boot-ladewelle` baut den Warm-Build in `messen.sh` **ohne**
`VITE_MA_SCHLANK=aus`. Auf dem Bank-Host (Staging) ist der schlanke MA-Einstieg dann **an**, und
`mitarbeiter` warm ist nicht mit dieser Basis vergleichbar.

## Nachmessen (Befehle der Basis)

```bash
# Bauten (unter dem Lock), aus dem Zweig-Baum
flock <lock> env VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank \
  VITE_MA_SCHLANK=aus npx vite build --outDir <dist-kalt> --emptyOutDir
flock <lock> env VITE_SUPABASE_URL_STAGING=http://sb.bank.localhost:54391 VITE_SUPABASE_KEY_STAGING=sb_publishable_bank \
  VITE_MA_SCHLANK=aus npx vite build --outDir <dist-warm> --emptyOutDir
# kalt, je Gerät ein Lock (≈ 6 min)
flock <lock> node scripts/k4/boot-messung.mjs --laeufe 3 --bloecke vor --geraete 390 \
  --dist <dist-kalt> --aus <aus>/kalt-390 --last-warten 600 --nachholen 1
# warm, je 5–8 Rollen ein Lock (≈ 5–9 min)
flock <lock> node scripts/r355/warm-zeit.mjs --rollen master,chefin,teamleiter,einsatzleiter,statistiker \
  --geraete 390 --modi sw --laeufe 3 --dist <dist-warm> --json <aus>/warm-390-a.json
```

## Bitte an den Deploy: Prod-Messung nur lesend

**Ziel:** die echte Boot-Zeit auf Prod neben diese lokale Basis legen (echtes Netz, Brotli, HTTP/2,
echte Datenmengen). Die Bänke können das nicht: Sie sind absichtlich nur localhost.

**Wann:** einmal auf r363 (`ad11ace5f`), vor dem ersten Perf-Zug, und dann nach jedem Perf-Zug gleich.

**Rollen:** alle, für die es ein Prod-**Testkonto** gibt. Mindestens `mitarbeiter`, `master`, `chefin`,
`lnb`, `qm` (MA = einzige rote Kalt-Zelle; die übrigen haben Menü-Köpfe und streuen am stärksten).
Keine echten Personenkonten.

**Werkzeug und Schritte (Chrome Desktop, DevTools; kein Skript, keine Rechte über die App hinaus):**

1. **Kalt, 390:** neues Gastfenster. DevTools → Network: „Disable cache“ an, Drosselung „Fast 4G“. Device
   Toolbar 390×844. Performance → CPU „4× slowdown“, „Screenshots“ an. Aufnahme mit „Record and reload“.
   Anmelden mit dem Testkonto. Aufnahme stoppen, sobald das Menü steht und kein „Lädt …“ mehr zu sehen ist.
2. **Kalt, Desktop:** wie 1, aber 1280×800, ohne Drosselung (Netz und CPU).
3. **Warm (390 und Desktop):** im selben Fenster, nach 1 bzw. 2: „Disable cache“ **aus**, 5 s warten, dann
   „Record and reload“ (Sitzung bleibt, Service Worker aktiv). Stoppen wie oben.
4. Je Rolle × Gerät × kalt/warm **3 Durchgänge**; den Median melden.
5. Nach jeder Aufnahme in der Konsole (nur lesen):
   ```js
   (() => { const r = performance.getEntriesByType("resource"), sb = r.filter((e) => /supabase\.co/.test(e.name)),
     kb = (l) => Math.round(l.reduce((a, e) => a + e.transferSize, 0) / 1024);
     return { js_kb: kb(r.filter((e) => /\.m?js(\?|$)/.test(e.name))), sb_n: sb.length, sb_kb: kb(sb),
       aus_cache: r.filter((e) => e.transferSize === 0).length }; })()
   ```

**Was nicht passieren darf:**
- Nichts anklicken außer Anmelden; keine Ansicht öffnen, nichts speichern, keine Fiche, keinen Antrag, kein
  Tutorial bestätigen, keine Push-Erlaubnis erteilen (Dialog schließen), nicht „Abmelden auf allen Geräten“.
- Keine Schalter, kein `read_from`, kein SQL, keine Management-API mit Schreibrecht.
- Im Network-Panel nach **schreibenden Anfragen** filtern (`method:POST`, `method:PATCH`, `method:DELETE`).
  Erlaubt sind nur `token` (Login) und `rpc/*_lesen`. Erscheint etwas anderes: Messung abbrechen, Tab
  schließen, die Anfrage (Pfad und Methode, **ohne** Körper und ohne Header) melden.
- Login legt eine Auth-Sitzung an. Das ist der einzige Schreibvorgang, und er liegt in Supabase Auth. Lehnt der
  Inhaber auch das ab, nur die Warm-Messung mit einem schon angemeldeten Testgerät machen.
- Keine Tokens, Passwörter, Projekt-Refs (`<Prod-Ref>`), E-Mails oder Namen in Meldung, Screenshot oder Trace.
  Traces nicht anhängen.

**Meldung (auf #43, an den Leitstand K4):** je Zeile Rolle | Gerät | kalt/warm | Median bedienbar (s) |
min–max | `sb_n` | `sb_kb` | `js_kb` | `aus_cache` | „Schreibende Anfragen: keine“ (oder die Liste). Dazu
Datum, Uhrzeit (UTC), Zug/Commit und das Netz (Leitung, Ort).

## Nicht geprüft / unsicher

- **Kein Prod- und kein Staging-Wert** (siehe oben). Kein echtes Telefon, kein DNS/TLS, HTTP/1.1 statt HTTP/2/3.
- **Kalt mit gzip**, nicht Brotli (wie die Referenz vom 29.10.). Prod liefert Brotli; kalt wäre dort eher
  etwas schneller.
- **Warm-Bank ohne Lastwächter**; Streuung ≈ 0,3–0,5 s zwischen Blöcken. Warm 390 liegt genau in diesem Band.
- **Warm Desktop** nicht selbst gemessen (Werte AUDIT-32, 2 Läufe).
- **Erste Interaktion** = bedienbar. Die Antwortzeit des ersten Klicks in der App ist nicht gemessen.
- **Welt der Bank** ist erfunden (8,3 MB, 25 Wochen). `state:dokumente` und Köpfe sind in Prod anders groß.
- **Nachladen nach bedienbar** (Egress, Köpfe, `state:dokumente`) ist nicht gemessen.
