# ChatGPT-Audit 26.10 · Stand der 39 Befunde auf r363 (`ad11ace5f`, Prod) · 30.10.2026

Auftrag: Koordinator #20 6517875601, Punkt 1 (K3-GPT-STAND). Nur gelesen, kein Code geändert.

**Ergebnis: erledigt 25 · teilweise 13 · offen 1.**

Quelle der Befunde: `ext/audit-abgleich@d735e3a4e` `BEFUNDE-39.txt` (39 „Preuve“-Blöcke; die
ältere Fassung `c4baaf673` hat nur 36). Zuordnung der IDs nach der Reihenfolge der Blöcke:
A01–A04, P01–P21, S01–S04, M01–M04, D01–D03, E01, O01, O02 (wie EXT-29 #38 6479054618 und
K3-AUDIT #38 6482022365). Frühere Stände: EXT-29 (#38 6478972041), EXT-30/31 (`docs/AUTOPILOT/R355/`),
EXT-32-RENDU, EXT-33-STATUS (dieser Ordner).

Alle Zweige, die diese Berichte als „noch nicht im Train“ führten, liegen in r363:
`fix/r355-audit-sicherheit@9aa049c5c` (S03), `fix/r355-p11-tables@17a835df3` (P08/P10/P11/P14/P15a),
`fix/r355-boot@84f16bd0d` und `fix/r355-ma-boot@8c4caa491` (P17/P20, MA-Weg), EXT-28 B1
`4eeef5384` (P09-Rechte) — `git merge-base --is-ancestor <sha> ad11ace5f` für alle: ja.

## Läufe auf `ad11ace5f` (lokal, PGlite, ohne Staging/Prod)

| Lauf | Ergebnis |
|---|---|
| `npm run test:db` | **818 Zusicherungen, 818 grün, EXIT=0** (EXT-33 nannte 791 / 815 auf älteren Köpfen) |
| `node scripts/db-manifest.mjs vergleich` (ohne `--live`) | **0 Abweichungen, EXIT=0** (2115 akzeptiert) |
| `npx vitest run` mit 19 Audit-Bänken (Liste unten) | **19 Dateien, 169 Tests grün, EXIT=0** |
| `npm run build` | EXIT=0 · `dist/assets` 106 Dateien · `geteilt-*.js` 1 165 206 B gz |

Bänke des vitest-Laufs: `ext33-a04-backend-wechsel`, `ext33-s02-lesen-schreibt-nie`,
`ext33-s03-schreib-quittung`, `ext33-messung-nur-lesend`, `r355/ext31-p04-unbekannt-nur-domaene`,
`r355/ext31-p06-outbox-idb`, `ext32-p08-namen-ohne-blob`, `ext32-p10-p11-bilanz-am-server`,
`ext32-p14-liste-seitenzaehlung`, `ext32-p15a-eventlog-stand-server`, `r355-ma-schlank-weiche`,
`w2-p02-p13-*`, `w2-dokumente-p05-p09`, `w2-p12-*`, `w2-p13-*`, `w2-p16-*`,
`r35-planfolger-auf-koepfen`, `r355-archiv-auf-abruf`, `w2-datenschicht`.

## Tabelle

| ID | Kern | Status r363 | Beleg | was fehlt |
|---|---|---|---|---|
| A01 | interne SQL-Helfer für `authenticated` ausführbar | **erledigt** | Migr. `20261026100000_a01_*` · test:db „A01 — helpers internes fermés“ (agg_ma_stunden_delta, agg_kosten_baustelle_delta, zuweisung_antwort_anwenden, log_event, partitionen … refusé) | — (36 RLS-Prädikate/RPCs bewusst offen, Inventar EXT-33) |
| A02 | konfig/backfill prüfen `aktiv` nicht | **erledigt** (Code) | Wache `supabase/functions/konfig/index.ts:47`, `backfill/index.ts:109` (`prof?.aktiv !== false`; Lesung `:42` / `:104`) · `d26c57a48` | Edge-Deploy-Stand auf Prod nicht gelesen |
| A03 | Mehrrollen-Vertrag uneinheitlich | **erledigt** | Migr. `20261026200600_a03_*` · test:db „A03 — rôles additionnés“ | — |
| A04 | QueryClient nicht nach Identität getrennt | **erledigt** | `src/data/queryClient.js:63` `cacheQuelle` + `cacheIdentitaet`, `src/AuthGate.jsx:10` · Bank `ext33-a04-backend-wechsel` | — |
| P01 | planFolger liest `state:dokumente` je Aufruf (P×B) | **erledigt** | `af9fd08f6`, `698f84af8`, r363 `2c1680ab3` (planfolger-laden-keine-version) · Bank `r35-planfolger-auf-koepfen` | — |
| P02 | Kraftstoff-Nachführung sammelt 16 Quellen | **erledigt** | `540415b60` · Bank `w2-p02-p13-nur-die-noetigen-quellen` (16 → 1 Quelle) | — |
| P03 | Rattrapage seriell, ohne Sperre | **teilweise** | `5cbcf29a6`, `refreshLauf.js` einzelLauf/leseBuendel · Bank `w2-datenschicht` „P03“ | Konzept „Cursor/Version, Fenster, Lose“ nicht gebaut (EXT-31: „nicht Teil dieses Loses“); Boot-Wellen siehe P17 |
| P04 | unbekannter Echtzeit-Schlüssel → globale Invalidierung | **erledigt** | `src/lib/echtzeitAbgleich.js:238-249` (unbekannt → nur Familie oder nichts; `alle:true` nur bei `tout`) · Bank `r355/ext31-p04-unbekannt-nur-domaene` (45 → 1/0) | — |
| P05 | Dispo-Badge parst den ganzen Katalog | **erledigt** | `93c58d5fe`, `ee7761049` · Bank `w2-dokumente-p05-p09` | — |
| P06 | Outbox als globales JSON in localStorage | **teilweise** | `src/lib/outboxIdb.js:30`, `src/lib/storage.js:919` · Bank `r355/ext31-p06-outbox-idb` (9/9) | Schalter `v2:outbox_idb` **AUS**; Staging-Retest (Entscheid F3) und Schalter-Entscheid fehlen |
| P07 | sSeriell-Reprise legt Datei neu ab | **erledigt** | `ablage.js` `dateiId` je Geste · Bank `w2-dokumente-p05-p09` „P07“ | — |
| P08 | ganzer Blob nur für den Namen | **erledigt** | Migr. `20261030390000_ext32_datei_meta.sql` (`0641a9249`), Rückfall W2 · Bank `ext32-p08-namen-ohne-blob` | — |
| P09 | saveFile liest Binär zurück, Data-URL im KV | **teilweise** | `src/lib/files.js:31` (Kopf statt Binär, W2) · Objekt-Storage `src/lib/dateienSpeicher.js` hinter `app_config.read_from.dateien` · Bucket-Recht Migr. `20261030360100` | Objekt-Storage standardmäßig AUS, `file:`-Bestand nicht migriert, Prod-Stand des Schalters nicht gelesen |
| P10 | Chat-Posteingang liest ganze Fäden | **teilweise** | Migr. `20261030390200_ext32_chat_faden_bilanz.sql`, `src/modules/chat/repository.js:1557` · Bank `ext32-p10-p11-bilanz-am-server` | Schalter `read_from["chat:bilanz"]` **AUS**; Staging-Retest, Offline-Spiegel-Abweichung (EXT-32) entscheiden |
| P11 | Unread-Badge liest die Fäden | **teilweise** | dieselbe RPC + Migr. `20261030391000_ext38_chat_ungelesen_tabellen.sql` (EXT-38) · Bank wie P10 | wie P10 (gleicher Schalter) |
| P12 | Statistik/Lohn lesen Verwaltung doppelt | **erledigt** | `5f7516042` · Bank `w2-p12-die-quelle-hat-einen-cache` | — |
| P13 | Datencenter lädt 16 Quellen je Signal | **erledigt** | W2-SAMMLER `540415b60` · Bank `w2-p13-eine-quelle-liest-sich-allein` | — |
| P14 | Notifications-Liste liest die ganze Sammlung | **teilweise** | `src/modules/notifications/repository.js:1178` (`count:"exact"`, Folgeseiten parallel) · Bank `ext32-p14-liste-seitenzaehlung` | Liste holt weiter **alle** Seiten (nur parallel); Konzept „Zähler + paginierte Liste mit Cursor“ fehlt |
| P15 | Journal: lesen und neu schreiben je Ereignis | **teilweise** | P15a Trigger Migr. `20261030390100` (3 → 2 Req.) · append-only `facbf3e46`, `src/lib/verlaufTabelle.js:42` `verlaufModus()` · Bank `ext32-p15a-eventlog-stand-server` | Modus `kv/dual/tables` je Welt: Prod-Wert nicht gelesen; Umzug VERLAUF (P15b) nicht abgeschlossen |
| P16 | Verlauf-Aufrufer ohne Zeitraum | **erledigt** | `a5d11f685`, `f89fd11ff` · Bank `w2-p16-das-archiv-liest-gezielt` | — |
| P17 | Boot-Barrieren (States, Fenster, Archive) | **teilweise** | `src/data/repositories/planung.js:62` `archive_auf_abruf` (AUS) · `src/lib/maSchlank.js:29` (nur Staging) · `docs/PERF-BOOT-MESSUNG.md` (r361 `cf970d9e9`): 15/16 Rollen < 5 s lokal, `mitarbeiter`/390 px 5100 ms | Kern je Profil fehlt; Archive und MA-Weg auf Prod AUS; Ziel ≤ 3 s warm / ≤ 5 s kalt nicht belegt; Prod-Messung fehlt |
| P18 | CSS-String im Eingangs-Bundle | **teilweise** | Build entfernt Kommentare (`scripts/lib/css-kommentare.mjs`); `src/styles.js` = 1 477 779 B · Build `geteilt` 1 165 206 B gz | nicht je Domäne geladen, nicht minifiziert; Abnahme am gemessenen Paket |
| P19 | i18n-Dictionary 5,6 MB | **erledigt** | WP4 `15552a9bc` (nur Deutsch) | — |
| P20 | registerNachfuehrung sofort im Bootstrap | **offen** | `src/main.jsx:164` importiert und startet `registerNachfuehrerStarten` beim Start | Produzenten an die Nutzungsorte verlegen, Graph messen |
| P21 | PlanEdit/Suche rechnen alles neu | **erledigt** | `f4ece9234` · Bank `src/lib/__tests__/w2-p17-p21-boot-und-loupe.test.js` | — |
| S01 | Quellenmatrix je Domäne/Operation | **erledigt** | `23e20cbad`, `02e2fad98` (`src/data/quellenRegister.js`) | — |
| S02 | Lesen löst Schreiben aus | **erledigt** | `src/data/quellenRegister.js:16,84` `abgleichBeimLesen` · `01715c608` · Bank `ext33-s02-lesen-schreibt-nie` | — |
| S03 | Timeouts / Schreib-Intention mit Quittung | **teilweise** | AbortSignal im Train · Migr. `20261030400100_ext33_s03_schreib_quittung.sql`, `src/lib/storage.js:2566-2580` · test:db „EXT-33 S03“ · Bank `ext33-s03-schreib-quittung` | Schalter `v2:schreib_quittung` **AUS**; Staging-Test (CORS des Headers, Quittung, Wache, 16 Rollen) + Runbook fehlen |
| S04 | aktive Tabellenzeilen ohne KV-Fiche | **erledigt** | `ca84e4c5d`, `62a927360`, `8732ddcbd` (Datenkorrektur 27.10.) | — |
| M01 | Migrationsreihenfolge / Rekonstruktion | **erledigt** | `scripts/lib/migrations-bootstrap.mjs`, `docs/DB-BOOTSTRAP.md` · test:db 818/818 | — |
| M02 | Manifest der effektiven Rechte | **erledigt** | `scripts/db-manifest.mjs` vergleich 0 Abweichungen | — |
| M03 | 4 rote Kraftstoff-Zusicherungen | **erledigt** | `e0048aab1` · test:db 818/818 | — |
| M04 | Fixture ≠ Produktions-Grundlage | **teilweise** | `scripts/ext33-messung-m04-d01.mjs` (nur lesend) · Bank `ext33-messung-nur-lesend` | Messlauf auf Staging fehlt; danach Fixture angleichen (db-manifest-Vergleich, ohne echte Daten) |
| D01 | Advisors: FK-Indizes, Policies | **teilweise** | `9fa695d49`, test:db „D01 — app_state_praefix_lesen“ · Mess-Skript wie M04 | 297 FK ohne Index / doppelte Policies: nur mit EXPLAIN vorher/nachher, neue Migration |
| D02 | n_live_tup vs. reltuples | **erledigt** (keine Maßnahme) | vom Audit selbst zurückgezogen | — |
| D03 | Views ohne Filter (urlaub_stand, notation_regeln_stand) | **erledigt** | Migr. `20261026200000_d03_*` (beide Views) · test:db „D03 — vues“ | — |
| E01 | Backfill: halber Stand nach Abbruch | **erledigt** | Migr. `20261030400000_ext33_e01_*`, r362 `20261031099400_backfill_woche_sicher.sql` (`12282c3af`), `supabase/functions/backfill/index.ts:293-298` · test:db „EXT-33 E01“ | Edge-Deploy-Stand auf Prod nicht gelesen |
| O01 | Service Worker: Cache/Netz, Asset-Grenze | **teilweise** | `public/sw.js:322-362` (gehashte Dateien cache-first, HTML Netz mit Frist) · `public/sw.js:38` `MAX_ASSETS = 120`, Build r363: 106 Assets | keine Bank prüft Assets ≤ `MAX_ASSETS`; ein Bundle-Split kann die Grenze reißen |
| O02 | AuthGate: getSession ohne Frist | **erledigt** | `src/lib/sitzung-erstlesung.js`, `src/AuthGate.jsx:393` (`sitzungsLeser` mit `sitzungWartefrist`) | — |

## Restliste (offen 1, teilweise 13)

Schwere: hoch = Sicherheit/Datenverlust oder Kern-Geschwindigkeit; mittel = messbare Last; niedrig = Absicherung.
Aufwand: S < ½ Tag, M ≈ 1 Tag, L > 1 Tag.

| ID | Status | Schwere | Aufwand | Agent | Rest in einer Zeile |
|---|---|---|---|---|---|
| S03 | teilweise | hoch | M | K3-GPT-S03 | Schalter `v2:schreib_quittung` auf Staging mit Deploy testen (CORS, Quittung, Wache, 16 Rollen), Runbook mit Rollback; Prod nur mit OK des Inhabers |
| M04 | teilweise | mittel | M | K3-GPT-M04-D01 | Mess-Skript lesend auf Staging, dann Fixture an Prod-Schemata/Rechte angleichen (db-manifest + Bank) |
| D01 | teilweise | mittel | M | K3-GPT-M04-D01 | aus 297 FK / doppelten Policies nur das mit EXPLAIN-Gewinn, als neue Migration |
| P17 | teilweise | hoch | L | K4-GPT-PERF-STAND (Messung) + K4-GPT-PERF-WELLE | 16 Rollen kalt **und warm**, 390 px/Desktop gegen ≤ 3 s warm / ≤ 5 s kalt; Agenten messen nur lokal und auf Staging, Prod misst der Deploy oder der Inhaber. `PERF-BOOT-MESSUNG.md` misst nur kalt (`mitarbeiter`/390 5100 ms lokal), warm ist ungemessen. Kern je Profil, weniger Wellen |
| P03 | teilweise | mittel | M | K4-GPT-PERF-WELLE | Rattrapage nach Cursor/Version statt ganzer Köpfe (Köpfe nur als Delta) |
| P09 | teilweise | mittel | L | neu (eigener Lauf; nicht PERF-D2, die bleibt bei `state:dokumente`) | Binärdateien `file:` (22 Schlüssel, 8,87 MB) in den Objekt-Storage migrieren, mit Parität, Sicherung und Rückweg; Schalter `read_from.dateien` erst nach Staging-Retest |
| P18 | teilweise | hoch | L | K4-GPT-PERF-BUNDLE | Palette/Tokens von der Feuille trennen, CSS minifizieren, `styles.js` (1,48 MB Quelle) und `geteilt` (1 165 206 B gz) je Domäne/Rolle laden; Sichtprüfung |
| P20 | offen | mittel | M | K4-GPT-PERF-BUNDLE | erst messen (Netz und Graph beim Boot, inkl. der 128 direkten App-Imports), dann verlegen: `src/main.jsx:164` startet `registerNachfuehrung` per dynamischem `import()` sofort beim Boot → Start an die Nutzungsorte, leichter Hörer erst nach der Sitzung (aus P02) |
| O01 | teilweise | niedrig | S | K4-GPT-PERF-BUNDLE | Bank „Build-Assets ≤ `MAX_ASSETS`“ (heute 106/120) vor jedem Split |
| P06 | teilweise | mittel | S | neu | Staging-Retest `v2:outbox_idb` (Chromium + Telefon), dann Schalter-Entscheid |
| P10 | teilweise | mittel | S | neu | Staging-Retest `chat:bilanz` = server (16 Rollen), Abweichung Offline-Spiegel entscheiden |
| P11 | teilweise | mittel | S | neu | mit P10 (gleicher Schalter, tables-Weg EXT-38) |
| P14 | teilweise | niedrig | M | neu | Notifications-Liste paginiert mit Cursor statt alle Seiten parallel |
| P15 | teilweise | mittel | M | neu | Prod-Wert `verlaufModus` lesend feststellen; Umzug VERLAUF (dual → tables) abschließen |

Für den Deploy: A02 und E01 sind nur im Code erledigt; der Edge-Deploy von konfig/backfill auf Prod gehört in die Deploy-Auflagen.

Korrektur 30.10 nach den Urteilen K3-PRÜFER-D (#36 6518182322, GRÜN) und K4-PRÜFER-Z2 (#43 6518420296, GRÜN mit Auflagen 1–4): P09-Zuordnung, P20/P17/P18-Restzeilen, P21-Bank, A02-Zeilen, Deploy-Auflage A02/E01. Keine Einstufung geändert.

Nicht geprüft (Grenze dieses Standes): Prod- und Staging-Werte der Schalter, Edge-Deploy-Stand von
konfig/backfill, Prod-Messung der Ladezeit. Nur lokale Läufe auf `ad11ace5f`.
