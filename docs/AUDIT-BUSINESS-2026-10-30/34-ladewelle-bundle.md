# 34 · Ladewelle und Bundle

- **Bereich:** Chunk-Schnitt (`vite.config.js`), statische vs. faule Importe, Boot-Anfragewellen.
- **Betroffene Rollen:** alle 16 (15 Dispo-Rollen über `App`, `mitarbeiter` über `App` bzw. `MaSchlank`).
- **Basis:** `ad11ace5f` (`ext/train-r363`), **nur lesend**.
- **Methode:**
  - `dist/assets` von `/home/user/wt/audit-basis` vermessen (roh / gzip).
  - Einen Analyse-Build in einem Schattenordner im Scratchpad gemacht: Symlinks auf `src`, `node_modules`, `public`, `scripts`, gleiche `codeSplitting`-Gruppen, dazu ein Dump-Plugin. Der Build ist **hashgleich** mit `audit-basis/dist`. Am Basis-Baum wurde nichts geändert (`git status` leer).
  - Für die Wellen die Rohdaten der K4-Messung vom 29.10. (`docs/PERF-BOOT-MESSUNG.json`, Basis `a87aea4a3`) gegen den Code von `ad11ace5f` gelesen. `boot-messung.mjs` lief **nicht** erneut (braucht einen Bank-Build).

## Verdikt

**Mit Einschränkungen.** Jede Rolle kann arbeiten, und die schweren Bibliotheken laden schon heute erst bei Bedarf. Aber jede Rolle lädt vor dem ersten Klick ≈ 2,0–2,1 MB gz JS, und das meiste davon braucht ihr Startschirm nicht. Lokal liegt `mitarbeiter` auf 390 px über 5 s. Nach jedem Deploy (≈ 6 Züge am 29.10.) lädt jede Person diese ≈ 1,8 MB gz neu.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/supabase.js:608` + `vite.config.js:70` | `import("./lib/rechte.js")` im Einstieg lädt den **ganzen** `geteilt`-Chunk (1 138 KiB gz), weil `rechte.js` und `rechteKatalog.js` (≈ 25 KB roh) in der Gruppe `geteilt` landen. Darum startet `geteilt` bei ≈ 0,9 s schon vor der Maske, und `rechte_katalog`/`role_permissions` warten auf sein Ende (MA/390: Token 1,6 s → Rechte 2,66 s). | `rechte.js` und `rechteKatalog.js` in den Start-Chunk legen: statischer Import in `supabase.js` oder Gruppe mit `priority > 30`. Kosten ≈ +6 KB gz für `index`. Die Rechte-Lesung läuft dann mit dem Profil (Welle 2). Dasselbe prüfen für `push.js` und `logEreignis` in `AuthGate`, die ebenfalls über `geteilt` gehen. | S, 2 h |
| 2 | hoch | `src/legacy/App.jsx` (22 520 Zeilen, 242 `import`-Zeilen, 357 statische Modul-Importe) | Die statische Hülle von `App` ist ≈ 1,4 MB gz: `App` 393 KiB plus 352 von 468 `geteilt`-Modulen (≈ 930 KB gz). Sie lädt für jede Rolle, egal welche Startansicht. | 15 bedingt gezeigte Schirme auf `faul()` umstellen: `DurchfuehrungBoard`, `Zeiterfassung`, `FahrzeugProtokollSheet`, `SchichtDetail`, `TutorialHost`, `UnbestaetigtBoard`, `DossierSchirm`, `KatalogSchirm`, `smart/Lage`, `AssistentPanel`, `BueroPersonal`, `MonatsAbschluss`, `ImportVorschau`, `GeoLauf`, `LagerAbgleich`. Das spart **≈ 118 KB gz**. Dazu `ln/index.js` + `ln/postfachLage.js` (**≈ 50 KB gz**) und `demoData.js` + `demo/global.js` (**≈ 8 KB gz**, Demo-Code im Prod-Boot). | M–L, 8–12 h |
| 3 | mittel | `vite.config.js:70` | Die Gruppe `geteilt` mischt Boot-Code mit Code, den nur faule Schirme teilen: 116 Module (≈ 200 KB gz) erreicht `App` oder `index` statisch nicht, sie laden trotzdem beim Boot. Größte Teile: `modules/dokumentation` 56, `ln` 18, `lib/dokument` 18, `lib/assistent` 18, `todo` 11, `dateien` 11, `datencenter` 10 KB gz. | Zweite Gruppe `geteilt-spaet` mit höherer Priorität als `geteilt`, für Module außerhalb der statischen App-Hülle (Pfadliste oder `test`-Funktion). Spart **≈ 200 KB gz für alle 16 Rollen**. Den Banc `r35-chunk-gruppen.test.js` nachziehen. | S–M, 3–4 h |
| 4 | mittel | `vite.config.js:68` (Gruppe `start`), `public/sw.js` (cache-first `/assets/*`) | `index` bündelt react-dom, supabase, router und query (≈ 143 KB gz, ändert sich selten) mit App-Code (≈ 97 KB gz). `styles.js` (≈ 138 KB gz) liegt in `geteilt`. Jeder Zug ändert also die Hashes von `index`, `App` und `geteilt`. Danach lädt jede Person beim nächsten Start ≈ 1,8 MB gz neu (am 29.10. 6 Züge). | Gruppe `vendor-start` für `node_modules` aus `$initial` (`priority 35`) und eine eigene Gruppe für `styles.js`. Beide bleiben über Züge hinweg im SW-Cache. Spart **≈ 140–280 KB gz je Start nach einem Deploy** (warm). Kalt ändert sich nichts. | S, 2 h |
| 5 | mittel | `src/supabase.js:210-214`, `:288` (`eigenTeil`, GET dann RPC) | `mitarbeiter` liest `app:stammdaten`, `state:material`, `state:fuhrpark` und `state:verwaltung` erst per GET (leer, RLS) und dann per `app_state_eigen_lesen`. Das ergibt 4 Anfragen mehr, und die letzte der 8 Wellen besteht nur daraus und aus `dokumente_ketten_lesen`. | Für `mitarbeiter` die Eigen-Schlüssel direkt in `app_state_eigen_viele_lesen` lesen. `dokumente_ketten_lesen` und die Anschlag-Lesungen in die erste KV-Welle ziehen. Erwartung: 8 → 6 Wellen und 37 → ≈ 31 Anfragen, ≈ 0,3–0,45 s (Schätzung, nicht gemessen). | M, 4–6 h |
| 6 | klein | `src/AuthGate.jsx:590-591`; `src/data/repositories/planung.js:131` + `src/data/backendFlag.js:62` | Doppelte Lesungen in derselben Welle: `profiles` zweimal (Spalten `droles` und `role,…`) und `app_config.read_from` zweimal (Planung allein, dann `read_from,kv_spiegel,kollision_spur`). | Jeweils eine Lesung, die beide bedient. **−2 Anfragen je Rolle**, keine Welle weniger. | S, 2 h |
| 7 | klein | `src/legacy/App.jsx:19984` → `src/lib/assistent/handbuch.js:26` | Der MA-Reiter „Heute“ zeigt `AssistentFrage`. Dessen Chunk (63 KB gz) trägt `handbuchIndex.js` (≈ 33 KB gz) beim MA-Start mit, obwohl der Index erst für eine Frage nötig ist. | `handbuchIndex.js` dynamisch laden, erst bei der ersten Suche. **−≈ 33 KB gz für `mitarbeiter`** (und für Dispo mit offener Falte „Frage an Josan“). | S, 1–2 h |
| 8 | klein | `src/lib/excel.js`, `src/lib/export/excel.js`, `src/lib/dokument/pdf.js` | Zwei Excel-Bibliotheken (exceljs 250 KiB gz, SheetJS im Chunk `excel` 158 KiB gz) und drei PDF-Bibliotheken (jspdf 121, pdf-lib im Chunk `original` 179, pdfjs 123 + Worker 365 KiB gz). Alle sind faul, beim Boot kosten sie **nichts**. | Kein Boot-Hebel. Optional später konsolidieren (je eine Excel- und eine Schreib-PDF-Bibliothek). | L |
| 9 | klein | `src/modules/diagnose/components/GateSweepTafel.jsx:433` (Chunk `DiagnoseView` 439 KiB gz) | Der Diagnose-Schirm (`master`, `qm`) zeigt Katalogtexte auf **Französisch** (Feld `wrongRole` u. a.). | Texte übersetzen oder als interne Notiz kennzeichnen. Ohne Boot-Wirkung. | M |

**Ausdrücklich ohne Befund:** pdf.js, `pdf.worker`, exceljs, jspdf (mit html2canvas, canvg, dompurify), `sharepoint.js` (MSAL), tesseract, `zip`, `dispoImport` und `excel.js`. Sie werden **nur dynamisch** importiert. Kein Boot-Chunk importiert sie statisch, und `index`, `App` und `geteilt` enthalten keine dieser Bibliotheken. Ein Lazy-Umbau spart hier 0 KB beim Boot.

## Plan: welcher Schnitt spart wie viel, für wen

Die KB-Werte sind gz, aus dem unminifizierten Modulcode des Analyse-Builds geschätzt und auf die echte Chunk-Größe skaliert (×0,80). Sie sind auf ±15 % genau.

| Schritt | Spart beim Boot | Rollen | Wirkung auf Wellen |
|---|---|---|---|
| A · `rechte.js` in den Start (Nr. 1) | 0 KB (+6 in `index`) | alle | Die Rechte-Lesung läuft ≈ 1 s früher mit dem Profil. Auf der Menü-Kette ist sie dann nur noch eine parallele Welle. Ob das Menü darauf wartet, ist nicht gemessen. |
| B · `geteilt-spaet` (Nr. 3) | ≈ 200 KB | alle 16 | Keine |
| C · 15 Schirme faul (Nr. 2) | ≈ 118 KB | Rollen, deren Startansicht den Schirm nicht zeigt | Keine (+1 Anfrage beim ersten Öffnen) |
| D · LN-Postfachlage faul (Nr. 2) | ≈ 50 KB | alle außer denen mit LN-Start (`lnb`, prüfen) | Keine |
| E · Demo-Module faul (Nr. 2) | ≈ 8 KB | alle | Keine |
| F · `handbuchIndex` faul (Nr. 7) | ≈ 33 KB | `mitarbeiter` | Keine |
| G · `vendor-start` + `styles` eigen (Nr. 4) | 0 kalt, ≈ 140–280 KB **warm nach Deploy** | alle | Keine |
| H · Eigen-RPC direkt, Ketten vorziehen (Nr. 5) | – | `mitarbeiter` | 8 → 6 Wellen, ≈ −6 Anfragen |
| I · Doppel-Lesungen (Nr. 6) | – | alle | −2 Anfragen |

**Summe B–F:** Eine Dispo-Rolle spart ≈ 320–375 KB gz von ≈ 2 045 KB, also ≈ 16–18 %. `mitarbeiter` spart ≈ 360–410 KB gz von ≈ 2 124 KB.

Im Netzmodell der Bank (1,5 MB/s) sind das ≈ 0,25 s Transfer. Dazu kommt weniger Parse und Eval unter CPU ×4; diesen Anteil hat niemand gemessen. Reihenfolge nach Nutzen und Aufwand: A, B, G, F, I, dann C, D, E, H.

**Risiken:**
- **Ausführungsreihenfolge und Zyklen.** `geteilt` importiert schon heute aus `index`, und `index` lädt `geteilt` dynamisch. Werden Module zwischen Chunks verschoben, ändert sich die Reihenfolge, in der Seiteneffekte auf oberster Ebene laufen (`storage`, `rechteSpeicher`, Registrierungen). Das kann TDZ-Fehler geben. Nach jedem Schnitt alle 16 Rollen booten (Bank) und `strictExecutionOrder` prüfen.
- **Mehr Chunks bedeuten mehr Angriffsfläche nach Deploys.** Ein alter Tab fordert dann Hashes an, die es nicht mehr gibt. `chunkFehler.js` fängt das ab, aber jeder neue faule Schirm ist eine neue Stelle dafür.
- **Service-Worker-Grenze.** `public/sw.js:38` setzt `MAX_ASSETS = 120`, und `dist/assets` hat schon 106 Dateien. 15–20 neue Chunks überschreiten die Grenze, dann wirft der SW gecachte Chunks aus, und warme Starts werden kalt. Die Grenze mitziehen.
- **Bänke:** `src/__tests__/r35-chunk-gruppen.test.js` legt die drei Gruppen fest. Die Zeilenzitat-Bänke für `App.jsx` brechen, wenn sich Zeilen verschieben.
- **Parallelarbeit:** Der Zweig `perf/boot-ladewelle` (K4) entsteht gerade. Die Schritte A, B und G berühren dieselbe Datei `vite.config.js`, das muss vor dem Umbau abgestimmt werden.
- **Pfadlisten in `geteilt-spaet` veralten.** Wandert ein Modul später in die statische App-Hülle, zieht `App` den späten Chunk statisch nach. Das ist ohne Bruch, aber ohne Gewinn. Ein Banc sollte prüfen, dass `index` und `App` den Chunk `geteilt-spaet` nicht statisch importieren.

## Fehlende Schirme

Im Bereich Ladewelle/Bundle **keine**. Der Bereich hat keine eigenen Schirme. Was die Nutzerin sieht:
- `mitarbeiter` sieht nach dem Menü ≈ 0,9 s „Lädt …“ (3 Wellen nach dem Menü, lokal).
- Ein faul geladener Schirm zeigt beim ersten Öffnen kurz seinen Ladezustand.

## Messungen (lokal gemessen, kein Prod-Wert)

Die Chunk-Größen stammen aus `audit-basis/dist/assets`, gzip mit der Stufe 6 der Kommandozeile.

| Chunk | roh | gz |
|---|---|---|
| `geteilt` | 4 277 397 B | 1 165 206 B (1 138 KiB) |
| `DiagnoseView` | 4 199 731 | 449 269 |
| `App` | 1 340 751 | 402 421 |
| `pdf.worker.min` (.mjs) | 1 262 398 | 374 161 |
| `exceljs.min` | 929 905 | 256 247 |
| `index` | 746 256 | 247 155 |
| `vendor` | 64 618 | 23 876 |

- 106 Dateien in `assets`. 69 Chunks importieren `geteilt` statisch.

**Inhalt von `geteilt`** (468 Module, gz geschätzt):

| Teil | gz |
|---|---|
| `styles.js` | 138 KB |
| `src/lib` (Wurzel) | 197 KB |
| `modules/ln` | 103 KB |
| `lib/dokument` | 78 KB |
| `modules/dokumentation` | 71 KB |
| `lohn` | 56 KB |
| `material` | 52 KB |
| `unterkunft` | 52 KB |
| `kraftstoff` | 51 KB |
| `statistik` | 44 KB |
| Rest | < 40 KB je Ordner |

Der Grund für das Teilen: Die Gruppe nimmt jedes `src`-Modul, das ≥ 2 Chunks nutzen. `App` und die 50+ faulen Schirme teilen fast alles, und `App` lädt beim Boot statisch.

**Wellen `mitarbeiter`/390** (Medianlauf vom 29.10., Basis `a87aea4a3`; ab `ad11ace5f` nicht neu gemessen):

| Welle | Zeit | Anfragen |
|---|---|---|
| W1 | 1,44 s | Token |
| W2 | 1,69 s | `profiles` ×2 |
| Pause | ≈ 0,8 s | warten auf `geteilt` |
| W3 | 2,66 s | Rechte ×3 |
| W4 | 2,88–3,01 s | Wahlköpfe, Demoflagge, `plan:index`, `read_from`, `plan_wochen` |
| W5 | 3,22 s | Stammdaten, Lohn ×3, UI, Sammel-GET |
| W6 | 3,26–3,59 s | Wochen, `app_config`, Eigen-RPCs |
| Pause | ≈ 0,43 s | CPU |
| W7 | 4,25–4,38 s | 10 KV-Lesungen |
| W8 | 4,57–4,71 s | Ketten + 3 Eigen-RPCs |

Ergebnis: 37 Anfragen, bedienbar bei 5,1 s. Dispo-Rollen haben 20–23 Anfragen in 5–6 Wellen.

## Nicht geprüft / unsicher

- **`boot-messung.mjs` lief nicht neu.** Die Wellen stammen von Basis `a87aea4a3`, nicht von `ad11ace5f`. Die Lage von `rechte.js` in `geteilt` ist für `ad11ace5f` am Build belegt (`index` → `import("./geteilt-…").then(e=>e.DM).then(e=>e.starteRechte(…))`).
- **Keine Zeitwirkung gemessen.** Alle Einsparungen sind KB-Schätzungen ohne Bank-Lauf. Parse und Eval unter CPU ×4 sind nicht isoliert.
- **Welche Startansicht welche der 15 Schirme aus Nr. 2 zeigt,** ist nicht je Rolle aufgelöst (`startAnsicht`). Die Einsparung je Rolle liegt deshalb zwischen 0 und 118 KB.
- **`mitarbeiter` liest beim Boot `state:lohnsaetze`, `state:lohnkonfig` und `state:lohnkonditionen` (je 0 KB Antwort).** Ob die Rolle sie braucht oder ob es 3 vergebliche Anfragen sind, ist nicht geprüft.
- **Brotli, HTTP/2/3, echtes Telefon, Prod- oder Staging-Netz:** nichts davon gemessen.
- **Mit `ma_schlank` AN** lädt `maVorladen` (`AuthGate.jsx:104`) `App` und `geteilt` zusätzlich im Hintergrund. Ob das auf einer echten Mobilleitung mit dem schlanken Start um Bandbreite konkurriert, ist nicht gemessen.
