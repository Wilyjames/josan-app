# BAUPLAN — Umzug Domäne für Domäne (U-Lose, Phase-1-Vorschlag)

- **Stand:** 2026-10-31T09:43:31Z · **Basis:** origin/ext/train-r363.5 (6da8927e0) · **Autor:** K1-DOMAENEN
- **Inhaber-Ziel (#43):** jede Domäne ihre eigene Zeile, kein Kollisionsproblem — nie wieder.
- **Kernhebel:** Spiegel+Lesen stehen (Parität 0 in 114/115). Es fehlt überall die **Schreib-Tür pro Zeile** und der Stopp des Client-KV-Schreibens. Der vorhandene Haken `kv_eintraege_setzen` schreibt in die KV-Zeile, **nicht** in die Entitätstabelle → muss erweitert werden (Tür schreibt Entitätstabelle, KV-Kopie folgt serverseitig).

## Bauschritte je U-Los (einheitlich)
1. Zeilen-Schreib-Tür (RPC/Upsert auf die Entitätstabelle, eine Zeile je Einheit/`teil`); Server pflegt die KV-Kopie im Übergang.
2. Eintrag-CAS einschalten (`read_from["<d>:cas"]="eintrag"`) — heute überall AUS.
3. Alle Schreibstellen **und Querschreiber** der Keys auf die Tür umbiegen (sonst schreiben Kaskade/Backup/Demo weiter den Blob).
4. Kollisionsbank (PGlite, 2 Geräte): verschiedene Zeilen → beide bleiben; dieselbe Zeile → kein Verlust, Konflikt erkannt.
5. Migration: Vorschau → Sicherung → Umschreiben → Zählungsabgleich (Stopp bei Abweichung) → Rücksprung-Schalter; Lesen erst nach Paritätsbeweis auf tables.
6. Abnahme (Deploy): 0 sSet außerhalb der Tür (grep, inkl. Kaskade/Backup) · PGlite 0/0 · Staging Parität 0 + Sweep 15/15 · Prod 24h ausstand_*=0.

## Globale Querschreiber (jedes Los prüft & zieht die relevanten mit)
- lib/baustelleCascade.js:1117/739/1982 — Löschkaskade über ~40 Schlüssel
- lib/backup.js:1023/1103-1140 — Restore/Werksreset (+ eventlog_stand:1416, eventlog_archiv:1399-1416)
- modules/demo/global.js:172-245 — Demo laden (material/koordination/notation/anschlaege/fuhrpark)
- lib/duplikationSchreiben.js:28
- lib/dokument/loeschGeste.js:26-72
- lib/kvEigen.js:24-36 EIGEN_SCHLUESSEL — app_state_eigen_schreiben schickt ganzen Wert, Server mischt

## Lose (Reihenfolge nach Kollisionslast / Deploy Étape 6)

### U1 — eventlog-Familie
- Priorität 1: 6491 zus/99 abbr in 7T. Append-Log → Tür `verlauf_anhaengen` (existiert, verlauf=dual) rein auf INSERT; Stand über `eventlog_stand_setzen`. app_state-eventlog ganz abschalten.
- **Domänen:**
  - `eventlog` (`state:eventlog` → event_log; read_from=dual (verlauf); Status D; Deploy C; Koll7T 686/48/0)
  - `eventlog_stand` (`state:eventlog_stand` → event_log; read_from=—; Status D; Deploy A; Koll7T 3368/29/0)
  - `eventlog_archiv_stand` (`state:eventlog_archiv_stand` → event_log; read_from=—; Status D; Deploy A; Koll7T 929/0/0)
  - `eventlog_archiv` (`state:eventlog_archiv` → event_log; read_from=—; Status D; Deploy A; Koll7T 0/0/0)
  - `eventlog_archiv_tag` (`state:eventlog_archiv_tag_*` → event_log; read_from=—; Status D; Deploy A; Koll7T 1508/23/0)
  - `eventlog_tag` (`state:eventlog_tag_*` → event_log; read_from=—; Status D; Deploy A; Koll7T 4/1/0)
- **Schreibstellen/Querschreiber:** lib/verlauf.js:414/474/520/650/710/715/721/723; Dispatch supabase.js:426–452; lib/backup.js:1399–1416 (Restore/Werksreset)

### U2 — dokumente / akten / dossiers
- dokumente 542/300 über 4 Konten (Lesen gesperrt, 8,7 MB). `dokument_setzen`/`dokumente_entfernen` je Dokument auf die Entitätstabelle statt KV-Zeile; dann read_from=tables. dossiers 231 (Tür nur kv_eintraege_setzen=AUS → einschalten). akten 3.
- **Domänen:**
  - `dokumente` (`state:dokumente` → ausgangsdokumente; read_from=kv; Status C; Deploy B; Koll7T 542/300/1)
  - `akten` (`state:akten` → akten; read_from=tables; Status B; Deploy A; Koll7T 3/0/0)
  - `dossiers` (`state:dossiers` → dossiers; read_from=tables; Status B; Deploy A; Koll7T 231/1/0)
- **Schreibstellen/Querschreiber:** lib/dokument/ablage.js:586/634/659(+20); lib/dokument/loeschGeste.js:26–72; smart/dossierRepository.js:114/132/161; projekte/repository.js:117/158/215

### U3 — lohnsaetze / kaskade_journal / praesenz / notifv2
- lohnsaetze 173 + **Paritätslücke 3 zuerst schließen**; `lohnsatz_schreiben` je Satz/Teil (loehne/zuschlaege/funktionsZusaetze/vma). kaskade_journal 88 (Append). praesenz 61/7 (je Tag/Person Zeile). notifv2 42/27 → `glocke_senden/_zurueckziehen`, app_state-notifv2 abschalten.
- **Domänen:**
  - `lohnsaetze` (`state:lohnsaetze` → lohnsatz_kv_eintraege; read_from=dual; Status B; Deploy C; Koll7T 173/1/0)
  - `kaskaden` (`state:kaskade_journal` → kaskade_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 88/3/0)
  - `praesenz` (`plan:praesenz:` → plan_praesenz; read_from=tables; Status B; Deploy A; Koll7T 61/7/0)
  - `notifv2` (`state:notifv2` → notifications; read_from=notifications:kv=aus; Status D; Deploy B; Koll7T 42/27/1)
- **Schreibstellen/Querschreiber:** lib/lohnsaetze.js:580 / lohn/repository.js:736; lib/kaskade-journal.js:147/150; data/repositories/planung.js:1072/1099; notifications/repository.js:745/790/849/932; lib/baustelleCascade.js:1717 (notifv2)

### U4 — material (+ MA-Rückgabe)
- 31 **verweigerte** MA-Rückgaben (BEFUND #43 6541398645). Je `teil` eine Zeile (inventar/bewegungen/rueckgaben/verbrauch/nichtErhalten/audit…). MA-Rückgabe über `app_state_eigen_schreiben` (Tür steht, schickt aber ganzen Wert → auf Teil-Zeile einengen), Admin-Teile eigene Tür.
- **Domänen:**
  - `material` (`state:material` → material_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 0/0/31)
- **Schreibstellen/Querschreiber:** material/repository.js:433/503 (Wrapper :3051); material/baustellenQr.js:54; modules/demo/global.js:172–245; lib/baustelleCascade.js (materialUmbau); lib/kvEigen.js:24–36 (EIGEN)

### U5 — kraftstoff: fuelreq / tankbelegzuordnung / fuelwk
- MA-Schreiber. Türen `kraftstoff_anfrage_einreichen`/`tankbeleg_einreichen` (dualW, existieren) auf Entitätstabelle einengen; je teil (anfragen/transaktionen/belege/…) eine Zeile.
- **Domänen:**
  - `fuelreq` (`state:fuelreq` → kraftstoff_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `tankbelegzuordnung` (`state:tankbelegzuordnung` → kraftstoff_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `fuelwk` (`state:fuelwk` → kraftstoff_wochen; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
- **Schreibstellen/Querschreiber:** kraftstoff/repository.js:636/758/879/3083/3189; legacy/App.jsx:1975 (fuelwk)

### U6 — ln: ln / lnanfragen / rechnungzuordnung / rechnreg
- Türen `ln_einreichen/_pruefen/_zuordnung_*` (dualW) auf Entitätstabelle; lnanfragen/rechnung je Eintrag.
- **Domänen:**
  - `ln` (`state:ln` → ln_kv_nachweise; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `lnanfragen` (`state:lnanfragen` → ln_kv_anfragen; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `rechnungzuordnung` (`state:rechnungzuordnung` → rechnung_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `rechnreg` (`state:rechnreg` → rechnung_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
- **Schreibstellen/Querschreiber:** ln/repository.js:165/197; ln/managementRepository.js:103; ln/anfrageRepository.js:88/135/158; ln/rechnungRepository.js:215/267/316; legacy/App.jsx:1987 (rechnreg)

### U7 — unterkunft-Familie (+ Fahrgemeinschaft)
- unterkunft_kv_eintraege je teil eine Zeile. Fahrgemeinschaft-Gruppe (fahrgemeinschaft*, 6) im selben Modul anhängen. read_from heute kv → nach Paritätsbeweis auf tables.
- **Domänen:**
  - `unterkunft` (`state:unterkunft` → unterkunft_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `unterkunft_entscheidungen` (`state:unterkunft_entscheidungen` → unterkunft_entscheidungen + unterkunft_kandidaten; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `unterkunft_regeln` (`state:unterkunft_regeln` → unterkunft_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `unterkunft_entscheidung_regeln` (`state:unterkunft_entscheidung_regeln` → unterkunft_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `unterkunft_vertraege` (`state:unterkunft_vertraege` → unterkunft_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `unterkunft_zahlungen` (`state:unterkunft_zahlungen` → unterkunft_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `unterkunft_zuordnungen` (`state:unterkunft_zuordnungen` → unterkunft_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `unterkunft_elmarke` (`state:unterkunft:elmarke` → unterkunft_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
- **Schreibstellen/Querschreiber:** unterkunft/repository.js:127/141/190/1890/2187/2292/2302; unterkunft/aufenthaltEntfernen.js:38; unterkunft/elMarke.js:99/113; lib/baustelleCascade.js (entkoppeln)

### U8 — conf2/bestaetigung: conf2 / conf / warueck / erinner / planungsfaelle
- bestaetigung_kv_eintraege je Eintrag; dualW `schicht_bestaetigen`/`woche_bestaetigen` auf Entitätstabelle. MA bestätigt → eigene Zeile.
- **Domänen:**
  - `bestaetigungen` (`state:conf2` → bestaetigung_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 5/1/0)
  - `bestaetigungen_v1` (`state:conf` → bestaetigung_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `warueck` (`state:warueck` → bestaetigung_kv_rueckmeldungen; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `erinner` (`state:erinner` → bestaetigung_erinnerungen; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `planungsfaelle` (`state:planungsfaelle` → planung_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
- **Schreibstellen/Querschreiber:** bestaetigung/repository.js:198/254/311/320/427/650/716/745/798/877/946/1055; legacy/App.jsx:1963 (conf)

### U9 — verwaltung / personalakte / qualis / dokumentationen
- verwaltung Teilspiegel (nur urlaubKonto) → maDokumente/maFunktionen/dokumentTypen je eigene Zeile/Tabelle, bevor read=tables. personalakte je Dokument.
- **Domänen:**
  - `verwaltung` (`state:verwaltung` → urlaub_konto; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `personalakte` (`state:personalakte` → personalakte_kv_dokumente + medizinisch_zugriffe; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `qualis` (`state:qualis` → ma_kv_qualis; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `dokumentationen` (`state:dokumentationen` → dokumentationen; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
- **Schreibstellen/Querschreiber:** verwaltung/repository.js:85/91/127/553/555/622/848/987; verwaltung/funktionenRepository.js:129/200/243; lib/baustelleCascade.js:1689; dokumentation/repository.js:1166/1178

### U10 — stammdaten
- 3 verweigert. `stammdaten_fiche_schreiben` je MA-Fiche auf `mitarbeiter`; Blockfelder (funktionen/kunden/rollen) je eigene Zeile, dann read=tables.
- **Domänen:**
  - `stammdaten` (`app:stammdaten` → mitarbeiter; read_from=kv; Status C; Deploy C; Koll7T 0/0/3)
- **Schreibstellen/Querschreiber:** lib/lohnsaetze.js:649/668; verwaltung/funktionenRepository.js:129/200/243; lib/baustelleCascade.js:1689

### U11 — plan:week / plan:index / plan:praesenz
- plan:week ist nahe A (eigene Tabellen + plan_woche_schreiben + Parität 64/64): nur **KV-Kopie abschalten** → A. plan:index A→Zeile. praesenz siehe U3.
- **Domänen:**
  - `plan_week` (`plan:week:*` → plan_wochen (+ KV-Kopie); read_from=plan_woche_lesen; Status B; Deploy C; Koll7T 3/0/0)
  - `plan_index` (`plan:index` → —; read_from=—; Status D; Deploy A; Koll7T 0/0/0)
  - `praesenz` (`plan:praesenz:` → plan_praesenz; read_from=tables; Status B; Deploy A; Koll7T 61/7/0)
- **Schreibstellen/Querschreiber:** planung.js:199/559–563/862–867/1072/1099; Outbox planung.js:1134

### U12 — chat: chat / msgs / dispomsgs / chatindex / sakrakanal / lnklaerung
- chat:konv read=tables (bei tables Insert/Update je Nachricht); chatindex read=kv. Archiv/Remap schreiben immer A → mitziehen.
- **Domänen:**
  - `chat` (`chat:konv:` → chat_kv_nachrichten; read_from=tables; Status B; Deploy A; Koll7T 1/0/0)
  - `msgs` (`state:msgs` → chat_kv_nachrichten; read_from=tables; Status B; Deploy A; Koll7T 3/0/0)
  - `dispomsgs` (`state:dispomsgs` → chat_kv_nachrichten; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `chatindex` (`state:chatindex` → kanal_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `sakrakanal` (`state:sakrakanal` → kanal_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `lnklaerung` (`state:lnklaerung` → kanal_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
- **Schreibstellen/Querschreiber:** chat/repository.js:247/692/751/772/798/1433; legacy/App.jsx:1964/1965; planSenden.js:216

### U13 — Dateien/Medien: file / foto / geo / geoadr / route / baustellenfotos(+papierkorb) / fileindex / datencenter / dateien_status / dateien_archiv / dokumentkatalog / dokumentation_regeln / ln_postfach
- file:/foto: = Storage dual, je id eine Zeile + Bucket. geo/geoadr/route je Schlüssel eine Zeile (eigener Cache). Dateien-Register (dateien_kv_eintraege/_bleibend) je Eintrag.
- **Domänen:**
  - `file` (`file:*` → Storage (dual); read_from=dateien=dual; Status D; Deploy A; Koll7T 0/0/0)
  - `foto` (`foto:*` → Storage (dual); read_from=dateien=dual; Status D; Deploy A; Koll7T 0/0/0)
  - `fileindex` (`state:fileindex` → dateien_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `datencenter` (`state:datencenter` → dateien_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `dateien_status` (`state:dateien_status` → dateien_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `dateien_archiv` (`state:dateien_archiv` → dateien_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `baustellenfotos` (`state:baustellenfotos` → dateien_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `dokumentkatalog` (`state:dokumentkatalog` → dateien_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `dokumentation_regeln` (`state:dokumentation_regeln` → dateien_kv_bleibend; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `ln_postfach` (`state:ln_postfach` → dateien_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
- **Schreibstellen/Querschreiber:** lib/files.js:28/78/113/125; lib/geo.js:43; datencenter/repository.js:114/364; datencenter/registerRepository.js:241/277/320/371/398/432

### U14 — Legacy App.jsx-Schlüssel: ist / verf / anwesen / psaq / wa / hinweise / antraege / sonstige_antraege / durchfuehrung / elkontrolle / brett / brettack / anschlaege / anschlag_lesungen
- Viele Schreiber ohne Tür (App.jsx), bleiben auf `lesbar`. Je Schlüssel eine Zeilen-Tür + Schreibmatrix-Recht (docs/W4-SCHREIBMATRIX-LUECKEN.md). ist/verf = MA über eigen-Tür.
- **Domänen:**
  - `ist` (`state:ist` → ist_zeiten; read_from=tables; Status B; Deploy A; Koll7T 19/0/0)
  - `verf` (`state:verf` → ma_verfuegbarkeit; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `anwesen` (`state:anwesen` → durchfuehrung_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 1/0/0)
  - `psaq` (`state:psaq` → psa_quittungen; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `wa` (`state:wa` → wochenplan_versand; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `hinweise` (`state:hinweise` → baustellen_kv_hinweise; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `antraege` (`state:antraege` → antraege_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 6/0/0)
  - `sonstige_antraege` (`state:sonstige_antraege` → antraege_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `durchfuehrung` (`state:durchfuehrung` → durchfuehrung_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `elkontrolle` (`state:elkontrolle` → einsatz_kontrollen; read_from=tables; Status B; Deploy A; Koll7T 1/0/0)
  - `brett` (`state:brett` → anschlag_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `brettack` (`state:brettack` → anschlag_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `anschlaege` (`state:anschlaege` → anschlag_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `anschlag_lesungen` (`state:anschlag_lesungen` → anschlag_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
- **Schreibstellen/Querschreiber:** legacy/App.jsx:1950/1952/1964/2060/2061/2082/2093/2169; durchfuehrung/kontrolle.js:187/216; durchfuehrung/repository.js:315/587/627; abwesenheit/repository.js:82; antraege/repository.js:212/397/461

### U15 — Statistik/Projekte/QM: statistik(+befunde/entscheidungen/wirtschaftregeln) / projekte / nachtraege / kundenkataloge / nichtkonformitaeten / qm_freigaben / auditmappen / nachfassen
- statistik_kv_eintraege / qm_kv_eintraege je Eintrag; dualW kosten_positionen mitziehen. read=kv → nach Paritätsbeweis tables.
- **Domänen:**
  - `statistik` (`state:statistik` → statistik_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `statistik_befunde` (`state:statistik_befunde` → statistik_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `statistik_entscheidungen` (`state:statistik_entscheidungen` → statistik_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `statistik_wirtschaftregeln` (`state:statistik_wirtschaftregeln` → statistik_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `projekte` (`state:projekte` → statistik_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `nachtraege` (`state:nachtraege` → statistik_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `kundenkataloge` (`state:kundenkataloge` → statistik_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `nichtkonformitaeten` (`state:nichtkonformitaeten` → qm_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `qm_freigaben` (`state:qm_freigaben` → qm_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `auditmappen` (`state:auditmappen` → qm_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `nachfassen` (`state:nachfassen` → qm_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
- **Schreibstellen/Querschreiber:** statistik/repository.js; statistik/lohnkosten.js:181

### U16 — Lohn/Büro: lohn / lohnabschluss / lohnklaerung / lohnkonfig / lohnkosten / lohnkonditionen / lohnsonderfall / lohnfreigabe / lohnexporte / nachweis / azkkorrektur / buero / bueroabschluss / buerokonfig / monatsabschluss
- lohn_kv_eintraege je Eintrag; dualW app_config lohn_konfig. Meist leer/0 Koll., aber „jede Domäne ihre Zeile".
- **Domänen:**
  - `lohn` (`state:lohn` → lohn_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `lohnabschluss` (`state:lohnabschluss` → lohn_abrechnungsstand; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `lohnklaerung` (`state:lohnklaerung` → lohn_klaerungsfaelle; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `lohnkonfig` (`state:lohnkonfig` → lohn_konfig; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `lohnkosten` (`state:lohnkosten` → lohnkosten_kv_perioden; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `lohnkonditionen` (`state:lohnkonditionen` → lohn_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `lohnsonderfall` (`state:lohnsonderfall` → lohn_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `lohnfreigabe` (`state:lohnfreigabe` → lohn_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `lohnexporte` (`state:lohnexporte` → lohn_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `nachweis` (`state:nachweis` → lohn_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `azkkorrektur` (`state:azkkorrektur` → lohn_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `buero` (`state:buero` → lohn_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `bueroabschluss` (`state:bueroabschluss` → lohn_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `buerokonfig` (`state:buerokonfig` → lohn_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `monatsabschluss` (`state:monatsabschluss` → monatsabschluss_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
- **Schreibstellen/Querschreiber:** lohn/repository.js:91/856/906/996/1016; lohn/components/NachweisTab.jsx:167

### U17 — Planung/Rest-F2: ketten / planungsfaelle / steuerfaelle / lehren / finanzen / distanzmatrix / aufgabenerinnerung(-zurueck) / smart_bilanz / koordination / notation / dispoprofile / sentinelle / bareme / dokumentregister(_zeiger) / bestand-Rest
- planung_kv_eintraege / je eigene Tabelle. notation MA-Tür (app_state_eigen). koordination 0 Koll. aber alle 15 Profile schreiben.
- **Domänen:**
  - `ketten` (`state:ketten` → planung_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `steuerfaelle` (`state:steuerfaelle` → planung_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `lehren` (`state:lehren` → planung_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `finanzen` (`state:finanzen` → planung_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `distanzmatrix` (`state:distanzmatrix` → planung_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `aufgabenerinnerung` (`state:aufgabenerinnerung` → planung_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `aufgabenerinnerung_zurueck` (`state:aufgabenerinnerung-zurueck` → planung_kv_eintraege; read_from=kv?; Status C; Deploy A; Koll7T 0/0/0 (nicht in Prod-Tabelle / leer))
  - `smart_bilanz` (`state:smart-bilanz` → planung_kv_eintraege; read_from=kv; Status C; Deploy A; Koll7T 0/0/0)
  - `koordination` (`state:koordination` → koordination_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `notation` (`state:notation` → notation_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `dispoprofile` (`state:dispoprofiles` → dispo_profile; read_from=tables; Status B; Deploy A; Koll7T 4/0/0)
  - `sentinelle` (`state:sentinelle` → sentinelle_kv_eintraege; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `bareme` (`state:bareme` → bareme; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `dokumentregister` (`state:dokumentregister` → dokumentregister; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
  - `dokumentregister_zeiger` (`state:dokumentregister_zeiger` → dokumentregister_zeiger; read_from=tables; Status B; Deploy A; Koll7T 0/0/0)
- **Schreibstellen/Querschreiber:** koordination/repository.js:364/489/612; notation/repository.js:233/251/291; smart/bilanzRepository.js:57/66; einsatzsteuerung/repository.js:115/124; legacy/App.jsx:2207 (dispoprofiles)

### U18 — Leere/Audit-Familien ohne Spiegel (D): plan_index / app_ui / baustelle_delete_audit / admin_reset_audit / showroom / abschluss
- Kein Spiegel. Entweder eigene Zeile/Tabelle anlegen oder als „kein Umzug nötig" (reine UI-Präferenz/Audit) dokumentieren und hinter einem Schreib-Recht sichern.
- **Domänen:**
  - `plan_index` (`plan:index` → —; read_from=—; Status D; Deploy A; Koll7T 0/0/0)
  - `app_ui` (`app:ui` → —; read_from=—; Status D; Deploy A; Koll7T 0/0/0)
  - `baustelle_delete_audit` (`state:baustelle_delete_audit` → —; read_from=—; Status D; Deploy A; Koll7T 1/0/0)
  - `admin_reset_audit` (`state:admin_reset_audit` → —; read_from=—; Status D; Deploy A; Koll7T 0/0/0)
  - `showroom` (`state:showroom` → —; read_from=—; Status D; Deploy A; Koll7T 0/0/0)
  - `abschluss` (`state:abschluss` → —; read_from=—; Status D; Deploy A; Koll7T 0/0/0)
- **Schreibstellen/Querschreiber:** legacy/App.jsx:2251 (app:ui); lib/baustelleCascade.js:2173 (delete_audit); lib/backup.js (reset_audit)

### U19 — Fahrzeug/Zeit (MA-Schreiber): fuhrpark / zeitbefunde / notifstatus
- MA-Schreiber über eigen-Tür. fuhrpark je `teil` (fahrzeuge/zuordnungen/ereignisse/…) eine Zeile; dualW `befaehigung_fuehrerschein_setzen` + upsert `fahrzeuge`. zeitbefunde je Eintrag (MA). notifstatus → `glocke_lesestand` (Hinweis-Status bleibt KV).
- **Domänen:**
  - `fuhrpark` (`state:fuhrpark` → fuhrpark_kv_eintraege + fahrzeuge; Status B; Deploy A; Koll7T 0/0/0)
  - `zeitbefunde` (`state:zeitbefunde` → zeitbefunde; Status B; Deploy A; Koll7T 7/0/0)
  - `notifstatus` (`state:notifstatus` → notification_quittungen; Status B; Deploy C; Koll7T 0/0/0)
- **Schreibstellen/Querschreiber:** fuhrpark/repository.js:267/329/429/1571/1811; zeitbefund/repository.js:220/248/274/293/1336; zeitbefund/namenUmhaengen.js:58; notifications/repository.js:372/438/1426; lib/kvEigen.js:24–36

### U20 — Fahrgemeinschaft-Familie (F2) + baustellenfotos_papierkorb
- fahrgemeinschaft_kv_eintraege je teil/Eintrag; read=kv → nach Paritätsbeweis tables. Gehört fachlich zu U7 (Unterkunft-Modul), hier getrennt als eigenes Los.
- **Domänen:**
  - `fahrgemeinschaft`, `fahrgemeinschaften`, `fahrgemeinschaft_papierkorb`, `fahrgemeinschaft_probleme`, `fahrgemeinschaft_regeln`, `fahrgemeinschaft_vorschlaege` (→ fahrgemeinschaft_kv_eintraege; Status C; Deploy A)
  - `baustellenfotos_papierkorb` (→ dateien_kv_bleibend; Status C; Deploy A) — gehört zu U13
- **Schreibstellen/Querschreiber:** durchfuehrung `fahrerAusgefallen`; lib/baustelleCascade.js (Kaskade); verwaltung `mitarbeiterEntfernt`

### U13-Nachtrag — geo / geoadr / route
- Im Titel von U13 genannt, hier als Domänenzeilen ergänzt: je Schlüssel eine Zeile im Cache `geo_cache`; Tür `geo.js:43`. Status B (read=tables), Deploy A, Koll7T 0/0/0.

## Vollständigkeit
Alle 130 Domänen sind einem Los U1–U20 zugeordnet.
