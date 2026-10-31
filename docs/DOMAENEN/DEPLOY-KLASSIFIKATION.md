# Deploy-Klassifikation der Schreibwege (Explore auf rel363s = Prod 4e04d8064), erhalten 31.10. 09:40Z

Pfade relativ zu `src/`.

## Gesamtbild

- **Fast alles ist Klasse A**, d. h. der ganze KV-Wert wird geschrieben. Das gilt auch für Familien mit einer Zeile je Schlüssel (plan:week:x, chat:konv:id, file:id, geo:x): Auch dort wird der ganze Wert dieser Zeile geschrieben.
- **Prod-Schalter (read_from):**
  - Es gibt keine `<d>:cas`-Schalter. Das Eintrag-CAS ist also überall AUS.
  - verlauf = dual, chat = kv, planung = tables, notifications = tables, notifications:kv = aus, lohn = tables, verwaltung = tables.
  - v2:write_to liegt in localStorage, Standard aus. Die dualW-Kopien zählen deshalb faktisch als Klasse A.

## Zentrale Kette

1. `sSet` (lib/storage.js:769) → Ausstand/Outbox (ausstandMerken; Replay :1367, :2297, :2348) → seriellSchreiben → Dispatch :807.
2. Dann `window.storage.set` / `setTeil` / `setMitEntfernen` → supabase.js `SUPABASE_SPEICHER.set` :350–423.
   - REST-CAS `eq(version)` :396, insert :409, upsert :419.
3. Bei eigen-Lesung: `eigenSchreiben` (:353, lib/kvEigen.js:117).

## Vorhandener Domänen-Haken

- Ort: supabase.js:995–1032 („EXT Domänen E“).
- `eintragSpec(key)` (lib/kvEintraege.js:16–25). Die SPEC enthält nur state:dossiers, plan:praesenz:* und state:lohnsaetze.
- Gate `casJeEintrag` = read_from["<d>:cas"]="eintrag" (data/backendFlag.js:282).
- Der Diff geht an rpc `kv_eintraege_setzen` (Mig. 20261031070100). Er landet aber **in der KV-Zeile**, nicht in der Entitätstabelle. Die Tabelle füllt erst der Spiegel trg_95.
- Dieselbe Idee steckt fest verdrahtet in `dokument_setzen` (DOK_TEIL_SCHLUESSEL, supabase.js:807).
- **Für das Ziel „eigene Zeile“ reicht das nicht:** Die Tür muss die Entitätstabelle schreiben, und die KV-Kopie folgt serverseitig.

## Familie | Klasse | Schreibstellen | vorhandene Zeilen-Tür

- **eventlog**
  - Klasse: A bei kv, C bei dual (**Prod**), B bei tables.
  - Schreibstellen: lib/verlauf.js:474/650/723, Dispatch :426–452.
  - Tür: rpc `verlauf_anhaengen` (lib/verlaufTabelle.js:76) → event_log.
- **eventlog_stand**
  - Klasse: A (außer wenn stand.server gesetzt ist).
  - Schreibstellen: lib/verlauf.js:414, lib/backup.js:1416.
  - Tür: Server-Trigger `eventlog_stand_setzen` (20261030390100).
- **eventlog_archiv*, archiv_tag_*, archiv_stand, eventlog_tag_***
  - Klasse: A, keine Tür.
  - Schreibstellen: lib/verlauf.js:520/710/715/721, lib/backup.js:1399–1416.
- **dispoprofiles**: A. legacy/App.jsx:2207.
- **notifv2**
  - Klasse: C (tables) bzw. B (kv=aus, **Prod**).
  - Schreibstellen: notifications/repository.js:849/932/745/790, lib/baustelleCascade.js:1717.
  - Tür: `glocke_senden` / `glocke_zurueckziehen`.
- **notifstatus**
  - Klasse: C.
  - Schreibstellen: notifications/repository.js:372/438/1426.
  - Tür: `glocke_lesestand`. Der Hinweis-Status bleibt in der KV.
- **dokumente**
  - Klasse: B-artig. Die Fiche geht per `dokument_setzen` in die KV-Zeile, Rückfall auf A.
  - Schreibstellen: lib/dokument/ablage.js:586/634/659 (+20).
  - Türen: `dokument_setzen`, `dokumente_entfernen`, `app_state_setzen_mit_entfernen`.
- **lohnsaetze**
  - Klasse: C (lohn=tables). Zuerst `lohnsatz_schreiben`, dann der KV-Block.
  - Schreibstellen: lib/lohnsaetze.js:580, lohn/repository.js:736.
- **dossiers**
  - Klasse: A.
  - Schreibstellen: smart/dossierRepository.js:114/132/161.
  - Tür: nur `kv_eintraege_setzen` (AUS).
- **app:stammdaten**
  - Klasse: C (verwaltung=tables). Zuerst `stammdaten_fiche_schreiben`, dann der KV-Block.
  - Schreibstellen: lib/lohnsaetze.js:649/668, verwaltung/funktionenRepository.js:129/200/243, lib/baustelleCascade.js:1689.
- **plan:praesenz:***
  - Klasse: A.
  - Schreibstellen: data/repositories/planung.js:1072/1099.
  - Tür: nur `kv_eintraege_setzen` (AUS).
- **plan:week:***
  - Klasse: C (planung=tables). Zuerst `plan_woche_schreiben`, dann eine ganze kvKopie.
  - Schreibstellen: planung.js:862–867, :559–563, Outbox :1134.
- **plan:index**: A. planung.js:199.
- **kaskade_journal**: A. lib/kaskade-journal.js:147/150.
- **verwaltung**
  - Klasse: A, 46 Stellen.
  - Schreibstellen: verwaltung/repository.js:127/555/622.
  - dualW-Tür: tUpsert dokument_typen/schulungen.
- **sentinelle**: A. lib/sentinelle.js:59.
- **personalakte**: A. verwaltung/repository.js:553/848/987.
- **fuhrpark**
  - Klasse: A.
  - Schreibstellen: fuhrpark/repository.js:267/329/429.
  - dualW: upsert fahrzeuge :1571, rpc befaehigung_fuehrerschein_setzen :1811.
- **zeitbefunde**: A. zeitbefund/repository.js:220/1336, zeitbefund/namenUmhaengen.js:58.
- **material**: A. material/repository.js:433/503 (Wrapper :3051), material/baustellenQr.js:54.
- **conf2**
  - Klasse: A.
  - Schreibstellen: bestaetigung/repository.js:198/254/427.
  - dualW: `schicht_bestaetigen` / `woche_bestaetigen` (:311/320).
- **conf**: A. legacy/App.jsx:1963.
- **unterkunft_entscheidungen**: A. unterkunft/repository.js:1890/2187.
- **unterkunft**: A. unterkunft/repository.js:127/141/190, unterkunft/aufenthaltEntfernen.js:38.
- **unterkunft:elmarke**: A. unterkunft/elMarke.js:99/113.
- **ist**: A. legacy/App.jsx:2060, zeitbefund/repository.js:248/274/293.
- **baustelle_delete_audit**: A. lib/baustelleCascade.js:2173.
- **anwesen**: A. legacy/App.jsx:2093/2169.
- **warueck**: A. bestaetigung/repository.js:650/745/798.
- **hinweise**: A. legacy/App.jsx:1952/1509.
- **msgs**: A. legacy/App.jsx:1965 (planSenden.js:216).
- **elkontrolle**: A. durchfuehrung/kontrolle.js:187/216.
- **verf**: A. legacy/App.jsx:2061.
- **ln**
  - Klasse: A.
  - Schreibstellen: ln/repository.js:165/197, ln/managementRepository.js:103.
  - dualW: `ln_einreichen`, `ln_pruefen`, `ln_zuordnung_*`.
- **qualis**: A. verwaltung/repository.js:85/91.
- **wa**: A. legacy/App.jsx:1964.
- **fileindex**: A. lib/files.js:78/125.
- **dokumentationen**: A. dokumentation/repository.js:1166/1178.
- **lohnkonfig**
  - Klasse: A.
  - Schreibstellen: lohn/repository.js:91/996/1016.
  - dualW: app_config lohn_konfig.
- **koordination**: A. koordination/repository.js:364/489/612.
- **lohnkosten**: A. statistik/lohnkosten.js:181.
- **fuelreq**
  - Klasse: A.
  - Schreibstellen: kraftstoff/repository.js:636/758/879.
  - dualW: `kraftstoff_anfrage_einreichen`, `tankbeleg_einreichen`.
- **psaq**: A. legacy/App.jsx:2082.
- **antraege**: A. legacy/App.jsx:1950, abwesenheit/repository.js:82.
- **erinner**: A. bestaetigung/repository.js:716/1055.
- **akten**: A. projekte/repository.js:117/158/215.
- **sonstige_antraege**: A. antraege/repository.js:212/397/461.
- **chat:konv:***
  - Klasse: A bei chat=kv (**Prod**), B bei tables.
  - Schreibstellen bei tables: nachrichten insert/update (chat/repository.js:692/751/772/798).
  - Archiv und Remap schreiben immer A.
- **chatindex**: A. chat/repository.js:247/1433.
- **datencenter**: A. datencenter/repository.js:114/364.
- **file:*/foto:***: A, eine Zeile je id, plus Bucket bei dual. lib/files.js:28/113.
- **geo/geoadr/route**: A, eine Zeile je Schlüssel. lib/geo.js:43.
- **notation**: A. notation/repository.js:233/251/291.
- **smart-bilanz**: A. smart/bilanzRepository.js:57/66.
- **durchfuehrung**: A. durchfuehrung/repository.js:315/587/627.
- **fuelwk**: A. legacy/App.jsx:1975.
- **lnanfragen**: A. ln/anfrageRepository.js:88/135/158.
- **tankbelegzuordnung**: A. kraftstoff/repository.js:3083/3189.
- **dokumentregister(_zeiger)**: A. datencenter/registerRepository.js:241/277/320/371/398/432.
- **bareme**: A. einsatzsteuerung/repository.js:115/124.
- **nachweis**: A. lohn/components/NachweisTab.jsx:167.
- **unterkunft_entscheidung_regeln**: A. unterkunft/repository.js:2292/2302.
- **planungsfaelle**: A. bestaetigung/repository.js:877/946.
- **lohnkonditionen**: A. lohn/repository.js:856/906.
- **rechnungzuordnung**: A. ln/rechnungRepository.js:215/267/316.
- **rechnreg**: A. legacy/App.jsx:1987.
- **app:ui**: A. legacy/App.jsx:2251.

## Weitere A-Familien, nicht in der Prod-Liste (leer oder noch nicht angelegt)

- statistik* (statistik/repository.js; dualW kosten_positionen)
- anschlaege, anschlag_lesungen, brett, brettack
- fahrgemeinschaft* (6 Schlüssel)
- steuerfaelle, distanzmatrix, ketten, lehren
- buero, bueroabschluss, buerokonfig, monatsabschluss
- lohn, lohnabschluss, abschluss, lohnfreigabe, lohnklaerung, lohnsonderfall, lohnexporte, azkkorrektur, azkeinstellungen
- finanzen, dispomsgs, showroom
- projekte, nachtraege, kundenkataloge, qm_freigaben, nichtkonformitaeten, nachfassen, auditmappen
- baustellenfotos(+papierkorb), dateien_status, dateien_archiv, dokumentkatalog, dokumentation_regeln, ln_postfach, lnklaerung, sakrakanal, erloeszuordnung, aufgabenerinnerung(-zurueck), woerterbuch
- unterkunft_regeln, unterkunft_vertraege, unterkunft_zahlungen, unterkunft_zuordnungen
- admin_reset_audit, backup:*, demo:*

## Querschreiber (jedes Los muss sie mitziehen, sonst schreiben sie weiter den Blob)

- lib/baustelleCascade.js:1117/739/1982 (Baustellen-Löschkaskade über ~40 Schlüssel)
- lib/backup.js:1023, 1103–1140 (Restore/Werksreset)
- modules/demo/global.js:172–245
- lib/duplikationSchreiben.js:28
- lib/dokument/loeschGeste.js:26–72
- EIGEN_SCHLUESSEL (lib/kvEigen.js:24–36). `app_state_eigen_schreiben` schickt den ganzen Wert, der Server mischt.

## Doku

- KV-PLAN.md:12–24 (Gabarit; Étape 6 Z.24, 7 Tage ohne Abweichung) und Z.113–124 (offene Punkte).
- docs/MUSTER-CAS-JE-EINTRAG.md, docs/EXT-DOMAENEN-EF.md, docs/schalter/verlauf-nur-insert.md.
- data/quellenRegister.js, data/kvLeseQuellen.js.

## Abnahmekriterium je Domäne (Deploy)

1. grep: 0 sSet/set auf den Schlüssel außerhalb der Tür. Kaskade und Backup zählen mit.
2. PGlite: 2 Geräte gleichzeitig → 0 Kollision, 0 Verlust.
3. Staging: Parität 0 + Sweep 15/15.
4. Prod: 24 h `system.ausstand_*` für den Schlüssel = 0.
