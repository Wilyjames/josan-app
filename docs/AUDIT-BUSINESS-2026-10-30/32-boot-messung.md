# 32 · Boot-Messung aller 16 Rollen, kalt und warm

- **Bereich:** Startzeit bis zur ersten bedienbaren Ansicht, je Rolle, 390 px und Desktop, kalt und warm.
- **Rollen:** alle 16 (`KONTEN` der boot-bank, Rolle → drole wie in `src/lib/rechteSpeicher.js`).
- **Basis:** `ad11ace5f` (`ext/train-r363`), **nur lesend**.
- **Methode:** Kalt mit `scripts/k4/boot-messung.mjs` (Hülle um `scripts/r355/boot-zeit.mjs`, 1 Vorlauf verworfen + 2 gezählte Läufe je Zelle, Lastwächter ≤ 1 fremder Kern). Warm mit `scripts/r355/warm-zeit.mjs` (Modus `sw`: Erstbesuch mit Login, dann neue Seite im selben Kontext, Sitzung + HTTP-Cache + Service Worker, 2 Läufe je Zelle). Netzmodell beider Bänke: RTT 150 ms, 1,5 MB/s gemeinsame Leitung, 6 Verbindungen; 390 px = 390×844, CPU ×4.
- **Alle Zahlen: lokal gemessen, kein Prod-Wert.** Supabase ist das PGlite-Double der boot-bank (erfundene Welt), kein echtes Netz, kein echtes Telefon.

## Verdikt

**Mit Einschränkungen.** Alle 16 Rollen werden kalt auf dem Desktop in ≈ 4 s und warm auf dem Desktop in ≤ 2,5 s bedienbar. Auf 390 px reißt aber `mitarbeiter` kalt die 5-s-Grenze (5,1–5,4 s), und warm verfehlen 15 von 16 Rollen die 3-s-Grenze (Dispo-Median 3,1–3,6 s, nur `qm` 2,95 s darunter; `mitarbeiter` 3,9 s). Ursache ist auf 390 px vor allem CPU (Parse/Eval des `geteilt`-Chunks), beim MA zusätzlich die Wellen-Kette nach dem Menü.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/supabase.js:233`, `:241`, `:288` | MA/390 kalt 5262 ms (5075–5448), beide Läufe > 5 s: nach dem Menü (4,27 s) laufen noch 3 Wellen bis 4,94 s, davon eine nur, weil `state:material`/`fuhrpark`/`verwaltung` erst per leerem GET (RLS) und danach per `app_state_eigen_lesen` gelesen werden. | Für die Rolle `mitarbeiter` die Eigen-Schlüssel direkt über `app_state_eigen_viele_lesen` lesen (ohne leeren GET); `dokumente_ketten_lesen` und die Anschlag-Lesungen in die erste KV-Welle ziehen. | M, 6–10 h |
| 2 | hoch | wie 1 (`src/supabase.js:241`, `:288`) | MA warm: Desktop 2513 ms, 390 px 3944 ms (3861–4027) bei 36 Supabase-Anfragen in 9–10 Wellen; der Block nach dem Menü kostet warm ≈ 0,8 s (3,11 → 3,93 s). | Gleicher Umbau wie Nr. 1; erwartet warm 390 ≈ 3,1 s (nicht gemessen). | in 1 enthalten |
| 3 | hoch | `vite.config.js:70` | Warm 390 px: 14 von 15 Dispo-Rollen über 3 s (Median 3,1–3,6 s), obwohl nur ≈ 76 KB übers Netz gehen; Script-Zeit 0,85–1,46 s und Long Tasks 0,8–1,8 s bis bedienbar, Lücke ≈ 0,7 s zwischen `profiles` und der ersten KV-Welle. | `geteilt` (4277 KB roh) schneiden: CSS-Vorlage `src/styles.js` und Fachmodule, die die erste Ansicht nicht braucht, aus dem Startweg; vorher CPU-Trace unter ×4. | L, 16–24 h |
| 4 | mittel | `vite.config.js:70` | Kalt lädt jede Rolle `geteilt` mit 1142 KB gz (≈ 56 % von 2040 KB statisch); am Desktop steht die Maske nach ≈ 1,15 s, der Anmelde-Klick wird aber erst nach 2,3–2,6 s angenommen (Hauptthread mit `geteilt`/`App` belegt). | Mit Nr. 3; die Maske braucht `geteilt` nicht. | in 3 enthalten |
| 5 | mittel | – (Messung) | Kalt 390 px: Mediane der Dispo-Rollen 3,9–4,9 s, aber 5 Rollen mit Einzelläufen über 5 s (`chefin` 5229, `lohn` 5534, `lnb` 5282, `fahrgemeinschaft` 5846, `qm` 5341 ms) – keine Reserve. | Mit Nr. 3/4; nach dem Umbau mit 3+ Läufen und `--kodierung br` nachmessen. | S, 1–2 h (Messung) |
| 6 | klein | `src/data/repositories/planung.js:131`, `src/data/backendFlag.js:62` | `read_from` wird bei jedem Boot zweimal gelesen (einzeln für Planung, im Bündel mit `kv_spiegel`/`kollision_spur`). | Planung liest den Wert aus dem Bündel von `backendFlag`. | S, 1–2 h |
| 7 | klein | `src/legacy/App.jsx:1762`, `src/modules/demo/global.js:52` | Jeder Prod-Boot jeder Rolle liest `app:demoglobal` (Demo-Schalter) in der ersten KV-Welle. | In das vorhandene KV-Bündel aufnehmen oder in Prod überspringen. | S, 1 h |
| 8 | klein | `public/_headers` | Beim Warmstart werden `logo.png` (zweimal), `favicon.png`, `sw.js` und `index.html` per 304 revalidiert; nur `/assets/*` und `/fonts/*` sind immutable. | Unkritisch (parallel); Logo einmal laden, ggf. gehasht unter `/assets`. | S, 1 h |

Zählung: blockierend 0 · hoch 3 · mittel 2 · klein 3.

## Fehlende Bildschirme

Im Messbereich keine. Alle 16 Rollen wurden in jedem Lauf bedienbar (Navigation da, kein „Lädt …“), auf beiden Geräten, kalt und warm. Kein Lauf zählte eine Anfrage nach außen, keine Supabase-Antwort ≥ 400.

## Messungen (lokal gemessen, kein Prod-Wert)

**Bauten:** Der gebaute `dist/` in `audit-basis` zielt auf das echte Staging und ist für die Bank nicht nutzbar (die Hülle bricht dann mit Exit 2 ab). Deshalb wurden aus `audit-basis` (nur lesend) zwei Bank-Bauten in den Scratchpad gebaut: kalt mit Schein-Adresse `bank.supabase.co`, warm mit `sb.bank.localhost:54391`, beide `VITE_MA_SCHLANK=aus` wie Prod. `geteilt` hat dieselbe Größe wie im Prod-Build (4 277 397 B roh).

**Spalten:** Werte in ms ab `page.goto` bis bedienbar, Median (min–max) aus 2 gezählten Läufen (Median = Mittel der beiden). **Fett ⚠** = Median über dem Ziel (kalt 5000, warm 3000 ms); fettes max = Einzellauf über dem Ziel. „Maske/Klick“ = E-Mail-Feld sichtbar / Anmelde-Klick angenommen (erste Interaktion kalt). Warm gibt es keine Maske: dort ist die erste Interaktion = bedienbar. Anfragen = Supabase + statisch übers Netz; Wellen = aufeinander wartende Supabase-Gruppen. KB = übertragen (gz kalt, warm Brotli/Cache), Desktop.

| Rolle | kalt Desktop | kalt 390 | warm Desktop | warm 390 | Maske / Klick kalt D · 390 | Req SB+stat. / Wellen kalt D · 390 | Req SB+Netz / Wellen warm D · 390 | KB kalt / warm |
|---|---|---|---|---|---|---|---|---|
| administrator (`master`) | 3842 (3746–3938) | 4259 (4172–4346) | 1797 (1785–1808) | **3457** ⚠ (3382–3532) | 1152/2274 · 1203/1740 | 20+13 / 5 · 20+13 / 6 | 19+7 / 5 · 19+7 / 4 | 2040 / 76 |
| geschaeftsfuehrung (`chefin`) | 4138 (4011–4264) | 4809 (4388–**5229**) | 1876 (1856–1896) | **3267** ⚠ (3240–3293) | 1185/2625 · 1448/2278 | 20+13 / 5 · 20+13 / 6 | 22+7 / 6 · 21+7 / 4 | 2040 / 77 |
| `teamleiter` | 4152 (4123–4180) | 4317 (4257–4377) | 1878 (1866–1890) | **3595** ⚠ (3404–3785) | 1148/2547 · 1230/1720 | 22+14 / 5 · 21+13 / 6 | 23+7 / 6 · 20+7 / 4 | 2042 / 77 |
| `einsatzleiter` | 3969 (3901–4036) | 4612 (4243–4980) | 1830 (1818–1841) | **3310** ⚠ (3263–3357) | 1159/2412 · 1222/2360 | 23+14 / 6 · 21+13 / 5 | 23+7 / 6 · 20+7 / 4 | 2044 / 77 |
| `statistiker` | 4025 (3851–4198) | 4131 (3920–4341) | 1801 (1735–1866) | **3194** ⚠ (3146–3241) | 1135/2455 · 1172/1658 | 22+14 / 5 · 21+13 / 6 | 21+7 / 6 · 21+7 / 4 | 2043 / 76 |
| `kraftstoff` | 4125 (3995–4255) | 4135 (4095–4175) | 1881 (1873–1888) | **3288** ⚠ (3153–3423) | 1149/2591 · 1190/1674 | 22+14 / 6 · 21+13 / 6 | 22+7 / 6 · 20+7 / 5 | 2043 / 76 |
| `fuhrpark` | 4118 (4032–4203) | 4129 (3949–4308) | 1873 (1836–1909) | **3100** ⚠ (3001–3199) | 1129/2525 · 1180/1700 | 22+14 / 6 · 21+13 / 6 | 22+7 / 6 · 20+7 / 4 | 2043 / 76 |
| `verwaltung` | 3880 (3735–4024) | 4031 (3957–4104) | 1852 (1815–1888) | **3245** ⚠ (3223–3266) | 1119/2317 · 1188/1738 | 22+14 / 5 · 21+13 / 6 | 21+7 / 6 · 20+7 / 4 | 2042 / 77 |
| `lohn` | 3995 (3850–4139) | 4838 (4142–**5534**) | 1766 (1743–1788) | **3235** ⚠ (3140–3329) | 1137/2410 · 1164/2210 | 22+14 / 5 · 21+13 / 5 | 20+7 / 5 · 20+7 / 4 | 2043 / 76 |
| materialwirtschaft (`material`) | 3986 (3839–4132) | 3894 (3811–3976) | 1794 (1766–1822) | **3107** ⚠ (2739–3474) | 1076/2448 · 1164/1701 | 23+14 / 6 · 21+13 / 6 | 20+7 / 5 · 21+7 / 6 | 2044 / 76 |
| ln_manager (`lnb`) | 3971 (3920–4021) | 4765 (4247–**5282**) | 1840 (1764–1915) | **3156** ⚠ (3037–3275) | 1073/2393 · 1440/2377 | 22+14 / 6 · 21+13 / 5 | 21+7 / 6 · 22+7 / 6 | 2043 / 76 |
| `projektmanager` | 4149 (4146–4151) | 4181 (4106–4256) | 1825 (1766–1883) | **3426** ⚠ (3336–3516) | 1096/2499 · 1218/1769 | 23+14 / 6 · 21+13 / 6 | 21+7 / 6 · 20+7 / 6 | 2044 / 77 |
| `unterkunft` | 4054 (4035–4072) | 4273 (4075–4470) | 1833 (1822–1843) | **3145** ⚠ (2881–3409) | 1177/2476 · 1214/1699 | 23+14 / 5 · 21+13 / 6 | 22+7 / 6 · 21+7 / 5 | 2044 / 77 |
| `fahrgemeinschaft` | 4114 (3948–4279) | 4947 (4048–**5846**) | 1833 (1826–1839) | **3149** ⚠ (3117–3180) | 1158/2529 · 1489/2554 | 22+14 / 5 · 21+13 / 5 | 21+7 / 6 · 20+7 / 4 | 2042 / 76 |
| qualitaetsmanagement (`qm`) | 3990 (3883–4097) | 4779 (4216–**5341**) | 1876 (1837–1915) | 2954 (2926–2982) | 1074/2440 · 1219/2283 | 22+14 / 5 · 22+14 / 6 | 21+7 / 6 · 20+7 / 5 | 2043 / 76 |
| `mitarbeiter` | 3849 (3827–3871) | **5262** ⚠ (5075–5448) | 2513 (2502–2523) | **3944** ⚠ (3861–4027) | 1074/1371 · 1224/1473 | 37+18 / 7 · 37+18 / 9 | 36+8 / 9 · 36+8 / 10 | 2098 / 55 |

**Herkunft der Warm-390-Werte:** `master` bis `lohn` und `projektmanager` aus dem ersten Block (08:13–08:23 UTC, höhere Maschinenlast: Script 1,25–1,46 s); `material`, `lnb`, `unterkunft`, `fahrgemeinschaft`, `qm`, `mitarbeiter` aus einem zweiten Block (08:34–08:49 UTC, Script 0,85–1,38 s). Der erste Block brach bei `unterkunft` ab, weil Chromium im Speicher-Engpass der Maschine (OOM-Kill in der gemeinsamen cgroup) verschwand. Seine `material`/`lnb`-Werte (4,5–5,2 s) sind verworfen. Die Warm-Bank misst keine fremde Last, die Streuung zwischen den Blöcken liegt bei ≈ 0,3–0,5 s. Die Aussage „Dispo warm 390 ≈ an oder über 3 s“ gilt für beide Blöcke.

**Kalt, Grundlast:** Desktop-Block 0,56 fremde Kerne vorher, `einsatzleiter` unter Last und nachgeholt (0,32/0,23); 390-Block 0,28 fremde Kerne, keine Gruppe unter Last.

**Erstbesuch mit Brotli + SW (aus der Warm-Bank, Nebenwert):** Desktop 3,9–4,2 s, 390 px 3,7–4,0 s für Dispo-Rollen (MA 3,5–3,6 s).

**Referenz:** MA/390 kalt war auf r362 ≈ 4,9 s, in `docs/PERF-BOOT-MESSUNG.md` (Basis a87aea4a3) 5100/5122 ms. Hier 5262 ms: keine Verbesserung, Grenze weiter überschritten.

### Ketten (je 1 Lauf, Kurzform)

- **`master` kalt Desktop:** `geteilt` 677–1964 ms (1142 KB gz), `App` 837–1531 ms; Maske 1187, Klick 2204, Token 2201–2358, Rechte/Profile bis 2627, Lücke bis 2996, 3 KV-Wellen bis 3589, bedienbar 3746.
- **`mitarbeiter` kalt 390:** Maske 1212, Klick 1460, `geteilt` fertig 2319, erste Lesung nach dem Profil (`rechte_katalog`) 2691, KV-Wellen bis 3808, Lücke ≈ 0,5 s, Menü 4272, danach 3 Wellen (Benachrichtigungen/Material/Fuhrpark/Verwaltung → Foto/Anschläge → `dokumente_ketten_lesen` + 3 × `app_state_eigen_lesen`) bis 4944, bedienbar 5075.
- **`master` warm 390:** 7 Revalidierungen (304), 13 Dateien aus dem SW; Rechte/Profile 1088–1292, Lücke ≈ 0,7 s (CPU), KV-Wellen 1995–2723, Rendern bis bedienbar 3382.

## Die größten Hebel

1. **Der `geteilt`-Chunk (1142 KB gz, 4277 KB roh), Nr. 3/4.** Kalt sind das ≈ 1,3 s Leitung vor dem Login und ≈ 1 s blockierter Hauptthread am Desktop. Warm auf 390 px ist er der Hauptteil der 0,85–1,46 s Script-Zeit. Wenn eine Kürzung auf etwa die Hälfte wirkt, liegt Dispo warm 390 unter 3 s (Schätzung, nicht gemessen).
2. **Die MA-Ladewelle (37 Anfragen, 9 Wellen kalt / 36 in 9–10 warm), Nr. 1/2.** Die drei Wellen nach dem Menü kosten ≈ 0,7–0,8 s, eine davon ist nur der Umweg „leerer GET → Eigen-RPC“. Der Umbau wäre MA kalt 390 ≈ 4,4–4,6 s und warm ≈ 3,1 s (Schätzung).
3. **`state:dokumente` voll beim Boot (D2):** **In dieser Messung kein Boot-Hebel.** In keiner Rolle wurde `state:dokumente` vor „bedienbar“ gelesen (Schalter `kvs:dokumente` = kv, wie Prod). Der MA liest nur `dokumente_wahlkoepfe_lesen` (3 KB) und `dokumente_ketten_lesen` (13 KB), die Dispo-Rollen nichts davon. Supabase-Volumen bis bedienbar: 75–77 KB (Dispo), 53–54 KB (MA). Ob die Listen-Ansichten (`src/lib/dokument/listenLeser.js:34`, `dokumentAblage.liste()`) den ganzen Schlüssel (Prod ≈ 3,7 MB) direkt **nach** dem Boot ziehen, ist nicht gemessen (siehe unten).

## Nicht geprüft / unsicher

- **Nachladen nach „bedienbar“ (D2-Egress):** Der geplante Lauf mit `--nachlauf 3000` (`master`, `lnb`, `lohn`) wurde wegen Lock-Wartezeit nicht ausgeführt (nicht gemessen, Lock-Wartezeit).
- **Wiederholungen:** Nur 2 gezählte Läufe je Zelle, keine Gegenprobe rückwärts. Einzelne 5-s-Überschreitungen sind auf der geteilten Maschine kein harter Befund (siehe Grundlast).
- **Warm-Bank ohne Lastwächter:** Die fremde Last je Lauf ist nicht erfasst, die Blöcke unterscheiden sich um ≈ 0,3–0,5 s.
- **Kalt mit gzip statt Brotli** (wie die Referenz). Prod liefert Brotli über HTTP/2/3; kein DNS/TLS, kein echtes Telefon.
- **„Erste Interaktion“** = Anmelde-Klick angenommen (kalt) bzw. bedienbar (warm). Die Antwortzeit eines ersten Klicks in der App (z. B. zweiter Menüpunkt) ist nicht gemessen.
- **Daten:** erfundene Welt der boot-bank (8,3 MB, `state:dokumente` dort größer als in Prod). Echte Mengen je Rolle können anders laden.
- Alle 16 Rollen waren simulierbar. Keine Rolle fiel aus.
