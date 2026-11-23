# Inventory n°1061-a — cloches emitted WITHOUT an id (code 007d46ec30)

Method: AST scan (@babel/parser) of `src/` excluding tests. Every object literal carrying `an` + `typ` + (`titel` or `text`), with no `id` and no spread that can carry one. Script: `inv2.mjs`.
Result on 007d: **53 sites in 15 files**. Under AN, the id comes either from the emission (explicit: the n°1061 families), or from the central `ohneKvMeldung` when `ziel` names an element (`gx:<typ>:<an>:<ref>`), or stays random when nothing names an element (informational notices: nothing to settle).
The central fix applies to EVERY emission without an id, including those built dynamically (122 `sende`/`sendeAlle` sites with a computed argument). This table lists the literals, where you can see the id.

| # | file:line | builder | typ | an | id under AN |
|---|---|---|---|---|---|
| 1 | `modules/bestaetigung/absenz.js:112` | abwesenheitNotif | `"abwesenheit_konflikt"` | `"dispo:einsatzleiter"` | none: no element reference → random id |
| 2 | `modules/fahrgemeinschaft/repository.js:636` | meldeTeilnehmer | `typ` | `"ma:" + fg.fahrer.maId` | none: no element reference → random id |
| 3 | `modules/fahrgemeinschaft/repository.js:640` | meldeTeilnehmer | `typ` | `"ma:" + m.maId` | none: no element reference → random id |
| 4 | `modules/fahrgemeinschaft/repository.js:647` | meldeTeilnehmer | `typ` | `"dispo:" + drole` | none: no element reference → random id |
| 5 | `modules/fahrgemeinschaft/repository.js:651` | meldeTeilnehmer | `typ` | `"dispo:fuhrpark"` | none: no element reference → random id |
| 6 | `modules/ln/klaerung.js:108` | - | `"ln_klaerung"` | `"dispo:einsatzleiter"` | `ln-klaerung-frage:<klärung>` (explicit) |
| 7 | `modules/ln/klaerung.js:137` | - | `"ln_klaerung"` | `"dispo:lnb"` | `ln-klaerung-antwort:<klärung>` (explicit) |
| 8 | `modules/ln/hooks.js:267` | notifySakra | `"ln_akzeptiert"` | `"ma:" + id` | none: no element reference → random id |
| 9 | `modules/notifications/ereignisse.js:213` | baustelleStorniertNotif | `"baustelle_storniert"` | `"ma:" + maId` | none: no element reference → random id |
| 10 | `modules/notifications/ereignisse.js:238` | schichtProblemNotif | `"schicht_problem"` | `"dispo:teamleiter"` | none: no element reference → random id |
| 11 | `modules/notifications/ereignisse.js:841` | materialMitgenommenNotif | `"material_mitgenommen"` | `"dispo:material"` | none: no element reference → random id |
| 12 | `modules/notifications/ereignisse.js:916` | materialRueckgabeFaelligNotif | `"material_rueckgabe_faellig"` | `"ma:" + maId` | none: no element reference → random id |
| 13 | `modules/notifications/ereignisse.js:1070` | materialVorschlagEntschiedenNotif | `"material_vorschlag_entschieden"` | `"dispo:einsatzleiter"` | none: no element reference → random id |
| 14 | `modules/notifications/ereignisse.js:1083` | materialRueckgabePruefungNotif | `"material_rueckgabe_pruefung"` | `"dispo:material"` | none: no element reference → random id |
| 15 | `modules/notifications/ereignisse.js:1096` | materialRueckgabeEntschiedenNotif | `ok ? "material_rueckgabe_akzeptiert" : "material_r` | `"ma:" + maId` | none: no element reference → random id |
| 16 | `modules/notifications/ereignisse.js:1126` | materialUebergabeAnnahmeNotif | `abgelehnt ? "material_uebergabe_abgelehnt" :` | `"dispo:material"` | none: no element reference → random id |
| 17 | `modules/notifications/ereignisse.js:1441` | organisationVorgeschlagenNotif | `"aufgabe_organisation"` | `"dispo:" + zugewiesenVon` | none: no element reference → random id |
| 18 | `modules/notifications/ereignisse.js:1453` | organisationAkzeptiertNotif | `"aufgabe_organisation_ok"` | `"dispo:" + besitzerRolle` | none: no element reference → random id |
| 19 | `modules/notifications/ereignisse.js:1474` | organisationZurueckgezogenNotif | `"aufgabe_organisation_zurueckgezogen"` | `"dispo:" + besitzerRolle` | none: no element reference → random id |
| 20 | `modules/notifications/ereignisse.js:1525` | aufgabeGeloeschtNotif | `"aufgabe_geloescht"` | `"dispo:" + zugewiesenVon` | none: no element reference → random id |
| 21 | `modules/notifications/ereignisse.js:1664` | rechtEntzogenNotif | `"recht_geaendert"` | `kontoAdresse(id)` | none: no element reference → random id |
| 22 | `modules/statistik/entscheidungen.js:111` | - | `"statistik_entscheidung"` | `"dispo:" + (daten.verantwortlichDrole //` | none: no element reference → random id |
| 23 | `modules/statistik/entscheidungen.js:425` | - | `"statistik_regeln"` | `"dispo:" + an` | none: no element reference → random id |
| 24 | `modules/statistik/befunde.js:156` | - | `"statistik_befund"` | `"dispo:" + b.besitzerRolle` | `statistik-befund:<befund>` (explicit) |
| 25 | `modules/statistik/befunde.js:183` | - | `"statistik_befund"` | `"dispo:" + b.besitzerRolle` | none: dynamic ziel `{view, baustelle}` names no element → random id |
| 26 | `modules/statistik/befunde.js:223` | - | `"statistik_befund"` | `"dispo:" + an` | none: dynamic ziel `{view, baustelle}` names no element → random id |
| 27 | `modules/statistik/befunde.js:250` | - | `"statistik_befund"` | `"dispo:" + b.besitzerRolle` | none: dynamic ziel `{view, baustelle}` names no element → random id |
| 28 | `modules/statistik/befunde.js:297` | - | `"statistik_befund"` | `"dispo:" + b.besitzerRolle` | none: dynamic ziel `{view, baustelle}` names no element → random id |
| 29 | `modules/statistik/befunde.js:324` | - | `"statistik_befund"` | `"dispo:" + b.besitzerRolle` | none: dynamic ziel `{view, baustelle}` names no element → random id |
| 30 | `modules/statistik/repository.js:360` | - | `"statistik_zuordnungen_zurueck"` | `"dispo:statistiker"` | none: no element reference → random id |
| 31 | `modules/statistik/repository.js:436` | - | `"statistik_zuordnungen_entschieden"` | `"dispo:statistiker"` | none: no element reference → random id |
| 32 | `modules/statistik/repository.js:769` | - | `"statistik_kosten_zurueck"` | `"dispo:statistiker"` | none: no element reference → random id |
| 33 | `modules/unterkunft/repository.js:1335` | - | `"unterkunft_zuordnung_geaendert"` | `"dispo:" + drole` | `uk-zuordnung-angelegt:<drole>:<zuordnung>` (explicit) |
| 34 | `modules/unterkunft/repository.js:1489` | - | `"unterkunft_zuordnung_wieder_geoeffnet"` | `"dispo:" + drole` | `uk-zuordnung-offen:<drole>:<zuordnung>` (explicit) |
| 35 | `modules/unterkunft/repository.js:1612` | - | `"unterkunft_vertrag_wieder_geoeffnet"` | `"dispo:" + drole` | `uk-vertrag-offen:<drole>:<vertrag>` (explicit) |
| 36 | `modules/unterkunft/repository.js:1674` | - | `"unterkunft_vertrag_beendet"` | `"dispo:" + drole` | none: no element reference → random id |
| 37 | `modules/unterkunft/repository.js:1700` | - | `"unterkunft_vertrag_storniert"` | `"dispo:" + drole` | none: no element reference → random id |
| 38 | `modules/kraftstoff/repository.js:392` | - | `"kraftstoff_freigabe"` | `"dispo:" + drole` | none: no element reference → random id |
| 39 | `modules/kraftstoff/repository.js:811` | - | `"tankbeleg_differenz"` | `"ma:" + maId` | none: no element reference → random id |
| 40 | `modules/kraftstoff/repository.js:815` | - | `"tankbeleg_eingereicht"` | `"dispo:kraftstoff"` | `tankbeleg-eingereicht:<beleg>` (explicit) |
| 41 | `modules/kraftstoff/repository.js:1378` | - | `"kraftstoff_anfrage_angenommen"` | `"ma:" + a.maId` | none: no element reference → random id |
| 42 | `modules/kraftstoff/repository.js:1534` | - | `"tankbeleg_ergaenzt"` | `"dispo:kraftstoff"` | `tankbeleg-ergaenzt:<beleg>` (explicit) |
| 43 | `modules/kraftstoff/repository.js:1539` | - | `"tankbeleg_korrektur"` | `"ma:" + maId` | none: no element reference → random id |
| 44 | `modules/kraftstoff/repository.js:1643` | - | `"kraftstoff_anfrage_abgelehnt"` | `"ma:" + a.maId` | none: no element reference → random id |
| 45 | `modules/kraftstoff/repository.js:3668` | doppelbelegFreigebenTor | `"tankbeleg_doppelt_freigegeben"` | `"ma:" + v.maId` | none: no element reference → random id |
| 46 | `modules/kraftstoff/repository.js:3696` | doppelVersuchVerwerfenTor | `"tankbeleg_doppelt_verworfen"` | `"ma:" + v.maId` | none: no element reference → random id |
| 47 | `modules/demo/global.js:954` | werksReset | `"werksreset"` | `"dispo:chefin"` | none: no element reference → random id |
| 48 | `modules/lohn/klaerung.js:585` | - | `"lohn_klaerung"` | `"dispo:lohn"` | `lohn-klaerung-antwort:<fall>` (explicit, payroll) |
| 49 | `lib/backup.js:644` | backupSpur | `"backup_erstellt"` | `"dispo:chefin"` | none: no element reference → random id |
| 50 | `lib/backup.js:740` | wiederherstellungGlocke | `typ` | `"dispo:chefin"` | none: no element reference → random id |
| 51 | `lib/planung/bestaetigteSchichtSchutz.js:151` | entzugMeldung | `"schicht_entfernt"` | `"ma:" + clean(maId)` | `gx:schicht_entfernt:<an>:wi=…|weekTag=…|block=…|tag=…` (central) |
| 52 | `legacy/App.jsx:9533` | meldeEntfernt | `"schicht_entfernt"` | `"ma:"+id` | `gx:schicht_entfernt:<an>:wi=…|weekTag=…|block=…|tag=…` (central) |
| 53 | `legacy/App.jsx:12924` | tagRuecknahme | `"bestaetigung_zurueckgenommen"` | `"ma:"+m.id` | `gx:bestaetigung_zurueckgenommen:<an>:wi=…|weekTag=…|block=…|tag=…` (central) |

Totals: explicit 9 · central (gx) 3 · no reference (random id) 41.
