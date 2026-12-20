# Schalter `zwilling:katalog_1204` — Der Katalog des Zwillings auf dem Stand vom 04.12 (Los T13)

04.12.2026, M10 (Los T13, Branche `m10/zw-katalog-qe-1204`, Basis `m3/train13-1204` @05c911c11).
Schlüssel **nur Client** (`read_from`), Standard AUS (Schlüssel fehlt). Nur « an » schaltet ein (`schalterAn`).
**Keine Migration**, nichts in der Datenbank, keine Zeile in `ETAT-CIBLE.json` (kein Server liest den Schlüssel).

## Die Lücke
`src/lib/zwilling/katalog.js` las nur `katalogModelle.gen.json` (Export Prod, lesend, 28.11: 48 Abläufe, 227 Schritte). Seitdem hat
die Fiche Q-E (`20261202000100_netz_qe_saisie`, Geste einmal in der Prod gemacht) **5 Abläufe** angelegt (`ausschreibung_angebot`,
`qm_jahresbewertung`, `steuer_finanzamt`, `altfall_klaerung`, `projekt_wochenstatus`) und an **3 Abläufe** einen letzten Schritt
gehängt (neue Version: `neue_baustelle` #7, `jahresabschluss` #6, `nichtkonformitaet` #5). Sie fehlten dem Katalog — und damit
dem Lernen (L), der Entlastung und den Schutzregeln im Client.

## Das neue Abbild (ohne Prod zu lesen)
`src/lib/zwilling/katalogModelle-1204.gen.json`: der Export vom 28.11 in PGlite gesetzt (vor der ersten Migration vom 28.11), alle
späteren Migrationen darüber gespielt, dann die Geste Q-E (`netz_qe_saisie_1202()`, Konto der Leitung), wieder in der Form des
Exports gelesen und mit **derselben Funktion** reduziert (gleiche Felder: Ids, Version, Fristen, Funktionen; kein Titel, kein Name,
keine Lohndaten). Herkunft in `_quelle`. 53 Abläufe, 251 Schritte, 17 Funktionen (unverändert).
- `node scripts/netz-katalog-generieren.mjs --rejeu-1204 [<export-28.11.json>]` schreibt es; `… --pruefen`: Code 1, wenn veraltet.
  Ohne Datei wird die Basis aus dem Depot rekonstruiert (gleiches Ergebnis, Bank ②/④).
- Der alte Aufruf `node scripts/netz-katalog-generieren.mjs <export.json> [--pruefen]` gibt **dieselben Bytes** wie gestern.

**Inventar** der Migrationen ab 28.11, die Abläufe, Schritte oder Funktionen schreiben (oder ihre Pforte), in
`scripts/lib/netz-katalog-rejeu.mjs` (`INVENTAR`): 20261128140000 und 20261128900100 (Pforte `tagesbericht_ablauf_schreiben`,
keine Daten), 20261202000100 (Geste Q-E, nachgespielt), 20261203100000 (`netz_reglage_schreiben` = « Übernehmen » der App:
**nicht gelesen**).

## AN / AUS
- **AN**: `katalogEintrag`, `katalogSchritte`, `katalogKette`, `katalogVerknuepfungen`, `katalogPruefen`, `katalogAktuell` lesen das
  Abbild vom 04.12 (einmal beim ersten Lesen gebaut). Die 24 neuen Schritte tragen die Schutzklassen des Servers
  (`netz_schutz_klassen`, `netz_reglage_schutz`, `netz_motor_schutz`): Geld / Lohn ≤ 1.
- **AUS** (fehlt, « aus », « AN », jedes andere Wort): das Abbild vom 28.11, **Byte für Byte** (Bank `-aus`). Die Konstanten
  `KATALOG`, `KATALOG_GEMEINSAM`, `KATALOG_FUSION_IDS` bleiben in beiden Zuständen die vom 28.11.

## Was nicht bekannt ist
Abläufe, die in der Prod nach dem 28.11 per « Übernehmen » geändert wurden: **nicht gelesen**. Prüfung durch M3 (lesend):
`psql "<prod>" -X -q -A -t -v ON_ERROR_STOP=1 -f scripts/netz-katalog-export-prod.sql > ablaeufe-prod-JJMM.json`, dann
`node scripts/netz-katalog-generieren.mjs --1204 ablaeufe-prod-JJMM.json --pruefen` (Code 1 + Liste der Ids, wenn verschieden).

## Zurück
Schlüssel AUS (beim nächsten Lesen der Karte). Nichts in der Datenbank.

## Bänke
`src/lib/zwilling/__tests__/zwilling-katalog-1204-aus.test.js` (md5 gegen die Basis 05c911c11),
`zwilling-katalog-1204-an.test.js`, `zwilling-katalog-1204-pglite.test.js` (Inventar, Rekonstruktion, Nachspielen, `--pruefen`,
Schutz Client = Server, Befehl von M3 im PGlite gespielt).
