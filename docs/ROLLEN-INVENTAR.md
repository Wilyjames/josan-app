# Inventar „Rollen fest im Code“ (Rechte-Regel ③)

Stand 2026-10-29, Zweig `fix/rollen-inventar` (Basis `de20c45fb` = Prod 3.5.5, nachgezogen auf `ext/train-r356` @ `77cb471a7`: +1 Standardliste `FUNKTIONEN_WRITE_SERVER`), Agent K3-F2-UNTERKUNFT (Konto 3). Auftrag: #36 6494173344.
Regel: #20 6491613069, Punkt 3 „Kein Recht wird im Code fest an eine Rolle gebunden“. **Es wurde nichts umgebaut.** Die Umbauten
verteilt der Koordinator (Muster `rechtOderStandard("<recht>", drole, <Standardliste>)`).

## 1. Methode

- **Werkzeug:** `node scripts/rechte/rollen-inventar.mjs` liest nur und baut nichts um. `--json` gibt alle Stellen aus, `--neu` nur die neuen (EXIT 1, wenn es welche gibt).
- **JS:** Alle Dateien in `src/` außer Bänken und Demo-Daten. Kommentare werden vorher entfernt. Gesucht wird nach:
  - `vergleich`: ein Bezeichner, der eine Rolle trägt (`drole`, `rolle`, `role`, `r`, `akteur`, `p.drole` …), mit `===`/`!==` gegen einen Rollennamen;
  - `liste`: `["master","chefin"].includes(drole)`;
  - `konstante`: `const X = ["master", …]`, nur Rollennamen;
  - `einzelkonstante`: `const SIEHT_ALLE_DISPO = "master"`;
  - `verwendung`: eine solche Konstante wird direkt geprüft (`X.includes(drole)`).
- **Standardliste:** Eine Konstante, die `rechtOderStandard`, `hatRecht` oder `SCHREIB_BEREICHE.standard` als Rückfall übergeben wird, folgt dem Muster und ist kein Befund. Ihre **direkte** Prüfung ist trotzdem ein Tor.
- **SQL:** Das Schema nach **allen** Migrationen, gebaut in PGlite: Funktionskörper und Policies von `public`. Gezählt wird ein Rollenname, der neben `rolle`, `drole`, `role`, `aktuelle_rollen`, `benachrichtige_rolle`, `eskalation_rolle`, `::rolle` oder `= any(` steht. Als Kontext zählen die Zeile und die drei Zeilen davor.
- **Ausgenommen:**
  - `mitarbeiter` und `dispo`: Das ist die Kontoart, kein Recht.
  - `spalte_pruefen(v_rolle, '<Spalte>')`: Darüber urteilt die Tabelle `plan_spalten_rechte`.
  - Domänen-, Query- und Reihenfolge-Namen (`*_DOMAENEN`, `*_QK`, `*_ORDER`).
- **Einordnung** (von Hand, je Stelle in `scripts/rechte/rollen-inventar-bestand.json`):

| Einordnung | Zahl | Bedeutung |
|---|---|---|
| **tor** | 45 | Eine Berechtigung hängt an einem Rollennamen. Das muss ein Recht werden. |
| **empfaenger** | 59 | Eine Glocke oder Eskalation geht fest an eine Rolle. Vorschlag: je Ereignis ein Recht `glocke.<ereignis>` (Empfang), Standard = die heutigen Rollen. |
| standardliste | 29 | Rückfall von `rechtOderStandard`/`hatRecht`/`SCHREIB_BEREICHE`. Entspricht dem Muster, kein Umbau. |
| admin_fest | 14 | Administrator nicht entziehbar bzw. Schutz vor Selbst-Aussperrung. Das ist eine Inhaber-Regel (27.10: „Rechte ändern nur Admin“), **so lassen**. |
| zuordnung | 19 | `drole` ↔ `rolle` (`rolle_aus_drole`, `drole_aus_rolle`) und Standard-Namensraum. Kein Recht. |
| kein_recht | 19 | Werteliste, Anzeige-Label, Glocken-Kennung, Start-Filter. Kein Zugang. |
| **Summe** | 185 | |

## 2. Tore (45) — Berechtigung an einem Rollennamen

| Stelle | Code | Rollen | passendes Recht | Notiz |
|---|---|---|---|---|
| `glocke_empfaenger()` (SQL) | `(coalesce(p.role, '') <> 'mitarbeiter' and (p.drole = substr(p_an, 7) ` | master | bestehend: sonder.alle_postfaecher | master sieht jede Dispo-Glocke |
| `glocke_empfaenger()` (SQL) | `or substr(p_an, 7) = any (coalesce(p.droles, '{}')) or 'master' = any ` | master | bestehend: sonder.alle_postfaecher | master sieht jede Dispo-Glocke |
| `papierkorb_darf_lesen()` (SQL) | `and 'verwaltung' = any (coalesce(public.aktuelle_rollen(), '{}'::text[` | verwaltung | neu: papierkorb.lesen | verwaltung fest |
| `papierkorb_leeren()` (SQL) | `if not ('administrator' = any (coalesce(public.aktuelle_rollen(), '{}'` | administrator | neu: papierkorb.leeren | administrator fest |
| `legacy/App.jsx:4316` | `drole==="lohn"` | lohn | neu: antraege.abwesenheit_lesen + bestehend: sonder.antraege_alle_sehen | seesAntrag : lohn sieht nur Urlaub/Krank |
| `legacy/App.jsx:4317` | `drole==="einsatzleiter"` | einsatzleiter | neu: antraege.abwesenheit_lesen + bestehend: sonder.antraege_alle_sehen | seesAntrag : einsatzleiter sieht nur Urlaub/Krank |
| `legacy/App.jsx:4355` | `["master","chefin","kraftstoff"].includes(` | master, chefin, kraftstoff | bestehend: kraftstoff.bearbeiten | Kraftstoff-Leitstand-Badge |
| `legacy/App.jsx:5945` | `drole==="master"` | master | bestehend: ansicht.diagnose | Diagnose : master immer, die anderen über ansicht.diagnose |
| `legacy/App.jsx:5945` | `drole!=="master"` | master | bestehend: ansicht.diagnose | Diagnose : master immer, die anderen über ansicht.diagnose |
| `legacy/App.jsx:12463` | `["master","chefin","kraftstoff"].includes(` | master, chefin, kraftstoff | bestehend: kraftstoff.bearbeiten | Kraftstoff-Parameter (canParam) |
| `legacy/App.jsx:13163` | `drole==="einsatzleiter"` | einsatzleiter | bestehend: antraege.vorschuss_entscheiden / neu: antraege.entscheiden | Antraege : einsatzleiter eingeschränkt (nur Krankmeldung entscheiden) |
| `legacy/App.jsx:13342` | `drole==="lohn"` | lohn | neu: antraege.abwesenheit_lesen + bestehend: sonder.antraege_alle_sehen | Zähler = Liste (gleiche Regel) |
| `legacy/App.jsx:14985` | `["master","chefin","kraftstoff"].includes(` | master, chefin, kraftstoff | bestehend: kraftstoff.bearbeiten | Kraftstoff (kann) |
| `legacy/App.jsx:15249` | `["master","chefin","kraftstoff"].includes(` | master, chefin, kraftstoff | bestehend: kraftstoff.bearbeiten | Kraftstoff-Parameter (canParam) |
| `legacy/App.jsx:18042` | `drole==="master"` | master | bestehend: anzeige.write | « Anzeige — Standard für alle » nur master |
| `legacy/App.jsx:18983` | `NUR_SUIVI_ROLLEN.includes(drole)` | — | bestehend: lohn.select ∧ ¬bestehend: lohn.write | « nur verfolgen » im Lohn (einsatzleiter, qm) : lesen ohne schreiben |
| `lib/befehle.metier.js:247` | `["master", "chefin"].includes(` | master, chefin | bestehend: nachtrag.entscheiden | Nachtrag : istGf |
| `lib/befehle.metier.js:251` | `["master", "chefin"].includes(` | master, chefin | bestehend: nachtrag.entscheiden | Nachtrag : istGf |
| `modules/antraege/logic.js:321` | `drole === "master"` | master | neu: antraege.bearbeiten_alle | kannBearbeiten : master alles |
| `modules/antraege/logic.js:323` | `drole === "teamleiter"` | teamleiter | neu: antraege.bearbeiten_alle | kannBearbeiten : teamleiter, chefin (außer Vorschuss) |
| `modules/antraege/logic.js:323` | `drole === "chefin"` | chefin | neu: antraege.bearbeiten_alle | kannBearbeiten : teamleiter, chefin (außer Vorschuss) |
| `modules/koordination/components/Entscheidungsfeld.jsx:95` | `QUALITAET_SIEHT = ["chefin", "teamleiter", "master"]` | chefin, teamleiter, master | neu: sonder.qualitaet_filter (oder bestehend: sonder.koordination_ueber) | Filter « Qualität » im Entscheidungsfeld nur für chefin, teamleiter, master |
| `modules/koordination/components/Entscheidungsfeld.jsx:528` | `QUALITAET_SIEHT.includes(profil)` | — | neu: sonder.qualitaet_filter (oder bestehend: sonder.koordination_ueber) | Filter « Qualität » im Entscheidungsfeld nur für chefin, teamleiter, master |
| `modules/koordination/components/Entscheidungsfeld.jsx:760` | `KOORD_UEBER.includes(profil)` | — | bestehend: sonder.koordination_ueber | Entscheidungsfeld.jsx:760 prüft die Liste direkt |
| `modules/koordination/logic.js:1958` | `KOORD_UEBER = ["chefin", "master"]` | chefin, master | bestehend: sonder.koordination_ueber | Entscheidungsfeld.jsx:760 prüft die Liste direkt |
| `modules/koordination/logic.js:2038` | `r === "teamleiter"` | teamleiter | bestehend: sonder.koordination_ueber | teamleiter zusätzlich zum Recht fest |
| `modules/kraftstoff/repository.js:1463` | `rolle === "kraftstoff"` | kraftstoff | bestehend: kraftstoff.bearbeiten | istTankManager |
| `modules/kraftstoff/repository.js:1463` | `rolle === "master"` | master | bestehend: kraftstoff.bearbeiten | istTankManager |
| `modules/lohn/bueroPersonal.js:131` | `BUERO_PERSONAL_ROLLEN = ["master", "chefin", "lohn", "verwaltung"]` | master, chefin, lohn, verwaltung | neu: sonder.buero_personal_sehen | siehtBueroPersonal : Büro-Personal im Lohn-Modul |
| `modules/lohn/bueroPersonal.js:132` | `BUERO_PERSONAL_ROLLEN.includes(String(drole \|\| "")` | — | neu: sonder.buero_personal_sehen | siehtBueroPersonal : Büro-Personal im Lohn-Modul |
| `modules/lohn/bueroPersonal.js:344` | `BUERO_WIEDERHERSTELLEN_ROLLEN = ["master", "chefin"]` | master, chefin | neu: sonder.buero_wiederherstellen | darfBueroWiederherstellen / darfGeloeschteSehen |
| `modules/lohn/bueroPersonal.js:355` | `BUERO_WIEDERHERSTELLEN_ROLLEN.includes(String(drole \|\| "")` | — | neu: sonder.buero_wiederherstellen | darfBueroWiederherstellen / darfGeloeschteSehen |
| `modules/lohn/bueroPersonal.js:442` | `BUERO_WIEDERHERSTELLEN_ROLLEN.includes(String(drole \|\| "")` | — | neu: sonder.buero_wiederherstellen | darfBueroWiederherstellen / darfGeloeschteSehen |
| `modules/lohn/components/LohnBereich.jsx:2610` | `NUR_SUIVI_ROLLEN.includes(drole)` | — | bestehend: lohn.select ∧ ¬bestehend: lohn.write | « nur verfolgen » im Lohn (einsatzleiter, qm) : lesen ohne schreiben |
| `modules/lohn/rechte.js:91` | `NUR_SUIVI_ROLLEN = ["einsatzleiter", "qm"]` | einsatzleiter, qm | bestehend: lohn.select ∧ ¬bestehend: lohn.write | « nur verfolgen » im Lohn (einsatzleiter, qm) : lesen ohne schreiben |
| `modules/notifications/logic.js:70` | `SIEHT_ALLE_DISPO = "master"` | master | bestehend: sonder.alle_postfaecher | Administrator sieht jede Dispo-Glocke (gleich SQL glocke_empfaenger) |
| `modules/papierkorb/logic.js:31` | `drole === "verwaltung"` | verwaltung | neu: papierkorb.lesen | verwaltung + schreiben.dateien (gleich SQL papierkorb_darf_lesen) |
| `modules/tutorial/TutorialHost.jsx:43` | `ALLES_SEHEN = ["master", "chefin"]` | master, chefin | bestehend: sonder.vollzugriff | Tutorial : alle Kapitel für master, chefin |
| `modules/tutorial/TutorialHost.jsx:62` | `ALLES_SEHEN.includes(profil)` | — | bestehend: sonder.vollzugriff | Tutorial : alle Kapitel für master, chefin |
| `modules/verwaltung/components/VerwaltungBereich.jsx:3045` | `VERWALTUNG_RUECKWEG_ROLLEN.includes(rolle)` | — | bestehend: sonder.verwaltung_rueckweg | VerwaltungBereich.jsx:3045 prüft die Liste direkt, das Repository über rechtOderStandard |
| `modules/verwaltung/medizinmaske.js:124` | `MEDIZIN_MASKE_FUER = ["qm"]` | qm | bestehend: personal.gesundheit_lesen (Maske = ohne dieses Recht) | QM sieht Gesundheitsdaten maskiert |
| `modules/verwaltung/medizinmaske.js:128` | `MEDIZIN_MASKE_FUER.includes(String(drole \|\| "")` | — | bestehend: personal.gesundheit_lesen (Maske = ohne dieses Recht) | QM sieht Gesundheitsdaten maskiert |
| `modules/verwaltung/repository.js:252` | `EINSATZ_FREIGABE_ROLLEN = ["einsatzleiter", "master", "chefin"]` | einsatzleiter, master, chefin | bestehend: schreiben.einsatz_freigabe | direkte Prüfung in verwaltung/repository.js:267 |
| `modules/verwaltung/repository.js:267` | `EINSATZ_FREIGABE_ROLLEN.includes(r)` | — | bestehend: schreiben.einsatz_freigabe | direkte Prüfung in verwaltung/repository.js:267 |
| `modules/verwaltung/repository.js:277` | `VERWALTUNG_RUECKWEG_ROLLEN = ["master", "chefin", "verwaltung"]` | master, chefin, verwaltung | bestehend: sonder.verwaltung_rueckweg | VerwaltungBereich.jsx:3045 prüft die Liste direkt, das Repository über rechtOderStandard |

## 3. Empfänger (59) — Zustellung fest an eine Rolle

| Stelle | Code | Rollen | passendes Recht | Notiz |
|---|---|---|---|---|
| `anfrage_annehmen()` (SQL) | `now() + make_interval(days => coalesce(v_tage, 14)::int), 1, 'kraftsto` | kraftstoff | neu: glocke.anfrage_annehmen | eskalation_rolle / Rolle fest |
| `anfrage_annehmen()` (SQL) | `'geschaeftsfuehrung', 'kraftstoff_freigabe', 'info',` | geschaeftsfuehrung | neu: glocke.kraftstoff_freigabe |  |
| `anfrage_annehmen()` (SQL) | `'teamleiter', 'kraftstoff_freigabe', 'info',` | teamleiter | neu: glocke.kraftstoff_freigabe |  |
| `anfrage_annehmen()` (SQL) | `'statistiker', 'kraftstoff_freigabe', 'info',` | statistiker | neu: glocke.kraftstoff_freigabe |  |
| `bestaetigung_erinnerung_setzen()` (SQL) | `coalesce(p_naechste, now() + interval '24 hours'), 1, 'teamleiter');` | teamleiter | neu: glocke.bestaetigung_erinnerung_setzen | eskalation_rolle / Rolle fest |
| `dokumente_ablauf_pruefen()` (SQL) | `case when w >= 30 then 1 else 2 end, 'teamleiter');` | teamleiter | neu: glocke.dokumente_ablauf_pruefen | eskalation_rolle / Rolle fest |
| `dokumente_ablauf_pruefen()` (SQL) | `perform public.benachrichtige_rolle('verwaltung', 'dokument_ablauf', '` | verwaltung | neu: glocke.dokument_ablauf |  |
| `dokumente_ablauf_pruefen()` (SQL) | `perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf'` | einsatzleiter | neu: glocke.dokument_ablauf |  |
| `erinnerungen_verarbeiten()` (SQL) | `'einsatzplaner', 'erinnerung_offen', 'wichtig',` | einsatzplaner | neu: glocke.erinnerung_offen |  |
| `kraftstoff_anfrage_einreichen()` (SQL) | `'kraftstoff', 'kraftstoff_anfrage_eingereicht', 'wichtig',` | kraftstoff | neu: glocke.kraftstoff_anfrage_eingereicht |  |
| `ln_einreichen()` (SQL) | `'ln_manager', 'ln_eingereicht', 'wichtig',` | ln_manager | neu: glocke.ln_eingereicht |  |
| `ln_eskalation_rolle()` (SQL) | `'teamleiter'::public.rolle` | teamleiter | neu: glocke.ln_eskalation_rolle | eskalation_rolle / Rolle fest |
| `mitarbeiter_planbar_setzen()` (SQL) | `perform public.benachrichtige_rolle('einsatzleiter', 'dokument_planbar` | einsatzleiter | neu: glocke.dokument_planbar |  |
| `mitarbeiter_planbar_setzen()` (SQL) | `perform public.benachrichtige_rolle('verwaltung', 'dokument_planbar', ` | verwaltung | neu: glocke.dokument_planbar |  |
| `rechnung_vorschlag_generieren()` (SQL) | `'ln_manager', 'rechnung_zuordnung_vorschlag', 'wichtig',` | ln_manager | neu: glocke.rechnung_zuordnung_vorschlag |  |
| `tankbeleg_einreichen()` (SQL) | `'kraftstoff', 'tankbeleg_eingereicht', 'info',` | kraftstoff | neu: glocke.tankbeleg_eingereicht |  |
| `whatsapp_eingang_benachrichtigen()` (SQL) | `'einsatzleiter', 'whatsapp_eingang', 'wichtig',` | einsatzleiter | neu: glocke.whatsapp_eingang |  |
| `zuweisung_benachrichtigen()` (SQL) | `'einsatzleiter', 'zuweisung_status', v_prio,` | einsatzleiter | neu: glocke.zuweisung_status |  |
| `zuweisung_benachrichtigen()` (SQL) | `'einsatzplaner', 'zuweisung_status', v_prio,` | einsatzplaner | neu: glocke.zuweisung_status |  |
| `legacy/App.jsx:18470` | `b.rolle!=="master"` | master | neu: glocke.recht_geaendert | Glocke « Recht geändert » nicht an master/chefin |
| `legacy/App.jsx:18470` | `b.rolle!=="chefin"` | chefin | neu: glocke.recht_geaendert | Glocke « Recht geändert » nicht an master/chefin |
| `lib/audit/nichtkonformitaeten.js:487` | `NK_MELDEN_AN = ["teamleiter", "chefin", "qm", "einsatzleiter"]` | teamleiter, chefin, qm, einsatzleiter | neu: glocke.nk |  |
| `lib/vorschauAblauf.js:155` | `VORSCHAU_VERANTWORTLICH = "verwaltung"` | verwaltung | neu: glocke.vorschau_ablauf | zuständige Abteilung der Vorschau |
| `modules/abwesenheit/logic.js:158` | `KRANK_IM_URLAUB_EMPFAENGER = ["verwaltung", "lohn"]` | verwaltung, lohn | neu: glocke.krank_im_urlaub |  |
| `modules/abwesenheit/logic.js:264` | `AU_ESKALATION_EMPFAENGER = ["verwaltung", "lohn"]` | verwaltung, lohn | neu: glocke.au_eskalation |  |
| `modules/audit/nachfassen.js:64` | `r !== "qm"` | qm | neu: glocke.nachfassen | QM aus der Empfängerliste genommen |
| `modules/fahrgemeinschaft/repository.js:1525` | `FG_PROBLEM_EMPFAENGER = ["fahrgemeinschaft", "einsatzleiter"]` | fahrgemeinschaft, einsatzleiter | neu: glocke.fg_problem |  |
| `modules/fahrgemeinschaft/repository.js:1530` | `FG_BESTAETIGUNG_EMPFAENGER = ["fahrgemeinschaft", "einsatzleiter"]` | fahrgemeinschaft, einsatzleiter | neu: glocke.fg_bestaetigung |  |
| `modules/fahrgemeinschaft/repository.js:1531` | `FG_VORSCHLAG_EMPFAENGER = ["fahrgemeinschaft", "einsatzleiter"]` | fahrgemeinschaft, einsatzleiter | neu: glocke.fg_vorschlag |  |
| `modules/fahrgemeinschaft/repository.js:1537` | `FG_ABLEHNUNG_EMPFAENGER = ["fahrgemeinschaft", "einsatzleiter"]` | fahrgemeinschaft, einsatzleiter | neu: glocke.fg_ablehnung |  |
| `modules/fahrgemeinschaft/repository.js:1538` | `FG_STORNO_EMPFAENGER = ["fahrgemeinschaft", "einsatzleiter"]` | fahrgemeinschaft, einsatzleiter | neu: glocke.fg_storno |  |
| `modules/koordination/logic.js:511` | `ZIEL_POSEUR_STANDARD = "teamleiter"` | teamleiter | neu: glocke.ziel_poseur | Standard-Besitzer eines Ziels |
| `modules/koordination/logic.js:1547` | `r !== "qm"` | qm | bestehend: schreiben.berichte_lesen | Bericht-Glocke ohne QM |
| `modules/kraftstoff/repository.js:385` | `KRAFTSTOFF_FREIGABE_UEBERWACHUNG = ["chefin", "teamleiter", "statistik` | chefin, teamleiter, statistiker | neu: glocke.kraftstoff_freigabe | Beobachter der Freigabe (gleich SQL anfrage_annehmen) |
| `modules/kraftstoff/verbrauchSchaetzung.js:387` | `KS_SCHAETZ_EMPFAENGER = ["kraftstoff"]` | kraftstoff | neu: glocke.ks_schaetz |  |
| `modules/ln/managementRepository.js:184` | `LN_STANDARD_REPLI = ["master", "chefin", "lnb"]` | master, chefin, lnb | neu: glocke.ln_standard |  |
| `modules/ln/managementRepository.js:273` | `LN_ABLEHNUNG_EMPFAENGER = ["einsatzleiter", "projektmanager"]` | einsatzleiter, projektmanager | neu: glocke.ln_ablehnung |  |
| `modules/ln/rechnungRepository.js:51` | `RECHNUNG_GLOCKE_EMPFAENGER = ["chefin", "projektmanager"]` | chefin, projektmanager | neu: glocke.rechnung_glocke |  |
| `modules/notifications/ereignisse.js:639` | `DISPO_BOXEN_BEI_STORNO = ["teamleiter", "material"]` | teamleiter, material | neu: glocke.dispo_boxen_bei_storno |  |
| `modules/notifications/ereignisse.js:1310` | `KOORD_LEITUNG = ["master", "chefin", "teamleiter"]` | master, chefin, teamleiter | neu: glocke.koordination_leitung |  |
| `modules/notifications/ereignisse.js:1313` | `KOORD_LEITUNG.includes(clean(rolle)` | — | neu: glocke.koordination_leitung |  |
| `modules/notifications/ereignisse.js:1315` | `KOORD_LEITUNG.includes(clean(rolle)` | — | neu: glocke.koordination_leitung |  |
| `modules/notifications/ereignisse.js:1569` | `AUFGABE_ESKALATION_UEBER = ["chefin"]` | chefin | neu: glocke.aufgabe_eskalation_ueber |  |
| `modules/projekte/qmFreigabe.js:64` | `QM_FREIGABE_MELDEN_AN = ["chefin", "teamleiter", "qm"]` | chefin, teamleiter, qm | neu: glocke.qm_freigabe |  |
| `modules/projekte/repository.js:278` | `NACHTRAG_EINGEREICHT_EMPFAENGER = ["chefin", "statistiker"]` | chefin, statistiker | neu: glocke.nachtrag_eingereicht |  |
| `modules/projekte/repository.js:279` | `NACHTRAG_ABRECHENBAR_EMPFAENGER = ["lnb", "projektmanager"]` | lnb, projektmanager | neu: glocke.nachtrag_abrechenbar |  |
| `modules/statistik/entscheidungen.js:26` | `STATISTIK_ALARM_EMPFAENGER = ["statistiker", "chefin"]` | statistiker, chefin | neu: glocke.statistik_alarm |  |
| `modules/unterkunft/elPrime.js:50` | `UK_ABWAHL_LESER = ["unterkunft"]` | unterkunft | neu: glocke.uk_abwahl |  |
| `modules/unterkunft/glocken.js:38` | `UK_BEDARF_LESER = ["unterkunft", "einsatzleiter"]` | unterkunft, einsatzleiter | neu: glocke.uk_bedarf |  |
| `modules/unterkunft/glocken.js:39` | `UK_LEERSTAND_LESER = ["unterkunft", "verwaltung"]` | unterkunft, verwaltung | neu: glocke.uk_leerstand |  |
| `modules/unterkunft/repository.js:1104` | `UNTERKUNFT_NACHFASS_EMPFAENGER = ["unterkunft"]` | unterkunft | neu: glocke.unterkunft_nachfass |  |
| `modules/unterkunft/repository.js:1878` | `UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER = ["unterkunft", "verwaltung", "ein` | unterkunft, verwaltung, einsatzleiter | neu: glocke.unterkunft_entscheidung |  |
| `modules/unterkunft/repository.js:2320` | `UNTERKUNFT_PROBLEM_EMPFAENGER = ["unterkunft", "verwaltung", "einsatzl` | unterkunft, verwaltung, einsatzleiter | neu: glocke.unterkunft_problem |  |
| `modules/unterkunft/repository.js:2325` | `UNTERKUNFT_KAPAZITAET_EMPFAENGER = ["unterkunft", "einsatzleiter"]` | unterkunft, einsatzleiter | neu: glocke.unterkunft_kapazitaet |  |
| `modules/unterkunft/repository.js:2326` | `UNTERKUNFT_ZAHLUNG_EMPFAENGER = ["unterkunft", "verwaltung"]` | unterkunft, verwaltung | neu: glocke.unterkunft_zahlung |  |
| `modules/unterkunft/repository.js:2334` | `UNTERKUNFT_ZUORDNUNG_EMPFAENGER = ["unterkunft", "einsatzleiter"]` | unterkunft, einsatzleiter | neu: glocke.unterkunft_zuordnung |  |
| `modules/unterkunft/repository.js:2335` | `UNTERKUNFT_VERTRAG_EMPFAENGER = ["unterkunft", "verwaltung"]` | unterkunft, verwaltung | neu: glocke.unterkunft_vertrag |  |
| `modules/unterkunft/repository.js:2357` | `UNTERKUNFT_BELEGUNG_EMPFAENGER = ["unterkunft", "verwaltung", "einsatz` | unterkunft, verwaltung, einsatzleiter | neu: glocke.unterkunft_belegung |  |
| `modules/verlauf/repository.js:90` | `r !== "master"` | master | bestehend: sonder.alle_postfaecher | Verlauf-Glocke : master immer |

## 4. Ohne Umbau

### 4.1 admin_fest (14)

| Stelle | Code | Rollen | Notiz |
|---|---|---|---|
| `ansicht_rechte_menue_weg()` (SQL) | `if old.permission not like 'ansicht.%' or old.rolle = 'administrator' ` | administrator | Administrator behält jede Ansicht |
| `rechte_katalog_nachziehen()` (SQL) | `if new.rolle <> 'administrator' then` | administrator | neues Recht geht immer an den Administrator |
| `rechte_katalog_nachziehen()` (SQL) | `insert into public.role_permissions (rolle, permission) values ('admin` | administrator | neues Recht geht immer an den Administrator |
| `rechte_setzen()` (SQL) | `if v_rolle = 'administrator' then` | administrator | Administrator nicht entziehbar |
| `schreibrecht_effektiv()` (SQL) | `when 'master' = any (g) then g` | master | master schreibt immer |
| `schreibrecht_effektiv()` (SQL) | `else array['master'] \|\| g end` | master | master schreibt immer |
| `legacy/App.jsx:17906` | `drole==="master"` | master | nur der Administrator vergibt die Rolle Administrator |
| `legacy/App.jsx:17914` | `r==="master"` | master | Schutz vor Selbst-Aussperrung (Admin/GF behalten) |
| `legacy/App.jsx:17914` | `r==="chefin"` | chefin | Schutz vor Selbst-Aussperrung (Admin/GF behalten) |
| `legacy/App.jsx:18065` | `drole==="master"` | master | dito (Auswahlliste der Rollen) |
| `lib/rechteModule.js:69` | `drole === "master"` | master | Administrator hat jedes Modul, nicht abwählbar |
| `lib/roles.js:1754` | `SCHREIBRECHT_UNENTZIEHBAR = ["master", "chefin"]` | master, chefin | Inhaber 24./27.10 : Administrator nie, GF geschützt ; bleibt im Code |
| `modules/rechte/ModuleJeProfil.jsx:50` | `rolle === "master"` | master | Administrator nicht abwählbar |
| `modules/rechte/RechteMatrix.jsx:65` | `rolle === "master"` | master | Administrator gesperrt in der Matrix |

### 4.2 Standardlisten (29)

| Stelle | Code | Rollen | passendes Recht | Notiz |
|---|---|---|---|---|
| `lib/datevPersonalnr.js:135` | `LOHN_WRITE_SERVER = ["master", "chefin", "lohn"]` | master, chefin, lohn | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `lib/lohnsaetze.js:1056` | `CONFIG_WRITE_SERVER = ["master", "chefin"]` | master, chefin | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `lib/roles.js:922` | `DISPO_PLAN_SCHREIBT = ["master","chefin","einsatzleiter"]` | master, chefin, einsatzleiter | bestehend: schreiben.plan | SCHREIB_BEREICHE.plan.standard ; zusätzlich von assistent/faktenraum.js gelesen |
| `lib/roles.js:930` | `MATERIAL_SCHREIBT = ["master","chefin","einsatzleiter","material"]` | master, chefin, einsatzleiter, material | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `lib/roles.js:966` | `MITARBEITER_WRITE_SERVER = ["master","chefin","verwaltung","teamleiter` | master, chefin, verwaltung, teamleiter | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `lib/roles.js:966` | `LOHN_JE_PERSON = ["master","chefin","lohn"]` | master, chefin, lohn | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `lib/roles.js:966` | `FUNKTIONEN_WRITE_SERVER = ["master","chefin","verwaltung"]` | master, chefin, verwaltung | bestehend: funktionen.write | Rückfall von rechtOderStandard("funktionen.write") — im Train r356 hinzugekommen, nachgetragen 29.10 (PRÜFER-7 6494796021) |
| `lib/roles.js:1071` | `FUHRPARK_SCHREIBT = ["master", "chefin", "fuhrpark"]` | master, chefin, fuhrpark | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `lib/roles.js:1754` | `DARF_RECHTE_AENDERN = ["master"]` | master | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `lib/roles.js:1754` | `BETRIEBSREGELN_ROLLEN = ["master", "chefin", "teamleiter"]` | master, chefin, teamleiter | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `lib/roles.js:1783` | `DOKUMENTREGEL_ROLLEN = ["master", "chefin", "teamleiter", "verwaltung"` | master, chefin, teamleiter, verwaltung | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/antraege/logic.js:329` | `SICHTBAR_ALLE = ["verwaltung", "einsatzleiter", "lohn", "chefin", "tea` | verwaltung, einsatzleiter, lohn, chefin, teamleiter, master | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/chat/logic.js:560` | `CHAT_ALLES_LESER = ["master", "chefin"]` | master, chefin | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/dateien/components/BaustellenPostfach.jsx:85` | `DARF_LN = ["master", "chefin", "teamleiter", "lnb"]` | master, chefin, teamleiter, lnb | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/dateien/components/BaustellenPostfach.jsx:86` | `DARF_RECH = ["master", "chefin", "teamleiter", "lnb"]` | master, chefin, teamleiter, lnb | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/dateien/components/BaustellenPostfach.jsx:87` | `DARF_TANK = ["master", "chefin", "teamleiter", "kraftstoff", "lnb"]` | master, chefin, teamleiter, kraftstoff, lnb | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/dateien/components/BaustellenPostfach.jsx:93` | `DARF_FOTO = ["master", "chefin", "teamleiter", "einsatzleiter"]` | master, chefin, teamleiter, einsatzleiter | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/datencenter/logic.js:110` | `ALLES_ROLLEN = ["master", "chefin", "teamleiter"]` | master, chefin, teamleiter | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/dokumentation/logic.js:282` | `ALLE_ABTEILUNGEN_PROFILE = ["master", "chefin"]` | master, chefin | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/koordination/logic.js:811` | `BERICHT_LESER = ["chefin", "master", "teamleiter"]` | chefin, master, teamleiter | bestehend: schreiben.berichte_lesen | Rückfall von berichtLeser(), wenn die Matrix leer ist |
| `modules/lohn/rechte.js:26` | `LOHN_STANDARD = ["master", "chefin", "lohn"]` | master, chefin, lohn | bestehend: schreiben.lohn (lohnSchreibRollen) | Rückfall, wenn weder SCHREIB_BEREICHE noch Matrix den Lohn-Bereich kennen |
| `modules/notation/logic.js:545` | `NOTATION_KORREKTUR_ROLLEN = ["master", "chefin", "teamleiter", "einsat` | master, chefin, teamleiter, einsatzleiter | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/papierkorb/logic.js:28` | `VOLL = ["master", "chefin"]` | master, chefin | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/smart/bilanzRepository.js:30` | `BILANZ_PROFILE = ["master", "chefin", "teamleiter", "qm"]` | master, chefin, teamleiter, qm | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/unterkunft/planFreigabe.js:42` | `UK_SUCHE_LESER = ["unterkunft"]` | unterkunft | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/verwaltung/medizinSicht.js:33` | `GESUNDHEIT_REPLI = ["master", "chefin", "verwaltung"]` | master, chefin, verwaltung | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/zeitbefund/abrechnung.js:95` | `ABRECHNUNG_ROLLEN = ["lohn", "chefin", "master"]` | lohn, chefin, master | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/zeitbefund/abrechnung.js:136` | `NACHTRAG_ROLLEN = ["chefin"]` | chefin | — | Rückfall an rechtOderStandard/hatRecht/standard: |
| `modules/zeitbefund/logic.js:234` | `GESEHEN_ROLLEN = ["chefin", "teamleiter", "master"]` | chefin, teamleiter, master | — | Rückfall an rechtOderStandard/hatRecht/standard: |

### 4.3 zuordnung (19) und kein_recht (19)

| Stelle | Code | Rollen | Notiz |
|---|---|---|---|
| `drole_aus_rolle()` (SQL) | `when 'administrator' then 'master'` | administrator, master | drole ↔ rolle |
| `drole_aus_rolle()` (SQL) | `when 'geschaeftsfuehrung' then 'chefin'` | geschaeftsfuehrung, chefin | drole ↔ rolle |
| `drole_aus_rolle()` (SQL) | `when 'materialwirtschaft' then 'material'` | materialwirtschaft, material | drole ↔ rolle |
| `glocke_uebernehmen()` (SQL) | `else 'dispo:' \|\| coalesce(nullif(p.drole, ''), 'master') end as ns` | master | Standard-Namensraum dispo:master für Konten ohne drole |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'master' then 'administrator'::public.rolle` | master, administrator | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'chefin' then 'geschaeftsfuehrung'::public.rolle` | chefin, geschaeftsfuehrung | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'teamleiter' then 'teamleiter'::public.rolle` | teamleiter | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'einsatzleiter' then 'einsatzleiter'::public.rolle` | einsatzleiter | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'statistiker' then 'statistiker'::public.rolle` | statistiker | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'kraftstoff' then 'kraftstoff'::public.rolle` | kraftstoff | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'fuhrpark' then 'fuhrpark'::public.rolle` | fuhrpark | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'verwaltung' then 'verwaltung'::public.rolle` | verwaltung | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'lohn' then 'lohn'::public.rolle` | lohn | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'material' then 'materialwirtschaft'::public.rolle` | material, materialwirtschaft | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'lnb' then 'ln_manager'::public.rolle` | lnb, ln_manager | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'unterkunft' then 'unterkunft'::public.rolle` | unterkunft | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'fahrgemeinschaft' then 'fahrgemeinschaft'::public.roll` | fahrgemeinschaft | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'projektmanager' then 'projektmanager'::public.rolle` | projektmanager | drole ↔ rolle |
| `rolle_aus_drole()` (SQL) | `when p_drole = 'qm' then 'qualitaetsmanagement'::public.rolle` | qm, qualitaetsmanagement | drole ↔ rolle |
| `lib/bugs947/zeitKanal.js:44` | `KANAL_STANDARD = "einsatzleiter"` | einsatzleiter | Standard-Zeitkanal (Vorgabe eines Werts) |
| `lib/kompass.js:569` | `KOMPASS_PROFILE_FUER_SAKRA = ["einsatzleiter", "verwaltung", "lnb"]` | einsatzleiter, verwaltung, lnb | welche Kompass-Sichten für den Sakra-Kanal zusammengelegt werden (Inhalt, kein Zugang) |
| `lib/recht-gedaechtnis.js:48` | `RECHT_LOHN = "lohn"` | lohn | Name eines Gedächtnis-Schlüssels (recht-gedaechtnis.js), keine Rolle |
| `modules/fahrgemeinschaft/glocken.js:39` | `drole !== "einsatzleiter"` | einsatzleiter | Glocken-Kennung (Rolle als Suffix) |
| `modules/koordination/components/Entscheidungsfeld.jsx:94` | `QM_PROFIL = "qm"` | qm | Filter « Qualität » = Befunde mit Besitzer qm (Datenwert) |
| `modules/koordination/components/GfCockpit.jsx:1227` | `akteur === "qm"` | qm | Start-Filter der Ansicht |
| `modules/koordination/components/TeamleiterBereich.jsx:1541` | `KOORD_ROLLEN.includes(r)` | — | Werteliste der Abteilungen (Besitzer/Abteilung wählbar), kein Zugang |
| `modules/koordination/logic.js:40` | `KOORD_ROLLEN = [ "einsatzleiter", "statistiker", "lohn", "kraftstoff",` | einsatzleiter, statistiker, lohn, kraftstoff, fuhrpark, verwaltung, material, lnb, teamleiter, chefin, master, unterkunft, fahrgemeinschaft, projektmanager, qm | Werteliste der Abteilungen (Besitzer/Abteilung wählbar), kein Zugang |
| `modules/koordination/logic.js:153` | `KOORD_ROLLEN.includes(x.besitzerRolle)` | — | Werteliste der Abteilungen (Besitzer/Abteilung wählbar), kein Zugang |
| `modules/koordination/logic.js:733` | `KOORD_ROLLEN.includes(x.abteilung)` | — | Werteliste der Abteilungen (Besitzer/Abteilung wählbar), kein Zugang |
| `modules/koordination/logic.js:1374` | `KOORD_ROLLEN.includes(x.abteilung)` | — | Werteliste der Abteilungen (Besitzer/Abteilung wählbar), kein Zugang |
| `modules/kraftstoff/verbrauchSchaetzung.js:457` | `KS_SCHAETZ_HISTORISCH = "kraftstoff"` | kraftstoff | historische Glocken-Kennung (Kompatibilität) |
| `modules/lohn/components/BueroTab.jsx:303` | `drole === "master"` | master | Anzeigename des Akteurs |
| `modules/lohn/components/BueroTab.jsx:303` | `drole === "chefin"` | chefin | Anzeigename des Akteurs |
| `modules/lohn/components/KlaerungTab.jsx:129` | `drole === "master"` | master | Anzeigename des Akteurs |
| `modules/projekte/repository.js:690` | `drole === "projektmanager"` | projektmanager | Ziel-Ansicht der Glocke |
| `modules/statistik/components/Wirtschaft.jsx:55` | `BESITZER = ["verwaltung", "lohn", "kraftstoff", "material", "fuhrpark"` | verwaltung, lohn, kraftstoff, material, fuhrpark, einsatzleiter, teamleiter, lnb, statistiker | Werteliste möglicher Befund-Besitzer |
| `modules/statistik/logic.js:1914` | `rolle === "fuhrpark"` | fuhrpark | Anzeige-Label |
| `modules/statistik/logic.js:1918` | `rolle === "statistiker"` | statistiker | Anzeige-Label |

## 5. Vorgeschlagene neue Rechte

Nach Regel ① (6491613069) dürfen neue Rechte mit Standard-Vergabe an die heutigen Rollen kommen, eingetragen im `rechte_katalog`. Bestehende Rechte bleiben unberührt.

**Für Tore (8):**

| Recht | Standard (heutige Rollen) und Stellen |
|---|---|
| `antraege.abwesenheit_lesen` | `legacy/App.jsx:4316`, `legacy/App.jsx:4317`, `legacy/App.jsx:13342` |
| `antraege.entscheiden` | `legacy/App.jsx:13163` |
| `antraege.bearbeiten_alle` | `modules/antraege/logic.js:321`, `modules/antraege/logic.js:323` |
| `sonder.qualitaet_filter` | `modules/koordination/components/Entscheidungsfeld.jsx:95`, `modules/koordination/components/Entscheidungsfeld.jsx:528` |
| `sonder.buero_personal_sehen` | `modules/lohn/bueroPersonal.js:131`, `modules/lohn/bueroPersonal.js:132` |
| `sonder.buero_wiederherstellen` | `modules/lohn/bueroPersonal.js:344`, `modules/lohn/bueroPersonal.js:355`, `modules/lohn/bueroPersonal.js:442` |
| `papierkorb.lesen` | `modules/papierkorb/logic.js:31`, `papierkorb_darf_lesen()` (SQL) |
| `papierkorb.leeren` | `papierkorb_leeren()` (SQL) |

**Für Empfänger (48):** `glocke.recht_geaendert`, `glocke.nk`, `glocke.vorschau_ablauf`, `glocke.krank_im_urlaub`, `glocke.au_eskalation`, `glocke.nachfassen`, `glocke.fg_problem`, `glocke.fg_bestaetigung`, `glocke.fg_vorschlag`, `glocke.fg_ablehnung`, `glocke.fg_storno`, `glocke.ziel_poseur`, `glocke.kraftstoff_freigabe`, `glocke.ks_schaetz`, `glocke.ln_standard`, `glocke.ln_ablehnung`, `glocke.rechnung_glocke`, `glocke.dispo_boxen_bei_storno`, `glocke.koordination_leitung`, `glocke.aufgabe_eskalation_ueber`, `glocke.qm_freigabe`, `glocke.nachtrag_eingereicht`, `glocke.nachtrag_abrechenbar`, `glocke.statistik_alarm`, `glocke.uk_abwahl`, `glocke.uk_bedarf`, `glocke.uk_leerstand`, `glocke.unterkunft_nachfass`, `glocke.unterkunft_entscheidung`, `glocke.unterkunft_problem`, `glocke.unterkunft_kapazitaet`, `glocke.unterkunft_zahlung`, `glocke.unterkunft_zuordnung`, `glocke.unterkunft_vertrag`, `glocke.unterkunft_belegung`, `glocke.anfrage_annehmen`, `glocke.bestaetigung_erinnerung_setzen`, `glocke.dokumente_ablauf_pruefen`, `glocke.dokument_ablauf`, `glocke.erinnerung_offen`, `glocke.kraftstoff_anfrage_eingereicht`, `glocke.ln_eingereicht`, `glocke.ln_eskalation_rolle`, `glocke.dokument_planbar`, `glocke.rechnung_zuordnung_vorschlag`, `glocke.tankbeleg_eingereicht`, `glocke.whatsapp_eingang`, `glocke.zuweisung_status`. Alternative mit weniger Rechten: eine Tabelle `glocke_empfaenger_regeln` (Ereignis → Rollen), die die Rechte-Seite pflegt. Das entscheidet der Koordinator.

## 6. Wache

Die Bank `src/__tests__/rechte/rollen-inventar-wache.test.js` hat 13 Tests:
- **① keine neue Stelle:** Jede Stelle, die das Werkzeug heute findet, steht in der datierten Liste. Eine **neue** ist rot.
- **② Mutationsproben** je Art: Vergleich, Liste, Konstante, Einzelkonstante, direkte Verwendung und SQL werden gefunden. Kommentare, Domänen-Namen, Query-Schlüssel und Rückfälle in `rechtOderStandard` werden nicht gefunden.
- **③ Liste vollständig eingeordnet:** Tore und Empfänger nennen ein Recht, und es gibt keine doppelte Signatur.
- **Signatur ohne Zeilennummer:** Datei, Art, Text, Vorkommen.
- **④ Erledigte Stellen** (Umbau) werden genannt, aber nicht rot.

Lauf ohne Liste (leer): **EXIT=1**, alle 185 Stellen gemeldet. Mit Liste: **EXIT=0, 13/13**. Echte Mutationen:
- `drole === "lohn"` in `papierkorb/logic.js`: EXIT=1, genau diese Stelle;
- eine Migration mit `'lohn' = any (aktuelle_rollen())`: EXIT=1, genau diese Stelle.

**Eine bewusst neue Stelle** (z. B. admin_fest oder kein_recht) bekommt einen Eintrag in `scripts/rechte/rollen-inventar-bestand.json` mit Einordnung und Notiz. Das entscheidet der Koordinator.

## 7. Grenzen

- Statisch: **Listen aus Funktionen** (`zustaendigFuer(typ)` in `antraege/logic.js:315`) und abgeleitete Listen (`[...ABRECHNUNG_ROLLEN, "lnb"]`) werden nicht als eigene Stelle erkannt. Rollen in Datenfeldern (`verantwortlich: ["lohn"]` im Prüfassistenten) zählen als Zuständigkeit, nicht als Zugang. Rund 500 weitere Rollen-Arrays sind Query-Schlüssel, Rückfälle in `rechtOderStandard` oder Daten.
- Bezeichner: Gezählt werden `drole`, `rolle`, `role`, `r`, `akteur` und deren Formen. Ein Vergleich über einen ganz anderen Namen (`profil === "qm"`) fällt durch. Die Wache hält aber jede Konstante fest, die damit direkt geprüft wird (`QUALITAET_SIEHT.includes(profil)`).
- `switch (drole) { case "lohn": … }` wird nicht erkannt (Hinweis PRÜFER-7). Heute steht kein solcher `switch` über eine Rolle in `src/`.
- SQL: Policies enthalten heute keinen Rollennamen. Ihre Urteile laufen über Funktionen (`authorize`, `app_state_lesbar`, `aktuelle_rollen`), die selbst inventarisiert sind.
