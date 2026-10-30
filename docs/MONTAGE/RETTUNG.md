# RETTUNG: Trains zerlegen, nichts wegwerfen (K1-RETTUNG)

Auftrag: Inhaber über den Koordinator, #43 6530794733, Regel **R1**. Ein Train, der nicht in Prod ging, wird zerlegt. Seine Korrekturen kommen in die App.
Geführt von **K1-RETTUNG**. Die Datei liegt nur auf `docs/rettung` (Basis `docs/montage`). Sie ändert keinen Code.

**Stand 2026-10-30 19:05Z.** Die Köpfe kommen aus `git ls-remote origin`, die Urteile aus #43 und #36 seit 27.10. (2662 Kommentare, seitenweise gelesen).

| Bezug | SHA | Bemerkung |
|---|---|---|
| Prod r363.1b | `3dad955a1` | Status **(a)** heißt: Vorfahr dieses SHA |
| r363.2m | `b8bed05fb` | beim Deploy |
| r363.3m im Auftrag | `6d694684f` | Übergabe-Zwischenstand. Laut Koordinator 6530974086 ist er nicht final. |
| r363.3m **jetzt** | `99a552090` | K3-TRAIN-2: `6d694684f` plus 50 Merges, darunter `ext/train-r364` (Merge `d0a1021ce`). Es gilt `6d694684f` ⊂ `99a552090` und `b8bed05fb` ⊂ `99a552090`. Status **(b)** wird gegen diesen Kopf geprüft. |

**Status.**
- **(a)** in Prod.
- **(b)** in r363.2m oder r363.3m, per Vorfahr-Test.
- **(c)** Inhalt steckt anderswo. Nachweis über `git cherry`/patch-id, gleichen Baum bei `merge-tree` oder dieselbe Datei; die Art steht je Zeile.
- **(d)** verwaist.

„merge-tree“ heißt `git merge-tree --write-tree <Ziel> <Posten>`. GLEICH heißt: Der Baum ist gleich dem Ziel, es kommt nichts hinzu.

## 0. Zahlen

| Status | Trains | Zweige / Train-Commits |
|---|---|---|
| (a) Prod | 17 | 24 Zweig-Tips aus den Hilfs-Trains `r354-vor`/`r355-gehilfe` |
| (b) r363.2m / r363.3m | 6 | 15 Zweig-Tips aus den zerlegten Trains |
| (c) anderswo | – | 27 Train-eigene Commits, dazu 2 ext-Zweige (`ext/k4-kanal`, `release/2.1`) |
| zerlegt (Kopf selbst kein Kandidat) | 9 | – |
| **(d) verwaist, App-Code** | – | **6** (Tabelle 4) |
| (d) Beleg ohne App-Code, ohne Zuordnung | – | 29 ext-Zweige (26 `retest*`, 3 Doku) und 86 sonstige Zweige (Tabelle 5) |
| ZUORDNUNG-106: „überholt/verworfen“ ohne R1-Nachweis → **offen** | – | **7** (Tabelle 6; von K3-ZUORDNUNG um 19:10Z schon umgetragen) |

**Ergebnis:**
- Kein Zweig und kein Train-eigener Commit aus einem zerlegten `ext/train-*` ist mit App-Code verwaist.
- Alles mit zwei GRÜN aus `r363.2`, `.2b`, `.2bn`, `.3`, `.3n`, `.4n`, `.4k` und `r364` steckt jetzt in r363.3m `99a552090`.
- Der Rest dieser Trains sind Register-Läufe der Generatoren und saubere Merges. Ihr Code liegt vollständig in r363.3m.
- **Kein `rettung/*`-Zweig nötig.** Kein verwaister Train-Commit hat eigenen Inhalt (Abschnitt 3). Die Commits bleiben über die `ext/train-*`-Refs erreichbar, denn nach R1 wird kein Train gelöscht.

## 1. Inventar der Trains seit 27.10.

Spalten:
- **Basis**: der nächste Train-Kopf entlang first-parent.
- **Merges**: Merges entlang first-parent bis zur Basis.
- **eigen**: Nicht-Merge-Commits des Trains (Register, Nachzug).

| Train | Kopf | Basis | Merges | eigen | Status |
|---|---|---|---|---|---|
| r35 | `7b6f59890` | – | 242 | 158 | (a) |
| r351 | `7ad87f96b` | r352 `3cad38387` | 11 | 3 | (a) |
| r352 | `3cad38387` | r35 `7b6f59890` | 3 | 1 | (a) |
| r353 | `ea48ef205` | r351 `7ad87f96b` | 2 | 1 | (a) |
| r354 | `8b5fefa15` | r353 `ea48ef205` | 14 | 5 | (a) |
| r3541 | `8a3b81eab` | r354 `8b5fefa15` | 1 | 1 | (a) |
| **r354-vor** | `dd62434ee` | r353 `ea48ef205` | 5 | 0 | zerlegt → Abschnitt 2/3 |
| r355 | `de20c45fb` | r354 `8b5fefa15` | 30 | 34 | (a) |
| **r355-gehilfe** | `f683bb766` | r354 `8b5fefa15` | 19 | 7 | zerlegt → Abschnitt 2/3 |
| r356 | `c0f9c6a22` | r355 `de20c45fb` | 36 | 7 | (a) |
| r357 | `c7e0a2b6c` | r355 `de20c45fb` | 39 | 8 | (a) |
| r358 | `a87aea4a3` | r357 `c7e0a2b6c` | 5 | 1 | (a) |
| r359 | `401d07651` | r358 `a87aea4a3` | 4 | 2 | (a) |
| r360 | `c19dd136e` | r359 `401d07651` | 2 | 1 | (a) |
| r361 | `29d46975c` | r360 `c19dd136e` | 1 | 0 | (a) |
| r362 | `f710cf89a` | r361 `29d46975c` | 2 | 1 | (a) |
| r363 | `ad11ace5f` | r362 `f710cf89a` | 2 | 2 | (a) |
| r363.1 | `f6c2f139f` | r363 `ad11ace5f` | 1 | 2 | (a) |
| r363.1b | `3dad955a1` | r363.1 `f6c2f139f` | 1 | 1 | (a) **PROD** |
| **r363.2** | `a4b7cba44` | r363.1b | 2 | 1 | zerlegt. Shard 4/8 war ROT (`k1676 ②`, Label fehlte in `e48b4cb2b`; 6525137315, 6525149569). Ersetzt durch r363.2n (6525835893). |
| **r363.2b** | `7f83f4214` | r363.2 | 2 | 1 | zerlegt. Er erbt das ROT von r363.2: Shard 4/8 zeigt dasselbe (6525137315); die Shards 1–3 und 5–8 waren grün. Er sollte mit `7a2a4873d` neu gebaut werden (6525283839) und wurde durch r363.2bn ersetzt. |
| r363.2n | `5379969a6` | r363.1b | 2 | 1 | (b) ⊂ 2m |
| **r363.2bn** | `1e730bde9` | r363.2n | 2 | 1 | zerlegt. 8/8 grün (6527212887), aber nicht Teil der linearen Kette: 2k/2m enthalten ihn nicht. Schnitt 6528936471 §2. |
| r363.2k | `ebb3cbae3` | r363.2n | 2 | 1 | (b) ⊂ 2m |
| r363.2m | `b8bed05fb` | r363.2k | 1 | 0 | (b) beim Deploy |
| **r363.3** | `098ed14b1` | r363.2b | 3 | 2 | zerlegt. Er erbt das ROT von r363.2 (6525149569). |
| **r363.3n** | `5fe555a77` | r363.2bn | 3 | 1 | zerlegt. 7/8 grün; Shard 1/8 formal rot, Zeit-Test unter Last (6527212887). Nicht linear zu 2m. |
| **r363.4n** | `38cfb23f3` | r363.3n | 1 | 1 | zerlegt. 8/8 grün, nicht linear zu 2m (6528856967). |
| **r363.4k** | `d0f4aacde` | r363.4n | 2 | 1 | zerlegt. Er trägt den `.vw-hinweis`-Fehler (FEHLER 1). „ruht, ersetzt“ (6528844313, 6528936471 §4). |
| r363.3-k4 | `3bf2e4742` | r363.2n | 4 | 3 | (b) ⊂ 3m (Merge `6d694684f`) |
| r363.3m | `99a552090` | r363.2m | 51 | 1 | (b) im Bau, K3-TRAIN-2 |
| r364 | `df8f2b8fa` | r363 `ad11ace5f` | 5 | 2 | (b) ⊂ 3m (Merge `d0a1021ce`). Train-GRÜN 6520261426 · 6520410949. Nie auf r363.1 neu gesetzt (6521903651). |

Ältere Kopf-Zweige wie `fonte-train*`, `pose-train*`, `train-*-fonte` und `sim5/train-*` liegen vor dem 27.10. Sie sind nicht Gegenstand dieser Datei.

## 2. Zweige aus den zerlegten Trains

| Zweig | Tip im Train | Train(s) | Status | Nachweis | Weg zurück | Besitzer |
|---|---|---|---|---|---|---|
| `fix/r353-buero-lesen`, `fix/r353-scroll`, `fix/r354-buero-name`, `fix/r35-retest-ln` (5 Tips) | `3445fd06d` `8c601ff8f` `682917002` `885299e6c` `e09baa09b` | r354-vor | (a) | alle `--is-ancestor … 3dad955a1` ✓ | – | – |
| 19 Merges von r355-gehilfe (`fix/r355-audit-*`, `fix/r354-*`, `ext/r352-papierkorb`, `ext/train-r3541`, `fix/r355-lohn-feldsperre`, `-buero-fix-teilmonat`, `-einsatzbereich-zeile`, `-buero-anlegen` …) | z. B. `278803332`, `358778290`, `8a3b81eab` | r355-gehilfe | (a) | alle Tips `--is-ancestor … 3dad955a1` ✓ | – | – |
| `fix/signatur-speichern` | `e48b4cb2b` | r363.2/.2b/.3 | (b) | `e48b4cb2b` ⊂ `7a2a4873d` ⊂ 2m (Label-Delta 6525283839) | – | – |
| `fix/meldung-aenderung-wartet-weg` | `36d9f1846` | r363.2/.2b/.3 | (b) | ⊂ 2m | – | – |
| `fix/koll-lohnsaetze` | `acbf13e2f` | r363.2b/.2bn/.3/.3n/.4n/.4k | (b) | ⊂ `99a552090` (GRÜN 6523324668 · 6523646028) | – | – |
| `fix/stundenlohn-individuell` | `d7d09a707` | wie oben | (b) | ⊂ `99a552090` (GRÜN 6523667352 · 6524278922) | – | – |
| `fix/eventlog-nur-insert` | `6a620455e` | r363.3/.3n/.4n/.4k | (b) | ⊂ `99a552090` (GRÜN 6523272133 · 6523615250 auf `db7351611`; `6a620455e` = +1 Zeile Runbook `docs/schalter/verlauf-nur-insert.md`) | – | – |
| `feat/ln-filter-ma-eingang` | `f848f25c2` | r363.3/.3n/.4n/.4k | (b) | ⊂ `6d694684f` | – | – |
| `feat/ma-start-plan` | `8fb5c5c4d` | r363.3/.3n/.4n/.4k | (b) | ⊂ `6d694684f` | – | – |
| `fix/k3-fuhrpark-mittel` (alter Stand) | `27689fa75` | r363.4n/.4k | (b) | `27689fa75` ⊂ `9267e98a3` ⊂ `99a552090`. ZUORDNUNG-106 Zeile „Train r363.3“ (nur Verweis). | – | – |
| `fix/luecken-fehlertexte` | `5c04500b7` | r363.4k | (b) | ⊂ 2m | – | – |
| `fix/cockpit-k29-ma-lesefehler` | `836a30d22` | r363.4k | (b) | ⊂ 2m | – | – |
| `fix/planfolger-tiefe` | `2dee16066` | r364 | (b) | ⊂ `99a552090` (GRÜN 6516443040 · 6518502172) | – | – |
| `fix/diagnose-backfill-app` | `bd992d2b5` → `2bbe45868` | r364 | (b) | ⊂ `99a552090` (GRÜN 6517860296 · 6518937190) | – | – |
| `fix/ma-bestaetigung-schleife` | `d78689e01` | r364 | (b) | ⊂ `99a552090` (GRÜN 6516492516 · 6516593528). Auf `6d694684f` gab es den Konflikt `manifest-abweichungen.json` (`099500` gegen `099520`). Gelöst im Merge `d0a1021ce`; Vorgabe „beide Einträge“ (6521903651). | – | – |
| `fix/glocke-senden-ausnahme` | `62dec7379` | r364 | (b) | ⊂ `99a552090` (GRÜN 6518772872 · 6519089646) | – | – |

## 3. Train-eigene Commits der zerlegten Trains

| Commit | Train(s) | Art | Status | Nachweis | Weg zurück / Besitzer |
|---|---|---|---|---|---|
| `dd62434ee` | r354-vor | Merge `fix/r353-buero-lesen`, sauber | (c) | beide Eltern ⊂ Prod; Baum = Auto-Merge; merge-tree auf `99a552090` GLEICH | – |
| `f46032d9a` | r355-gehilfe | Merge `ext/train-r355` @ `358778290`, sauber | (c) | Baum = Auto-Merge, beide Eltern ⊂ Prod | – |
| `7121997dc` | r355-gehilfe | **Konflikt-Lösung** Merge `fix/r355-audit-dateien` @ `278803332` (`backendFlag.js`, `manifest-abweichungen.json`) | (c) | Der Zweig steckt in Prod über r355 `54fe4bbb3` (`fix/r355-k3-ext32` @ `4210bd2f1`). `backendFlag.js` war in `7121997dc` und r355 `de20c45fb` gleich (`git diff` leer). Im Manifest fehlt nur `trg_39_eventlog_stand`; die Trigger wurden in Prod durch `935872b4c` neu aufgeteilt (`_neu`/`_upd`/`_weg`). | – (gesichert über `ext/train-r355-gehilfe`) |
| `f683bb766` | r355-gehilfe | Register + `src/lib/echtzeitKarte.js` | (c) | Generator-Ausgabe (`scripts/echtzeit-karte.mjs`, vgl. r359 `401d07651`); Prod erzeugte die Karte in `4210bd2f1` neu | – |
| `a4b7cba44`, `7f83f4214`, `1e730bde9`, `098ed14b1`, `a16418ce6`, `5fe555a77`, `38cfb23f3`, `d0f4aacde` | r363.2 … r363.4k | Register-Lauf (`liens.mjs`, `--plan`, `wortlaut-abdeckung.mjs`, `leser-anker-poser.mjs`) | (c) | nur Dateien unter `docs/AUTOPILOT/`. Bei merge-tree auf `99a552090` gibt es Konflikte nur dort, keine Datei außerhalb. r363.3m hat einen eigenen Lauf `99a552090`. | Generator nach jedem Merge, Sache von K3-TRAIN-2 |
| `1aaf79b7d`, `dc19a513d`, `6eee11dc5`, `9fd5421a1`, `961e30c93`, `abe771460`, `c0fbbf1d1`, `f4213b635`, `23fc3c7c4`, `686201632`, `286bae219`, `dca7ebc59`, `919bf96e5`, `64a48396c` | r363.2 … r363.4k | Merge, sauber | (c) | Baum = `git merge-tree --write-tree P1 P2` (keine Konflikt-Lösung). Zweig-Tips laut Abschnitt 2 ⊂ 2m/3m. | – |
| `a9c55a067` | r363.4n/.4k | **Konflikt-Lösung** Merge `fix/k3-fuhrpark-mittel` @ `27689fa75` | (c) | Der Konflikt lag nur in `docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md`, die Lösung umfasst nur 4 Generator-Dateien. Der Code `27689fa75` ⊂ `9267e98a3` ⊂ `99a552090`. | – (gesichert über `ext/train-r363.4n`) |

## 4. Verwaist, App-Code (d)

| Zweig | Kopf | Was | Warum draußen | merge-tree `6d694684f` / `99a552090` | Weg zurück | Besitzer |
|---|---|---|---|---|---|---|
| `ext/antraege` | `b1fb85ea5` | EXT-09: Kommentarzeile in `antraege/hooks.js` nennt `antragBearbeiten` (Erbe-Register) | kein Train, kein Urteil auf #36/#43 | SAUBER / SAUBER | Das Erbe-Register zeigt jetzt auf `aktionen.js` (`HERITAGE-LAUF-4.json`). Ein Prüfer entscheidet: Merge (zeilenneutral) oder **überholt**, dann mit Nachweis. | Prüfer zweites Konto |
| `ext/kasten-hinweise` | `add19ca85` | EXT-12: Hinweis „Adresse unvollständig (Straße fehlt)“ im Kasten, `kastenHinweise.js` | kein Train. Prod hat einen Neubau `3bda4b188` mit gleicher Bankdatei `ext12-kasten-hinweise.test.js` (anderer Blob), ohne `kastenHinweise.js`. | KONFLIKT `App.jsx`, Bank / gleich | Prüfer vergleicht mit `3bda4b188`. Inhalt drin → **überholt**, mit Nachweis. Lücke → FEHLER-Fall. | Prüfer zweites Konto |
| `ext/kasten-hinweise-2` | `d8b097b18` | EXT-12 B3: Escape zeigt die verworfene Eingabe | Parallelbau zu r35 B3a `5bcf7945e` (in Prod). Die Basis `1676c610d` enthält B3a nicht. | KONFLIKT `GeduldigesFeld.jsx`, `geduldigesFeld.js` / gleich | wie oben, Abgleich mit `5bcf7945e` und der Bank `r35-b3-geduldiges-feld-escape-einsetzen` | Prüfer zweites Konto |
| `perf/kraftstoff` | `ad2242f60` | Inhaber „Kraftstoff langsam“: Lesung nur teilen, solange sie läuft | ROT auf `e5a4fe085` (6523619774). DELTA-RENDU `ad2242f60` (6525528379 §7) ohne Urteil. Nicht im Inventar 6530209903 (nur `fix/`, `feat/`), nicht in ZUORDNUNG-106. | SAUBER / SAUBER | zwei Urteile auf `ad2242f60`, dann r363.4 | Prüfer zweites Konto (beide Konten fehlen) |
| `perf/k3-ma-schale` | `85525ccf1` | W2-k MA-Schale + Tempo (01-B1 b/c, 01-B6, 36-10) | 1×GRÜN K3-PRÜFER-D 6526022444. Ein zweites Urteil fehlt; genommen von K3-PRÜFER-L 6527635965 und K1-PRÜFER-H 6530609909. Nicht in ZUORDNUNG-106. | KONFLIKT `src/supabase.js` / `src/supabase.js`, `src/ma/MaSchlank.jsx` | zweites GRÜN, danach Merge-Delta auf den Kopf | Urteil: K1-PRÜFER-H. Merge-Delta: K1-RETTUNG |
| `perf/boot-ladewelle` | `0d4b17514` | Boot-Ladewelle | ROT K4-PRÜFER-W 6521578784, Korrektur K3-PRÜFER-E 6521588391 (ROT, Auflagen 1–5). Kopf `0d4b17514` danach, ohne Urteil. | SAUBER / KONFLIKT `backendFlag.js`, `kopfStand.js`, Manifest | Auflagen 1–5 prüfen, Delta, Nachzug auf r363.3m | **FEHLER-1** (neuer FEHLER-Fall „boot-ladewelle ROT 6521578784“) |

## 5. Beleg-Zweige ohne App-Code, ohne Zuordnung (d, Beleg)

Diese Zweige enthalten Skripte, Bänke, Doku oder Audit-Befunde, aber keinen Code der App. Weder das Inventar 6530209903 noch ZUORDNUNG-106 deckt sie ab. Nach R1 bleiben sie stehen. Der Koordinator ordnet sie zu: Doku-Train oder Beleg.

| Gruppe | Zahl | Beispiele | merge-tree `99a552090` | Besitzer |
|---|---|---|---|---|
| `ext/retest35*`, `ext/retest352*`, `ext/retest354*`, `ext/retest355*` | 26 | `ext/retest355-lohn-k3` `15ee6ee93`, `ext/retest35-cockpit` `8292cfe42` | 23 SAUBER, 3 KONFLIKT nur in Skripten (`retest355-handy`, `-handy-k3`: `handy-fussleiste.mjs`; `retest354b-scroll`: `pruefen-stamm.mjs`) | Koordinator |
| `ext/audit-status-355`, `ext/audit-abgleich`, `ext/koordinator-uebergabe` | 3 | `65232a621`, `d735e3a4e`, `593be4b77` (122 Commits, nur Doku) | SAUBER | Koordinator |
| `audit/business-01` … `-40`, `audit/business-gesamt`, `audit/rechte-matrix` | 42 | Befunde des Business-Audits (6517618057) | SAUBER (nur Doku) | K3-AUDIT-GESAMT / Koordinator |
| `test/cockpit-k1-*`, `test/cockpit-k3-*`, `test/cockpit-k4-*` | 30 | 42 Testdateien, keine Quelle | – | Leitstände (Cockpit-Bänke) |
| `prep/schalter-f`, `-f1e`, `-notif`, `-verlauf`, `prep/duplikate-suche`, `analyse/glocke-zurueckziehen` | 6 | Skript + Bank | SAUBER | Koordinator |
| `docs/ma-stufe-entscheid`, `docs/k3-runbook-lohnsaetze`, `docs/k3-s03-staging`, `docs/cockpit-test`, `docs/cockpit-stand`, `deploy/inventar-kv-tabellen`, `abzug/prod-role-permissions`, `claude/faisons-ca-ensemble-6726dc` | 8 | Doku, Runbooks | SAUBER | Koordinator |

Nicht gezählt sind Zweige, die gerade in Arbeit sind: `docs/montage`, `docs/montage-logout`, `docs/inhaber-entscheide`.

(c) unter den Nicht-Train-ext-Zweigen:
- `ext/k4-kanal` `c8e8e9861` ist ein leerer Kanal-Commit („wird nie gemergt“); merge-tree GLEICH.
- `release/2.1` `7bfcb5596` (P1 Konto↔Mitarbeiter): Die Migration `20261027001100_profil_mitarbeiter_verknuepfung.sql` ist in Prod gleich (`git diff 7bfcb5596 3dad955a1 -- <Datei>` leer, eingeführt mit `6ee54065b`). Bank und `nur-produktion`-Skript wurden in Prod danach weiterentwickelt.

## 6. Abgleich ZUORDNUNG-106 (`docs/montage`)

Übernommen wird nur mit Verweis. Doppelt geführt wird nichts. Die 106 Zeilen sind die Quelle; geprüft wurde der Stand `2743ba275`.

**Nachtrag 19:10Z:** K3-ZUORDNUNG hat in `4b19c200b`/`17ed4581e` alle 7 Zeilen nach R1 umgetragen. Neu: `k10-korrektur-grund` → FEHLER n (bei FEHLER-1 angefragt); `w1b-ma-projektion` → gesperrt (Inhaber C1.b); die übrigen 5 → wartet auf Urteil. Das deckt sich mit der Prüfung hier: Keine der 7 ist noch „überholt“ oder „verworfen“. Die Spalte „Besitzer“ unten ist nur ein Vorschlag. Maßgeblich ist die ZUORDNUNG.

**Überholt, mit R1-Nachweis bestätigt (6):**
- `fix/cockpit-k29-ma-lesefehler` ⊂ `-2`
- `feat/d2-egress-messung` ⊂ `perf/d2-dokumente-tables`
- `fix/k4-egress-messung` ⊂ `fix/egress-messung-einzelliste`
- `fix/ma-au` ⊂ `fix/k3-ma-antraege`
- `fix/schalter-skripte-execute` ⊂ `fix/verlauf-trocken-distinct`
- `fix/r355-k3-ext34`: `git cherry` 1/1 inhaltsgleich mit `fix/k4-alt-ext34`

**Ohne R1-Nachweis → OFFEN (7):**

| Zweig | Kopf | ZUORDNUNG sagt | Prüfung K1-RETTUNG | merge-tree `99a552090` | Weg zurück | Besitzer |
|---|---|---|---|---|---|---|
| `fix/cockpit-k10-korrektur-grund` | `1664964ef` | überholt durch `-lnf` `69895d657` | kein Vorfahr; `git cherry` + (0/1 inhaltsgleich). Nur die Quelle des Entscheids (6526285214) liegt vor. | KONFLIKT `LnPostfach.jsx` | Ein Prüfer bestätigt, dass `69895d657` K10.14s vollständig trägt. Danach überholt mit Inhaltsnachweis. | K3-ZUORDNUNG / Prüfer zweites Konto |
| `fix/r355-k3-warm` | `baa5c70e4` | überholt durch `fix/k4-alt-warm` | `git cherry`: `baa5c70e4` ist inhaltsgleich, **`abae207f3` (Warmstart-Messung O01) nicht**, auch nicht gegen `99a552090` | KONFLIKT `scripts/r355/warm-zeit.mjs` | `abae207f3` zuordnen: als Messbeleg in einen Doku-Train oder als überholt mit Nachweis | K3-ZUORDNUNG |
| `fix/cockpit-k11-schichtglocke` | `1db3e476b` | verworfen (Variante c, nur Beleg) | `1db3e476b` steckt weder in Prod noch in r363.3m (`git cherry` +) | SAUBER | Die Variante (c) muss den Befund K11.7 nachweislich abdecken. Sonst ist es ein FEHLER-Fall. | Leitstand-3, FEHLER-1 |
| `fix/k4-alt-s03` | `96b3e2be7` | verworfen (Migration `20261030400100` in Prod) | `git cherry` + gegen Prod und r363.3m. Der Inhalt ist der ROLLBACK dieser Migration, kein Prod-Inhalt. | SAUBER | Koordinator bestätigt „Rückbau nicht gewollt“ und vermerkt das als ENTSCHIEDEN (R3) | Koordinator |
| `fix/r355-k3-s03` | `9f1ec3470` | verworfen (wie oben) | `git cherry` + („schreib_quittungen sagt ihre Klasse“) | SAUBER | Prüfen, ob die Klasse `betrieb` in Prod anders gesetzt ist; sonst zuordnen | K3-ZUORDNUNG |
| `fix/w1b-ma-projektion` | `80fbf9a7f` | verworfen (C1.b „retire“) | 4 Commits, `git cherry` + gegen Prod. Der Grund ist ein **Inhaber-Entscheid** (6527959803), nach R1 aber kein Inhaltsnachweis. | KONFLIKT `diagnose/sammler.js`, Manifest | bleibt gesperrt; als ENTSCHIEDEN durch den Inhaber führen, nicht als „verworfen“ | Koordinator |
| `feat/ma-oberflaeche` | `4e108e481` | verworfen (nur Doku) | 2 Commits `docs/MA-OBERFLAECHE.md`, nicht in Prod/r363.3m | SAUBER | in einen Doku-Train (Bestandsaufnahme) | Koordinator |

**Train-reif laut ZUORDNUNG, aber nicht in `99a552090` (nur Verweis):**
- `fix/koll-rest` `ccf32e92b`: 2×GRÜN 6527378438 · 6530599997. merge-tree auf `6d694684f` und `99a552090`: KONFLIKT nur in `manifest-abweichungen.json`, ein Merge-Delta wie bei `099500`/`099520`.
- `fix/k3-waechter-server` `a1bd382c7`: 2×GRÜN 6527883836 · 6529897817. Auf `6d694684f` KONFLIKT nur im Manifest; auf `99a552090` dazu `UnterkunftBereich.jsx`.
- Beide gehören in r363.4. Besitzer laut ZUORDNUNG ist K3-TRAIN-2. Hilfe beim Manifest-Delta: K1-RETTUNG.

## 7. MONTAGE BITTE

**Keine neuen Posten.** Es gibt keinen verwaisten Posten mit zwei GRÜN, der konfliktfrei auf `6d694684f` geht. Alle 2×GRÜN-Inhalte der zerlegten Trains stecken schon in r363.3m `99a552090` (Abschnitt 2). Die Prüfung für FERTIG (R2) liegt bei K3-TRAIN-2: `--is-ancestor b8bed05fb <Kopf>`, Register-Generatoren, Shards.

## 8. Phase 2: alle Präfixe seit 27.10. (Folgeauftrag Koordinator)

Grundlage: das Inventar 6530209903 und ZUORDNUNG-106 kennen nur `fix/*` und `feat/*` seit 29.10. (Hinweis K1-INHABER-LISTE 6531341963, I-014, I-106). Hier sind deshalb **alle** `origin/*`-Zweige geprüft, deren Kopf seit 2026-10-27 datiert.

Ausgenommen sind:
- die Zeilen aus ZUORDNUNG-106;
- alles, was in dieser Datei schon steht (Abschnitte 1–7, auch die `prep/schalter-*` aus Abschnitt 5);
- `ext/*`, `audit/*`, `test/cockpit-*` und `docs/*` (Abschnitt 5).

Köpfe per `ls-remote` um 19:15Z. r363.3m ist weiter `99a552090`.

**Prüfmittel**
1. Vorfahr-Test gegen Prod `3dad955a1` und r363.3m `99a552090`.
2. App-Code: Änderungen unter `src/`, `supabase/` (auch Edge-Funktionen) oder `scripts/`, gemessen gegen die merge-base mit `99a552090`.
3. `git cherry` gegen `99a552090`.
4. Pick-Probe ohne Worktree: `git merge-tree --write-tree --merge-base=C^ 99a552090 C`. Liegt die Änderung schon im Kopf, ist das Ergebnis gleich dem Kopf-Baum.
5. Zeilen-Abgleich: hinzugefügte Zeilen eines Commits gegen dieselbe Datei im Kopf. Bei Neubauten mit gleichem Titel werden die geänderten Zeilen beider Commits verglichen.

### 8.0 Zahlen

| Status | Zahl | Bemerkung |
|---|---|---|
| (a) Prod | 156 | 142 `fix/`, 4 `integration/`, 3 `release/`, 2 `claude/`, je 1 `feat/`, `feature/`, `hotfix/`, `perf/`, `staging/` |
| (b) r363.2m / r363.3m | 21 | u. a. `perf/bundle-geteilt`, `perf/d01-fk-index`, `perf/lohn`, `perf/material`, `perf/stand-messung`, `prep/gpt-retest-p06-p10-p11`, `prep/s03-schreib-quittung` |
| kein App-Code | 1 | `fix/r32-personalakte-qm-r32` `eaaa007e3` |
| (c) Inhalt im Kopf, Nachweis Patch-ID oder Zeilen | 12 | Tabelle 8.1 |
| (c\*) Neubau in Prod belegt, Prüfer bestätigt | 3 | Tabelle 8.2 |
| **(d) verwaist** | **4** | Tabelle 8.3 (5 Namen, 2 davon auf demselben SHA) |
| in Arbeit (QCM-Lose, kein RENDU) | 10 | Tabelle 8.4 |

### 8.1 (c): Inhalt steckt in r363.3m `99a552090`

| Zweig | Kopf | Nachweis |
|---|---|---|
| `fix/egress-koepfe-gesten` | `77432af5c` | `git cherry` −1/1; merge-tree GLEICH |
| `fix/r31-css-responsive-gesamt` | `8e376e27a` | `git cherry` −12/12 (alle inhaltsgleich) |
| `fix/r32-lesen-baenke` | `56359ce33` | `git cherry` −2/2; merge-tree GLEICH |
| `fix/r355-apk-overscroll` | `ba0981fca` | `git cherry` −1/1; merge-tree GLEICH |
| `fix/r355-k3-dok` | `7cdd5abad` | `git cherry` −1/1; merge-tree GLEICH |
| `fix/r355-k3-luecke` | `fc76d0401` | `git cherry` −1/1; merge-tree GLEICH |
| `fix/w4-lesen` | `3964ebb2d` | `git cherry` −2/2 |
| `fix/stundenkonto-vertrag` | `c44003a2d` | `git cherry` −1. `3cf4ee78e` ≙ Prod `561ebd1ec` (277 geänderte Zeilen, 0 nur im Original). `75071a9ed` ≙ Prod `acb9572b7` (15/0). |
| `fix/w3-menues-taux` | `d95230acc` | ≙ Prod `fb4182995` (10/0); der Pick-Konflikt liegt nur in `LIENS-*` |
| `fix/r32-rls-felder` | `bdfd1ef55` | `git cherry` −7. `e30844191` ≙ Prod `80f08c214` (607 Zeilen, 2 nur im Original). `bdfd1ef55` ist nur ein Register-Lauf. |
| `fix/r31-kosten-inventar-backticks` | `6b0a97297` | Der Build-Fix ist gleichwertig: `styles.js:3086` im Kopf hat keine Backticks mehr im Kommentar (« auto »). |
| `fix/r355-k3-ext32` | `003ee6bb4` | Beide Rest-Commits sind Merges mit Eltern ⊂ Prod (`17a835df3`, `795670db1`). Prod nahm den Zweig auf `4210bd2f1` (r355 `54fe4bbb3`). Die Lösung in `ff565a41c` ist ein Nachzug auf einen älteren r355-Kopf, wie bei `7121997dc` (Abschnitt 3). |

### 8.2 (c\*): Neubau in Prod, Patch-ID abweichend. Ein Prüfer bestätigt, dann gilt „überholt“ nach R1.

| Zweig | Kopf | Neubau in Prod | Was noch fehlt | Besitzer |
|---|---|---|---|---|
| `fix/abwesenheit-wirkung` (I-014) | `58030daed` | `59a47408f` „R3.2 Abwesenheit: eine Wirkung für alle Türen“ (27.10. 08:25, ⊂ Prod); `src/modules/abwesenheit/wirkung.js` existiert | Die Bank `wirkung-eine-funktion-zwei-tueren.test.js` fehlt; nur 9 % der Zeilen sind wortgleich. Ein Prüfer vergleicht die Fälle (idempotent je Antrag, „krank im Urlaub“, MA-Nachricht). | K4-PRÜFER-3 |
| `fix/w2-kv3` | `f64073164` | P1 `f64073164`: Migration `20261027001100` blob-gleich in Prod (`6ee54065b`). Stufe C (`bd8a9370a`, `77c7d51d5`, `b6cc403f3`, `f4101318d`) ist neu gebaut als `kvs_*` `20261027020000`–`020700` (kv3b `6ee54065b`, Lot 5 `0f3782106`). `20261027000300` ist blob-gleich. | Abgleich der alten Nummern `000200`–`001000` mit `0200xx`, z. B. `kvs_tankbelegzuordnung` → `020600_kvs_kraftstoff`? | K3-PRÜFER-V |
| `fix/w4-rls-gesundheit` | `07e57a6c8` | `12aac7ff0` ≙ Prod `a55c9ee13` (176/1); `07e57a6c8` ≙ Prod `30144fd61` (17/0) | `ed1be3fba` (nur der Bank-Helfer `src/__tests__/w4/_ma-schreiben.js`, 68 % der Zeilen im Kopf), Pick sauber | K4-PRÜFER-3 |

### 8.3 (d) verwaist

Auf #36/#43 seit 27.10. gibt es zu keinem dieser Zweige ein Urteil.

| Zweig | Kopf | Inhalt | Nachweis „fehlt“ | merge-tree `99a552090` | Weg zurück | Besitzer |
|---|---|---|---|---|---|---|
| `fix/r32-basis-gruen` | `aa3e7651e` | Release 3.2: integration/r32 grün (3.1-Lesesperre × R3.2-Feldprojektion × W4-Rechte), mit Migration `20261028050000_r32_feldprojektion_eigen_tuer.sql` | Die Migration fehlt im Kopf (auch unter anderem Namen); 6 % der Zeilen sind im Kopf | KONFLIKT (Bänke `w4/*`, Doku) | Prüfer klärt, ob `eigen_tuer` durch spätere W4/R3.2-Migrationen ersetzt ist. Sonst Delta auf den Kopf. | Urteil: K4-PRÜFER-3. Delta: K4-RETTUNG-BAU |
| `fix/r33-modul-unterkunft-fuhrpark` = `fix/r34-material-knopf` | `f196b19c5` | R33 Material: ⇄ Transferieren ohne `schreiben.material` ausgegraut, mit Hinweis | 0 % der Zeilen im Kopf, Bank `r33-transferieren-ohne-recht-ausgegraut` fehlt. In Prod liegen nur verwandte R33-Commits (`1b4cea4f3`, `434952227`). | KONFLIKT `MaterialVerfolgung.jsx` | Urteil, danach Merge-Delta | Urteil: K3-PRÜFER-V. Delta: K4-RETTUNG-BAU |
| `fix/r34-lohn-g1` | `057e346d6` | R3.4 G1: im Nachweis ergeben die Zeilen die Summe | 1 % der Zeilen im Kopf, Bank `r34-g1-nachweis-zeilen-summieren-aufs-gesamt` fehlt | KONFLIKT `e2b-octets-ohne-kondition.test.js` | Urteil, danach Merge-Delta (nur der Bank-Konflikt) | Urteil: K4-PRÜFER-3. Delta: K4-RETTUNG-BAU |
| `fix/w2-rls-tbz-2` | `c0962fa5f` | W2: `state:tankbelegzuordnung`, ein MA ordnet nur eigene Belege zu (Migration `20261027040000_tankbeleg_zuordnung_nur_eigene`) | Die Migration fehlt; ein möglicher Nachfolger ist Prod `5b05f6a6c` (W4 RLS-Schreiben Phase 2, Anteil je Domäne in `tankbelegzuordnung`) | SAUBER | Prüfer: deckt `5b05f6a6c` die Regel ab, dann überholt. Sonst zwei Urteile und r363.4, Migration nach `121300` neu nummerieren. | K3-PRÜFER-V |

### 8.4 In Arbeit (QCM-Lose, Stand 19:15Z, kein RENDU)

Diese Zweige sind nicht verwaist. Sie haben Besitzer laut K1-INHABER-LISTE 6531341963. Die Urteile folgen nach dem RENDU: K4-PRÜFER-3 / K3-PRÜFER-V.

| Zweig | Kopf | merge-tree `99a552090` | Besitzer laut Liste |
|---|---|---|---|
| `feat/qcm-los-a2` | `ef62e4956` | KONFLIKT Manifest | K1-QCM-LOS-B |
| `feat/qcm-los-b1-up` | `422ab4df7` | KONFLIKT `LohnBereich.jsx` | K1-QCM-LOS-A |
| `feat/qcm-los-u1` | `b426bc02b` | SAUBER | K1-QCM-LOS-A |
| `feat/qcm-los-l1` | `1b31f251e` | SAUBER | K1-QCM-LOS-C |
| `feat/qcm-los-doc1` | `cfe9cf8a0` | SAUBER | – (Texte) |
| `feat/qcm-los-doc2` | `a41127391` | SAUBER | – (Glossar) |
| `feat/qcm-m1` | `03ddcdbe7` | KONFLIKT `App.jsx` | K3-QCM-1 |
| `feat/qcm-t1` | `5ad5ed3c6` | KONFLIKT `backendFlag.js` | K3-QCM-2 |
| `feat/qcm-f1` | `cf332e112` | KONFLIKT `FuhrparkWaechter.jsx`, `fuhrpark/logic.js` | K3-QCM-3 |
| `feat/qcm-g1` | `d2702ad86` | SAUBER (WIP) | – |

### 8.5 MONTAGE BITTE (Phase 2)

**Keine.** Kein neu gefundener Zweig hat zwei GRÜN.

## Verlauf
- 19:05Z K1-RETTUNG: angelegt.
  - 32 `ext/train-*` inventarisiert, 9 zerlegt.
  - 102 `ext/*` und 92 weitere Zweige seit 27.10. (ohne `fix/`, `feat/`) gegen Prod, 2m und 3m geprüft.
  - ZUORDNUNG-106 @ `2743ba275` abgeglichen, Nachtrag `17ed4581e`.
  - Kein `rettung/*`-Zweig nötig.
- 19:20Z K1-RETTUNG Phase 2: alle Präfixe seit 27.10. geprüft (1049 Köpfe).
  - Neu: 12 (c), 3 (c*), 4 (d), 10 in Arbeit.
  - Keine MONTAGE BITTE.
