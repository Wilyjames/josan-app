# Inventaire profond des circuits métier (Abläufe) — josan-app

> Base lue : worktree `/home/user/wt-audit`, commit `eab71a3d38` (merge `m3/train49`), lu le 30.11.2026.
> Lecture du code uniquement : `src/modules/*` (72 modules), `src/legacy/App.jsx` (22 520 lignes, parcouru par grep),
> `src/lib`, `src/data`, `supabase/migrations` (1 191 fichiers ; 2 003 fonctions SQL, 390 triggers encore vivants
> après les `drop trigger`, 23 tâches `cron.schedule`) et `supabase/functions` (10 Edge Functions).
> Aucune base n'a été interrogée. Aucun nom de personne.
> Les « trous » listés sont des **CANDIDATS** à vérifier par l'audit : ce ne sont pas des constats.

---

## 0. Mécanique commune (à lire une fois, valable pour tous les circuits)

### 0.1 Acteurs (`drole`, `src/lib/roles.js:198-540`)
| drole | Rôle métier | Vues propres (extrait de `DISPO_ALLOW`) |
|---|---|---|
| `master` | Administrator | tout + `diagnose` |
| `chefin` | Geschäftsführung (GF) | `gfcockpit`, `berichte`, `entscheidungen`, `koord`, tout le métier |
| `teamleiter` | Teamleiter / coordination | `koord`, `todosall`, `ziele`, `ueberwachung`, `ln`, `antr`, `fzteam`… |
| `einsatzleiter` | Disposition / Einsatzplanung | `plan`, `wa`, `unbest`, `durchfuehrung`, `antr`, `abwesenheiten`, `notation`, `fz*` |
| `lnb` | LN-Management | `ln`, `speicher` |
| `lohn` | Lohnbuchhaltung | `lohn`, `lohnmonat`, `lohnauto`, `loehne`, `unbest`, `durchfuehrung`, `fuel`, `antr`, `urlaubverw` |
| `kraftstoff` | Tank-Manager | `fuel`, `fz*` (lecture) |
| `fuhrpark` | Fuhrpark | `fz*` |
| `material` | Materialwirtschaft | `material`, `matverfolgung` |
| `verwaltung` | Verwaltung / Personal | `dokumente`, `schulungen`, `urlaubverw`, `bestaetigungen`, `kosten`, `psakleidung`, `medizinisch`, `stamm` |
| `unterkunft` | Unterkunft | `unterkunft` |
| `fahrgemeinschaft` | Fahrgemeinschaft | `fahrgemeinschaft` |
| `statistiker` | Statistik | `rentab`, `statzuord`, `statkosten`, `defizit` |
| `projektmanager` | Projekte | `projekte`, `rentab` |
| `qm` | Qualitätsmanagement | `qmcockpit`, `abweichungen`, `auditmappe` |
| `mitarbeiter` | MA (app mobile `MA`, `App.jsx:19530`) | Heute, Plan, Team, Stunden, Profil ; fonction **Sakra** (chef de poste) = MA avec fonction, pas un drole |

Socle de toutes les vues Dispo : `STATS_BASE` (`roles.js:197`) = `lage, plan, quartal, bilanz, monat, postfach, datencenter, dokumentation, abweichungen, assistent`.
Routage des vues : `Dispo` (`App.jsx:3983`) aiguille `view===…` vers les composants (`PlanEdit` 6934, `Antraege` 13162, `LnManagementView`, `KraftstoffFuelView` 14983, `MaterialView` 15411, `LohnMonatView` 16213, `FinanzenView` 17008, et les « Bereich » de modules : `FuhrparkBereich`, `VerwaltungBereich`, `TeamleiterBereich`, `StatistikBereich`, `UnterkunftBereich`, `FahrgemeinschaftBereich`, `ProjekteBereich`, `ProjektierungBereich`, `DokumentationBereich`, `LohnBereich`, `SakraLnBereich`, `StellungnahmeBereich`, `SonstigeAntraegeBereich`, `DurchfuehrungBoard`, `AbwesenheitenView`, `MsgsView`, `GfCockpit`).

### 0.2 Stockage : deux mondes
- **KV** : table `app_state`, une ligne par clé `state:<domaine>` (blob JSON) — `sGet`/`sSet` (`src/lib/storage.js:824`). Les plans sont sous `plan:week:<KW>`. Écriture par ligne d'entrée possible via `kv_zeilen_setzen` (`src/lib/schreibZeile.js:102`) sous les interrupteurs `schreib_zeile.<domaine>`. Le MA écrit par `app_state_eigen_schreiben(_zeile)` (`src/lib/kvEigen*.js`).
- **Tables** relationnelles (schichten, zuweisungen, leistungsnachweise, kraftstoff_anfragen, tankbelege, notifications, tagesbericht_*, arbeitsunfaelle, team_anforderung…), lues quand `app_config.read_from.<domaine> = "tables"` (`src/data/backendFlag.js` ; défaut `kv`).
- **Portes communes de l'écriture KV** (triggers sur `app_state`) : `app_state_schreibrechte_garde_trg` (matrice `app_state_schreibmatrix`), `trg_000_app_state_key_unveraenderlich`, `trg_15_app_state_ma_eigene`, `trg_16_app_state_teilrecht`, `trg_17_app_state_feldprojektion`, `trg_19_app_state_listen_wache`, `trg_97_schreib_quittung`, `trg_98_version_halten`, `trg_99z_app_state_stempel`, `trg_95_kv_spiegel` (copie vers tables), `trg_93_app_state_listen_papierkorb`. Les portes **par domaine** sont citées dans chaque circuit.

### 0.3 Cloche (Glocke) et push
- Fabrique : `notificationsRepository.sende/sendeAlle` (`src/modules/notifications/repository.js`), RPC `glocke_senden`/`glocke_zurueckziehen`/`glocke_lesestand` ; stockage `state:notifv2` (KV) ou table `notifications` (`read_from["notifications:kv"]="aus"` → tables seules).
- Adresses (`notifications/logic.js`) : `dispo` (tronc commun), `dispo:<drole>`, `ma:<id>`, `ma:*`, `konto:<id>`.
- Triggers : `notifications.trg_00_schutz`, `trg_01_fremder_absender_fest`, `trg_05_dispo_dm_stumm`, `trg_10_waechter_recht`, `trg_80_lesestand_folgt`.
- Push : Edge Function `push-dispatch`, cron `push-uhr` (chaque minute), `push-abo-erinnerung`.
- **Wächter** : beaucoup de rappels sont calculés **dans le navigateur** d'un profil connecté (`MaterialWaechter`, `FuhrparkWaechter`, `FuehrerscheinWaechter`, `UnterkunftWaechter`, `KoordinationWaechter`, `AbwesenheitWaechter`, `LvWaechter`, `UebertragVerfallWaechter`). L'horloge serveur `waechter_uhr` (cron `*/5`) existe, mais `notifications/waechterUhr.js:21` : « HEUTE FÜHRT DER SERVER KEINE FAMILIE » (aucune famille reprise par le serveur).
- Crons qui sonnent : `bestaetigung-ep-erinnern` (06:41), `dokumente-ablauf` (06:00), `ma-fristen-glocken` (06:23), `notify-auto-taeglich` (06:41, sous `notify:auto_taeglich`), `unterkunft-fristen-glocken` (05:47, sous `unterkunft:fristen_server`), `team-anforderung-auto-erinnern` (*/15), `tagesbericht-auto-erinnerung-*` (06:30/07:30, 14:00/15:00 en semaine), `smart-dauerauftraege` (*/15), `papierkorb-frist` (02:41), `s2-profil-austritt` (01:07).

### 0.4 Journal (Verlauf)
`logEreignis` (`src/lib/verlauf.js`) → `state:eventlog` / `state:eventlog_tag_*` ou table `event_log` (triggers `trg_00_geheim_maskieren`, `trg_98_audit_kette`, `trg_05_richtigstellung_recht`). Presque chaque geste ci-dessous y écrit ; ce n'est rappelé que lorsqu'il fait partie du circuit.

### 0.5 Légende des tableaux d'étapes
`Acteur` · `Écran (fichier)` · `Geste (fonction)` · `Stockage` · `Porte serveur` · `Cloche → étape suivante` · `read_from`.
« — » = rien trouvé à la lecture.

---

# A. CHANTIER : PLANIFIER, CONFIRMER, EXÉCUTER, JUSTIFIER

## C01-PLAN — Wochenplanung puis envoi du plan (Plan senden)
**Acteurs** : einsatzleiter (écrit), teamleiter/chefin/master (écrivent selon la matrice), verwaltung (sperres documentaires), MA (destinataire).

| # | Acteur | Écran (fichier) | Geste | Stockage | Porte serveur | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | einsatzleiter | `PlanEdit` (`App.jsx:6934`), `KastenAuftrag`, `NamensWahl`, `PlanungsPanel`, `AssistentPanel` (`modules/einsatzsteuerung/components`) | créer la semaine (`addWeek`), Baustellen-Kasten, nom dans la case (`namensPatch`, `zuweisNotifFreigeben` `App.jsx:9634`), duplication/übertragen | `plan:week:<KW>` (KV) ; tables `plan_wochen`, `plan_bloecke`, `schichten`, `zuweisungen` (RPC `plan_woche_schreiben`, `plan_woche_schreiben_zeile`, `plan_index_setzen`) | `trg_14_plan_week_monat_zu` (mois clos), `trg_14_plan_week_kopie_wache`, `zuweisungen.trg_01_plan_sperre`, `arbzg_schicht_tor`/`arbzg_zuweisung_tor`/`arbzg_zeile_tor`, `trg_000_d8_zu`, `trg_17_lohn_monat_zuweisung` | **aucune** : `zuweisungStill()` (`einsatzsteuerung/planStille.js`, `PLANUNG_IST_STILL = true`) — la planification est silencieuse | `planung` (kv/tables), `planung:nur_schreiben_plan`, `plan.sperre_serveur`, `planung:monat_zu_server`, `planung:arbzg_streng`, `plansperre.je_funktion`, `planung:vertrag_kontingent_1119`, `d8:zuweisungen_zu`, `d8:ohne_zuweisungen` |
| 2 | einsatzleiter | `PlanKonflikte`, `WochePruefen`, `KontingentPanel` | contrôle : `wochePruefen`, `darfEingeplantWerden` (`einsatzsteuerung/logic.js`), `expiredCerts`, `abwesenheitAm`, Kontingent | lecture `state:verwaltung`, `state:qualis`, `state:antraege`, `state:personalakte` | `vertrag_kontingent_freigabe_setzen` (Freigabe au-delà du contrat, `stammdaten/PlanungNachVertrag.jsx`), `arbzg_ausnahme_setzen_ref_bs` | — | `planung:vertrag_kontingent_*`, `planung:arbzg_streng`, `planung:zutun_abgelehnt` |
| 3 | einsatzleiter | `PlanSendenKnopf` / bouton du Wochenplan | `planAnAlleSenden` (`einsatzsteuerung/planSenden.js:821`) : exclut absents (`abwesenheitsLeser`) et refus (`abgelehntLeser`), un message par personne | `state:wa` (copie envoyée), `state:wa_ohne`, `state:msgs` (message plan), table `wochenplan_versand` | `planNichtGespeichert` (client, sous `planung:senden_nur_gespeichert_1122`) | `schichtZuweisungNotif` (`ereignisse.js:459`, `ma:<id>`, typ `schicht_zuweisung`) + message chat | `mae:client`, `schicht:nach_versand_streng`, `einsatzsteuerung:avis_nur_offen_1128`, `plan:nicht_gesendet_plan_am` |
| 4 | MA | `MA` → onglet Plan (`maDesign2/plan/Plan.jsx`, `modules/ma/MaPlan.jsx`) | voir la semaine ; la case n'existe pour lui qu'une fois envoyée (`zelleSichtbar`, `weltFuerMa`, `planSenden.js:221-241`) | lecture `state:wa` + plan | `ma:schichten_nur_versendet` (lecture) | → C02 | `ma:schichten_nur_versendet`, `schicht:nach_versand_streng` |
| 5 | einsatzleiter | `NichtGesendetMarke`, `PlanNichtGesendetHinweis` | repérer les cases modifiées non renvoyées (`nichtGesendeteSchichten`) | `state:wa` | — | — | `plan:nicht_gesendet_plan_am` |

**États d'une case** : vide → planifiée (non envoyée) → envoyée (`state:wa`) → [C02] offen/bestätigt/abgelehnt/pendeln → [C04] geändert / storniert / Ausfall.
**Jonctions** : → C02 (Bestätigung), C04 (Änderung), C05 (WhatsApp), C14 (Material planifié : `materialGeplantNotif` → `dispo:material`), C16 (Fahrgemeinschaft dérivée du plan), C17 (Unterkunft-Bedarf), C19 (Projektierung : `projektierungMeldungen` sur les Schichten qui citent un Sicherungsplan), C25 (absences exclues), C40 (Sperre documentaire), C10 (LN attendu par Schicht), C36 (trajets véhicules).
**Trous candidats** :
- l'affectation ne sonne jamais avant l'envoi (voulu) ; une case **retirée après envoi** dépend de `meldeEntfernt`/`schicht_entfernt` (`App.jsx:9533`) et de `einsatzsteuerung:entfernt_wieder_senden_1121` (AUS) ;
- `trg_70_benachrichtigung` (zuweisungen) ne pose plus que des `erinnerungen` (`20261031123601_qcm_e2_glocke_nur_aus_der_app.sql`) : en monde « tables », aucune cloche serveur à l'affectation ;
- double source de vérité KV `plan:week:*` / tables selon `read_from.planung`.

## C02-BEST — Bestätigung de la Schicht (Zusage / Absage / Pendeln)
**Acteurs** : MA, einsatzleiter (suivi, réponse stellvertretend), verwaltung (vue `bestaetigungen`).

| # | Acteur | Écran | Geste | Stockage | Porte serveur | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA | `SchichtBestaetigung.jsx`, `GanzeWocheLeiste.jsx` (module `bestaetigung`), plan MA | `schichtBestaetigen` / `wocheBestaetigen` (`bestaetigung/befehle.js:133,246`) ; refus avec motif (`ablehnungsMotiv`) | `state:conf2` (tri-état par Schicht, clé `wKey`/`sKey`), legacy `state:conf` ; RPC `woche_bestaetigen` ; tables `schicht_bestaetigungen`, `wochen_bestaetigungen` | `trg_15y_conf2_vorbei` (plus de réponse après la fin de Schicht), `trg_15y_conf_v1`, `trg_17_lohn_monat_conf2_ds` (mois clos), `trg_15_app_state_ma_eigene` | `zuweisungStatusNotif` → `dispo:einsatzleiter` typ `zuweisung_status` (`bestaetigung/repository.js:383,420`) | `bestaetigung:plan_tor_1121`, `bestaetigung:kollision_gehalten_1121`, `bestaetigung:woche_ablehnung_kommend`, `ma:homonym_kein_namensrueckfall`, `schicht:nach_versand_streng` |
| 2 | einsatzleiter | `UnbestaetigtBoard`, `BestaetigungsStand` (vue `unbest`, `App.jsx`) | suivre les non-confirmés (`useUnbestaetigt`, `offeneVon`) ; relance par paliers (`relanceStufe`, `erinnerungsGlocken`) | `state:erinner` ; RPC `bestaetigung_erinnerungen_woche` ; table `bestaetigung_erinnerungen` | cron `bestaetigung-ep-erinnern` → `bestaetigung_einsatzplanung_erinnern()` (typ `bestaetigung_offen` → `dispo:einsatzleiter`) | relance au MA (`bestaetigung:erinnern_glocke_1121`) | `bestaetigung:erinnerung_ep_server`, `bestaetigung:erinnerung_server` |
| 3 | einsatzleiter | `AblehnungKorrigieren.jsx`, board | réponse **stellvertretend** (`rueckmeldungErfassen`) ou correction d'un refus (`ablehnungKorrigieren`) | `state:conf2` | `trg_15z_conf2_ad5_stellvertretend` | `bestaetigung_zurueckgenommen` → `ma:<id>` (`App.jsx:12924`, `conf2RejeuTor.js:132`) | `bestaetigung.stellvertretend_nur_app`, `bestaetigung:zuruecknehmen_refus_bleibt_1121` |
| 4 | MA | plan MA | changer d'avis (dernière décision gagne) ; retrait (`RueckzugHinweis`, `rueckzugGrund`) | `state:conf2` | idem étape 1 | `zuweisung_status` | `rueck:sperre_alle_schichten` |
| 5 | système | `absenz.js` | conflit avec absence (`abwesenheitsKonflikte`) | — | — | `abwesenheit_konflikt` → `dispo:einsatzleiter` et `ma:<id>` | `abwesenheit:kollision_zukunft_abgelehnt` |

**États** : `offen` → `bestaetigt` | `abgelehnt` | `pendeln` ; `bestaetigt` → `offen` si la Schicht change (`bestaetigungErneutNoetig`, `versionierung.js`) ; après la fin de Schicht : réponse MA refusée, seule la Dispo répond.
**Jonctions** : → C03 (refus → Ersatz), C04 (re-confirmation après changement), C08 (Ist « fehlt: Bestätigung durch den Disponenten », `zeitbefund/istDurchfuehrung.js:17`), C27 (heures comptées si bestätigt), C05 (retour WhatsApp).
**Trous candidats** : refus sans remplaçant trouvé → aucune fin forcée (reste « abgelehnt » sur le board) ; relances serveur derrière interrupteur (`bestaetigung:erinnerung_ep_server`) sinon dépendantes d'un écran ouvert ; identité par nom (`wKey`) avec bascule maId progressive.

## C03-ERSATZ — Refus → chaîne de remplacement (Ersatzkette) et Planungsfälle
**Acteurs** : einsatzleiter, MA remplaçant, teamleiter/chefin (Freigabe de chaîne).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | einsatzleiter | `ErsatzKetteHost`, `ErsatzVorbereiten`, `ErsatzSimulation`, `KetteSteuerung` (`modules/ketten`), `ErsatzListe` | préparer une chaîne d'Ersatz (`ersatzListe`, `ersatzSimulieren`) | `state:ketten`, `state:verf` (disponibilités) | — | `kette_freigabe_noetig` → `dispo:<r>` (`lib/ketten/repository.js:554`) | `smart.zwilling_woche`, `ketten.ja_an_ersatz` |
| 2 | MA remplaçant | plan MA | répondre à `schicht_bestaetigung` (`lib/ketten/repository.js:399`) | `state:conf2` | cf. C02 | `ersatz_information` → `dispo:<r>` (`:430`) | — |
| 3 | einsatzleiter | `PlanungsVergleich`, Fälle | documenter un `planungs_fall` | `state:planungsfaelle` / table `planungs_faelle` | `presence.trg_60_presence_konflikt` (`presence_genehmigt_pruefen` ouvre un Fall) | — | — |

**États** : chaîne préparée → Freigabe nötig → proposée au remplaçant → acceptée (`ketten.ja_an_ersatz`) / refusée → suivant.
**Trous candidats** : la chaîne n'a pas d'état « épuisée » visible côté GF ; `planungs_faelle` sans écran de clôture clairement identifié.

## C04-AEND — Changement après envoi, Storno, Ausfall, Schicht retirée, Baustelle supprimée
**Acteurs** : einsatzleiter → MA ; material, fahrgemeinschaft, lohn en aval.

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | einsatzleiter | `PlanEdit`, `SchichtDetail` | changer horaire/lieu → `schichtAenderungNotif` (`ereignisse.js:511`), `uhrzeitAenderungNotif`, `startpunktGeaendertNotif` | `plan:week:*` / `schichten` (`trg_10_version`, `trg_50_version_sync`) | `schicht:nach_versand_streng` (édition gardée après envoi) | `schicht_aenderung`, `schicht_uhrzeit_geaendert`, startpunkt → `ma:<id>` (sonne au geste, voulu) | `schicht:nach_versand_streng`, `ma:startpunkt_meldung` |
| 2 | einsatzleiter | statut de Schicht (Erfolgreich/Ausfall/Storniert/Problem, `App.jsx`) | `stornoNotifikationen` (`ereignisse.js` : `STORNO_STATUS`) | idem | `schichten.trg_70_storno_benachrichtigung` (désactive les `erinnerungen`), `trg_74_chat_archiv` | `baustelle_storniert` → `ma:<id>` (`ereignisse.js:214`) ; retrait si la Schicht revient (`hinfaelligeStornoNotifs`) ; `schicht_problem` → `dispo:teamleiter` (`:239`) | `plan:storno_grund_pflicht`, `glocke:absage_zurueckziehen_1124` |
| 3 | einsatzleiter | `PlanEdit` | retirer un MA (`meldeEntfernt`) | idem | `bestaetigteSchichtSchutz` (`lib/planung/bestaetigteSchichtSchutz.js:152`) | `schicht_entfernt` → `ma:<id>` (`App.jsx:9533`) | `plan:schicht_entfernt_maid_1122`, `einsatzsteuerung:entfernt_wieder_senden_1121` |
| 4 | einsatzleiter | Stammdaten Baustelle | supprimer une Baustelle (RPC `baustelle_loeschen_vorschau`, `baustelle_tabellen_loeschen`, `baustellen_loeschlauf_*`) | `state:baustelle_delete_audit` ; tables `baustellen_loeschungen` | `baustelle_lohnmonate_gesperrt` | `baustelle_geloescht` → `ma:<id>` (`ereignisse.js:302`), `material_baustelle_entfallen` → `dispo:material` (`lib/baustelleCascade.js:847`) | `projekte:loeschen-nur-mit-nachtrag` |
| 5 | aval | — | cascades : Tausch/Antrag `entfallen` (`antraege/repository.js:263`), Fahrgemeinschaft `stornoKaskade`, Material entfallen | voir circuits | — | `antrag_entfallen` → MA + `dispo:<drole>` | — |

**États Schicht** : geplant → geändert (version+1, re-confirmation) | Storniert | Ausfallschicht (bezahlt/unbezahlt) | Problem | Erfolgreich.
**Jonctions** : → C02 (re-confirmation), C27 (Ausfall bezahlt/unbezahlt = paie : `statusWirkung`, `lib/lohn.js`), C16, C14, C22.
**Trous candidats** : statut « Problem » n'a pas d'état de résolution trouvé ; la cascade est client (une coupure en milieu de cascade = moitié appliquée ? cf. `lib/kaskade-journal.js`, `schreib_zeile.kaskade_journal` AUS).

## C05-WA — Export WhatsApp et Rückmeldung
**Acteurs** : einsatzleiter, MA (hors app).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | einsatzleiter | `WhatsAppExport` (`App.jsx:12799`, vue `wa`) | texte par personne, marquer envoyé (`waPersonGesendet`, `waGesendet`) | `state:wa`, `state:wa_ohne` | — | — | `ma:wa_ohne_verbergen` |
| 2 | einsatzleiter | board Bestätigung | saisir le retour (`rueckmeldungErfassen` → `rueckmeldungValidieren`, `bestaetigung/befehle.js:284-367`) | `state:warueck` ; table `whatsapp_rueckmeldungen` | `whatsapp_rueckmeldungen.trg_00_entscheid_schutz`, `trg_70_eingang` (`whatsapp_eingang_benachrichtigen`) | `whatsapp_rueckmeldung` → `dispo` | — |
| 3 | einsatzleiter | idem | `rueckmeldungZuruecknehmen` | idem | — | — | — |

**États** : envoyé → retour erfasst → validé (projection en `state:conf2`) | zurückgenommen.
**Trous candidats** : la saisie d'un retour sans identité forte du répondant (nom) ; aucun lien automatique vers le MA dans l'app.

## C06-PRAES — Check-in / Präsenz sur le chantier
**Acteurs** : MA, Sakra (chef de poste, MA), einsatzleiter.

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA | `HeuteHeld` (`maHeute/components`), `MaTeamHeld`, `MaSonstigeAntraege` | `statusMelden` unterwegs/vor Ort/Feierabend (`antraege/checkinStatus.js:50`), `checkinBuchen` | table `ma_checkin_status` (RPC `ma_status_melden`/`ma_status_lesen`), `checkins` (`trg_05_basis`) | RPC | — | `heute.fahrgemeinschaft` |
| 2 | Sakra | `Zeiterfassung.jsx` (sicht `sakra`) | Präsenz anwesend/abwesend (`zeitbefund/repository.js` ~380) | `state:anwesen` + `state:zeitbefunde` | `trg_15z_app_state_ist_pruefung` (indirect), `sakraFehler` (équipe/jour) | si abwesend : `zeitbefund_gemeldet` → `dispo:einsatzleiter` (`zeitbefund/repository.js:406`) | `ze:sakra_rolle_knoepfe_aus`, `sakra:grund_neutral_1122` |
| 3 | einsatzleiter | `PraesenzKontrolle.jsx`, `PlanPraesenz` | qualifier l'absence (`praesenzAktion`, `AUSFALL_GRUENDE` : nicht erschienen, krank, …) ; contrôle par chantier `KONTROLL_STATUS` | `state:elkontrolle` (`durchfuehrung/kontrolle.js`), table `einsatz_kontrollen` | — | `checkin_korrigiert` → `ma:<id>` (`dispoteam/komm/checkinKorrekturGlocke.js`) | `durchfuehrung.kontrolle_cadenas`, `zeit:checkin_korrektur_glocke_1121`, `zeitbefund:qualifiziert_glocke_1121` |

**États Präsenz** : `offen` → `anwesend` | `abwesend` (→ qualifié) ; Kontrolle : noch nicht gemeldet → vom SAKRA gemeldet → Abweichung gemeldet → in Klärung → vom Einsatzleiter bestätigt → abgeschlossen.
**Jonctions** : → C07, C08, C21 (krank), C39 (Pünktlichkeit : `puenktlichkeitBuchen`).
**Trous candidats** : deux canaux de présence (ma_checkin_status côté MA, state:anwesen côté Sakra) non réconciliés ; « in Klärung » sans écran dédié identifié.

## C07-DURCH — Durchführung (constat) et clôture du chantier
**Acteurs** : einsatzleiter, lohn, verwaltung (krank).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | einsatzleiter / lohn | `DurchfuehrungBoard.jsx` (vue `durchfuehrung`, `App.jsx:5758`) | `durchgefuehrt` / `nicht_durchgefuehrt` + motif (`durchfuehrungRepository`, `hakenSetzen`) | `state:durchfuehrung` | `trg_17_lohn_monat_conf2_ds` (mois clos) | `schicht_erfasst` / `schicht_nicht_durchgefuehrt` → `ma:<id>` (`durchfuehrung/repository.js:385,467`) ; motif krank → `krank_aus_durchfuehrung` → `dispo:verwaltung` (`:352`) | `durchfuehrung:plan_tor_1121`, `durchfuehrung.haken_mit_grund`, `durchfuehrung.masse_gesehen`, `notation:abzug_nach_grund` |
| 2 | einsatzleiter | board | rouvrir (`wiederoeffnenMitGrund`), krank zurück (`krankZurueckMelden`) | idem | — | `krank_aus_durchfuehrung_zurueck` → `dispo:verwaltung` | `durchfuehrung.wiederoeffnen_mit_grund`, `durchfuehrung:krank_zurueck_melden`, `abwesenheit:krank_df_zuruecknehmen` |
| 3 | lohn | `PraesenzKontrolle` / `abschlussUebersicht` (`durchfuehrung/abschluss.js`) | ampel de clôture par Schicht (Ist + Durchführung + LN) | lecture | — | — | `durchfuehrung.abschluss_pruefung`, `abschluss.durchfuehrung_pflicht` |

**États** : `offen` → `durchgefuehrt` | `nicht_durchgefuehrt` (motif) ; rouvrable avec motif.
**Jonctions** : → C08 (Ist freigegeben pose la Durchführung sous `lohn:ist_durchfuehrung_schreiben_1118`), C21 (Krank), C27 (Abschluss exige Durchführung), C39 (Ausfall-Note).
**Trous candidats** : krank depuis la Durchführung ne crée pas d'Antrag Krank (seulement une cloche Verwaltung) — à vérifier ; deux écrivains (Dispo manuel et Ist-Freigabe automatique) sur la même clé.

## C08-IST — Istzeit → Zeitbefund → Freigabe → paie
**Acteurs** : Sakra (saisit), einsatzleiter (complète, qualifie), lohn/chefin/master/lnb (Freigabe), MA (voit, conteste), GF/teamleiter (« gesehen »).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | Sakra / einsatzleiter | `Zeiterfassung.jsx` (`modules/zeitbefund/components`, sichten `durchfuehrung`/`ln`/`lohn`/`sakra`) | saisir von/bis/pause (`istAuftrag`, `kastenNachPlanAuftrag` « nach Plan ») | `state:ist` ; `state:zeitbefunde` (Zusatz) ; table `ist_zeiten` (RPC `ist_person_zuordnen`) | `trg_15z_app_state_ist_pruefung` (`app_state_ist_pruefung_garde`), `trg_15zb_lohn_zb_fremd`, `maZeitFehler` (MA : seulement ses cases, `zeitbefund/maRecht.js`) | `ist_abweichung` → `dispo:einsatzleiter` (`zeitbefund/repository.js:536`, `modules/ma/MaPlan.jsx:191`) ; groupée rétroactive (`ISTGLOCKE_RUECKWIRKEND`) | `zeit:ist_person_zuordnen`, `zeitbefund:ist_folgt_person`, `zeitbefund:ist_abweichung_glocke_1121`, `zeit:ist_hinweis_strikt`, `zeit:lnw_pause_deklariert_1122` |
| 2 | einsatzleiter | `IstOhnePerson.jsx` | rattacher une Ist sans personne (`personenZuordnen`) | `ist_zeiten` | RPC `ist_person_zuordnen` | — | `zeit:ist_person_zuordnen` |
| 3 | lohn (ou chefin/master/lnb) | Zeiterfassung sicht `lohn` | Freigabe/Abrechnung (`ABRECHNUNG_ROLLEN`, `IST_FREIGABE_ROLLEN`, `zeitbefund/abrechnung.js`) ; Korrektur avec catégorie | `state:zeitbefunde` | `trg_19z_zb_abrechnung_nur_lohn` ; `grundNachAbschluss` (mois clos : motif obligatoire, `spaeteKorrektur.js`) | `ist_nach_abrechnung` → `dispo:lohn` (`zeitbefund/repository.js:550`) | `lohn:ist_schritte_schreiben_1117`, `lohn:ist_durchfuehrung_schreiben_1118`, `lohn:sakra_zeitbefunde_server_1118`, `lohn:zb_ma_id_1118` |
| 4 | chefin / teamleiter / master | idem | « gesehen » (`gesehenFehler`, `GESEHEN_ROLLEN`) | `state:zeitbefunde` | — | — | — |
| 5 | MA | `MaStunden` (`App.jsx:21221`), `maDesign2/stunden/Stunden.jsx` | voir ses heures ; contester une Ist saisie par autrui (`IST_BESTREITEN`, `bestreitenGlocken`) | `state:antraege` (Reklamation) | — | → C09 | `zeit:ist_bestreiten_1121`, `zeiten:ist_offen_bis_antwort`, `ma:stunden_nach_fiche_1121` |

**États** : Präsenz `offen/anwesend/abwesend` × Ist erfasst/ungemessen × marque `ok`/`offen` (`IST_MARKE_*`) × Abrechnung (erfasst → abgerechnet → zurückgenommen avec motif) × Durchführung.
**Jonctions** : ← C06, C02 ; → C07, C10 (LNW prend la Planzeit sans Ist : `LNW_OHNE_IST`), C27 (Nachweis / Lohn), C28 (Klärung).
**Trous candidats** : une Ist saisie par le Sakra n'avise le MA que s'il conteste ; le statut « Rückfrage » (`istRueckfrage`) n'a pas d'écran de réponse MA identifié ; nombreuses familles derrière interrupteurs AUS (comportement réel inconnu sans la carte `read_from` de prod).

## C09-ZMELD — Nachmeldung d'un jour / Stunden-Reklamation (MA)
**Acteurs** : MA → einsatzleiter (Nachmeldung) / lohn (Reklamation).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA | `ZeitMeldung.jsx` (`NachmeldenForm`, `ReklamierenForm`, `MeineMeldungen`) | `nachmeldungPayload` / `reklamationPayload` (`zeitMeldung/logic.js`) | `state:antraege` (typ `nachmeldung`/`reklamation`) | `trg_15v_app_state_antraege_ma`, `trg_17_app_state_antraege_form`, `trg_19z_lohn_monat_antraege` | `ZEIT_MELDUNG_ZIELE` : `dispo:einsatzleiter` / `dispo:lohn` (`App.jsx:19751`) | `zeit:nachmeldung_reklamation` |
| 2 | einsatzleiter/teamleiter/chefin/master (Nachmeldung) ; lohn/chefin/master (Reklamation) | `Antraege` (`App.jsx:13162`, vue `antr`) | `setStatus` genehmigt/abgelehnt/rueckfrage (`App.jsx:13369`) | `state:antraege` | `trg_17_c15_e21_entscheiden` | `antrag_entschieden` → `ma:<id>` ; refus = message chat (`App.jsx:13455`) | — |

**États** : beantragt/offen → rueckfrage → genehmigt | abgelehnt | storniert.
**Trous candidats** : **une Nachmeldung genehmigt ne crée ni Schicht ni Ist, une Reklamation genehmigt ne corrige pas la paie** — `abwesenheitWirkung` ne traite que `urlaub`/`krank` (`abwesenheit/wirkung.js:276-284`) : le circuit s'arrête sur la décision.

## C10-LN — Leistungsnachweis (le circuit-modèle)
**Acteurs** : einsatzleiter (planifie), Sakra/MA (fait, dépose), lnb (contrôle, décide), teamleiter (escalade), chefin (`chantier:ln_gf_pruefen`), lohn (mois clos).
Table des transitions **écrite dans le code** : `SCHRITT_STATUS` (`modules/ln/dossier.js:146-169`).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | einsatzleiter | `PlanEdit` (C01) | Schicht LN-pflichtig (`istLnPflichtig`, `lnRelevant`, `ln/logic.js`) | `plan:week:*` | — | — | `ln:pflicht_liste` |
| 2 | lnb | `LnwVorbereitung`, `LnDossier`, `LnwBearbeiten` | préparer le LNW (« entwurf ») : `lnDossierRepository.phaseSetzen` ; LNW dérivé du plan (`abgeleitet`, « Zur Unterschrift ») | `state:ln_postfach`, `state:dokumente` | — | — | `ln_ma_digital`, `ln:ordre_unterschrift` |
| 3 | lnb | `LnZentrale`, `PflichtListe`, `LnPlanLuecken` | anfordern (`lnAnfrageRepository.anfordern`, `unterschriftAnfordern`) | `state:lnanfragen` ; tables `ln_anfragen`, `ln_anfrage_empfaenger`, `ln_anfrage_mahnungen` | `zuweisungen.trg_72_ln_anfordern` (monde tables) | `ln_angefordert` → `ma:<id>` (`ln/anfrageRepository.js:111`) | `chantier:ln_anfrage_empfaenger`, `sakra:empfaenger_nur`, `ln:erinnern_nur_offen_1121`, `ln:anmahnen_bestaetigen_1122` |
| 4 | Sakra / MA | `SakraLnBereich`, `LnwTab`, `SakraLnSuivi` (app MA), `MeineUnterschriften` (`modules/ma`) | déposer photo/PDF, signature (`lnRepository.einreichen`, `ln/repository.js`) | `state:ln` (rec par clé `lnKey`) ; table `leistungsnachweise`, `ln_dateien` ; RPC `ln_einreichen` | `trg_15w_app_state_ln_ma_inhalt` (`app_state_ln_ma_inhalt_garde`), `trg_41b_ln_signatur_konto`, `trg_99_app_state_datei_vorkommen` | `trg_97_ln_ma_eingang_glocke` → `dispo:lnb` (serveur) ; correction → `dispo:lnb` (`ln/repository.js:399`) | `ln_einreichen_streng`, `ln:unterschrift_server`, `ln:signatur_konto`, `ln:ma_eingang_glocke_1128`, `ln:sakra_aendern` |
| 5 | lnb | `LnManagementView`, `LnPruefDialog`, `LnPruefPanel`, `LnEingangTafel` | réception, `vorabUrteil`, `lnPruefscore`, rattachement (`ln_zuordnung_bestaetigen` / `ln_zuordnung_manuell`), `lnDrehen` | `state:ln`, `state:ln_postfach` | RPC `ln_zuordnung_*` | — | `ln:drehen`, `ln:ordre_*`, `ui:ln_zentrale_premium` |
| 6a | lnb (« true ») | idem | `lnManagementRepository.akzeptieren` (RPC `ln_pruefen` en monde tables, `managementRepository.js:140`) | `state:ln` ; `ln_entscheidungen` | `lnMonatVerriegeltFuer` (mois clos) | `ln_akzeptiert` → `ma:<id>` (`ln/hooks.js:267`) ; `lnGlockenNachAkzeptanz` retire les rappels | `ln:glocken_nach_entscheidung_1121`, `chantier:ln_gf_pruefen` |
| 6b | lnb (« no ») | idem | `ablehnen` avec `ABLEHNUNG_GRUENDE` (`management.js:51`) | `state:ln` ; `ln_ablehnungen`, `ln_ablehnungsgruende` | — | `ln_abgelehnt` → `ma:<id>` (`managementRepository.js:580`) ; au-delà de `LN_ESKALATION_SCHWELLE` : `ln_eskalation` → `dispo:teamleiter` (`:593`, `App.jsx:14419`) ; `ln_abgelehnt_eskalation` → `dispo:<drole>` (`:291`) | `ln:abgelehnt_schliesst_1121` |
| 7 | lnb | `LnDossier` | `in_korrektur` (motif + Frist) → nouvelle version déposée (retour étape 4) | idem | — | — | — |
| 8 | lnb | idem | `akzeptanzZuruecknehmen` (motif) ; `archiviert` ; `phaseZuruecknehmen` | `state:ln_postfach` | `ln:dossier_monatssperre` (`dossierPhase.js`) | `ln_akzeptanz_zurueck` → MA (`:409`) ; `ln_entkoppelt` → MA (`:475`) ; `ln_phase` → `dispo:lnb` | `ln:dossier_monatssperre` |
| 9 | lnb | `LnPostfach` (KW) | fermer/rouvrir une KW, confirmer une attente | `state:ln_postfach`, table `ln_postfach_abschluesse` | — | `ln_kw_geschlossen`, `ln_kw_geoeffnet`, `ln_erwartung_bestaetigt/zurueckgenommen` → `dispo:<drole>` (`postfachRepository.js:225-369`) | — |

**États (dossier)** : `entwurf` → `angefordert` → `eingereicht` → `rueckgabe_erhalten` → `akzeptiert` | `abgelehnt` → `in_korrektur` → `eingereicht` … ; `akzeptiert` → `archiviert` (réversible) ; états hérités `abgeleitet`, `unterschrieben` ; Eingang : `ZUSTAND_EINGEGANGEN/ZUZUORDNEN/IN_KORREKTUR/ABGELEHNT/AKZEPTIERT/ARCHIVIERT` (`eingangNavigation.js`).
**Jonctions** : → C12 (Rechnung : RE seulement avec LN sous `db:pflichten`, trigger `schichten.trg_05_db_pflichten_re_ln`), C27 (mois clos verrouille), C11 (Klärung), C32 (Tankbelege rattachés via LN-Management : `tankbeleg_zuordnung_freigegeben` → `dispo:kraftstoff`, `managementRepository.js:1143`), C46 (Anforderung « LN senden »), C42 (Datencenter/Baustellen-Postfach).
**Trous candidats** :
- trois chemins vers « abgelehnt » (dossier, management, Klärung) — l'unicité du retour MA est à vérifier ;
- `trg_97_ln_ma_eingang_glocke` derrière `ln:ma_eingang_glocke_1128` : sinon le lnb n'est prévenu qu'à l'ouverture de l'écran ;
- LN papier (`lnPapier.js`, `ln.als_erhalten_p062`) : « erhalten » sans contrôle = statut `akzeptiert` fabriqué par la croix du plan (`mapStatus`, signalé dans `dossier.js` §②) ;
- fin du circuit = archiviert ; aucun retour automatique vers la facturation (la Rechnung est un geste séparé du lnb, C12).

## C11-LNKL — LN-Klärung, Sakra-Kanal, LN-Anforderung et relances
**Acteurs** : lnb ↔ einsatzleiter ↔ Sakra.

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | lnb | `LnDossier`, `klaerung.js` | ouvrir une Klärung (écart Präsenz/LN : `praesenzVergleich`) | `state:lnklaerung` ; tables `ln_klaerungen`, `ln_klaerung_dateien` | — | `ln_klaerung` → `dispo:einsatzleiter` (`ln/klaerung.js:108,163`) | — |
| 2 | einsatzleiter | idem | répondre | idem | — | `ln_klaerung` → `dispo:lnb` (`:137`) | — |
| 3 | lnb / Sakra | `SakraKanal.jsx` | canal LN ↔ tous les Sakras (`kanalRepository`) | `state:sakrakanal` ; tables `sakra_kanal_*` | `trg_17_sakrakanal_zurueck_nur_autor`, `trg_98_realtime_kanal_melden` | realtime | `komm:zuruecknehmen`, `sakra:schreiben_fest` |
| 4 | lnb | `LnZentrale` | relancer (`lnAnfragenVorAnfordern`, `anfordernWache`) | `ln_anfrage_mahnungen` | — | `ln_angefordert` | `ln:erinnern_nur_offen_1121`, `ln:anschreiben_sperre` |

**États Klärung** : offen → beantwortet → geschlossen.
**Trous candidats** : Klärung sans échéance ni escalade trouvée.

## C12-RECH — Facturation : Rechnung, Register, Zuordnung, Erlös, Kunden
**Acteurs** : lnb (rattache), lohn (importe le Rechnungsausgang : composant logé dans `LohnBereich`), chefin/statistiker (rentabilité), verwaltung (Kunden-Stammdaten).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | verwaltung | `KundenStammdaten.jsx` (onglet Kunden des Stammdaten), `lib/kunden.js` | régler le Kunde (type de LNW : `kundeEntscheidung`) | `state:kundenkataloge`, tables `kunden_katalog_preise` | — | — | — |
| 2 | lohn (ou lnb) | `RechnungsausgangImport.jsx` (`modules/lohn/components`, monté dans `LohnBereich.jsx:24`) | importer le registre des factures sortantes (`parseRegisterV5`, `registerZusammenfuehren`) | `state:rechnreg` ; tables `rechnung_register_importe`, `rechnung_register_zeilen` | — | — | `rechnung.register_v5` |
| 3 | lnb | `RechnungAbgleich.jsx`, `ErloesSchirm`, `ErloesMehrfach` (`modules/ln/components`) | confirmer / corriger la Zuordnung (`rechnungRepository`, `rechnungZuordnenMitPlan`) ; haken RE dans la case (`week.blocks[bi].rechnr`, `days[d].re`) | `state:rechnungzuordnung`, `state:erloeszuordnung`, `plan:week:*` ; tables `rechnung_zuordnungen` (`trg_45_erloes`), `rechnung_handzuordnungen`, `rechnungen` (`trg_50_vorschlag`) | `rechnungLnPflichtPruefen` (client) + `schichten.trg_05_db_pflichten_re_ln` (« RE ohne LN », errcode 23514) ; mois clos (`abschlussRepository`) | `rechnung_zugeordnet` → `dispo:<drole>` (`RECHNUNG_GLOCKE_EMPFAENGER`, `rechnungRepository.js:68`) | `db:pflichten`, `ln:rechnung_rueckweg` |
| 4 | lnb | `NachtraegeAbrechenbar.jsx` | facturer un Nachtrag abrechenbar (C18) | `state:nachtraege` | — | `nachtrag_abrechenbar` | `projekte:nachtrag_zahlung` |
| 5 | chefin / statistiker | `FinanzenView` (`App.jsx:17008`, vue `finanzen`), `rentab` | rentabilité par Kunde/Baustelle, Ausfälle bezahlt/unbezahlt | `state:finanzen` | — | — | `margeRechnungSchalter` |

**États** : Vorschlag → zugeordnet (auto/manuell) | abgelehnt ; RE haken posé/retiré ; Storno (`istStorno`).
**Jonctions** : ← C10 (LN akzeptiert), C18 (Nachtrag), → C54 (Erlös vers statistique : `trg_45_erloes`).
**Trous candidats** : **aucun état « bezahlt / Zahlungseingang » d'une Rechnung trouvé** hors du seed démo (`rechnung_bezahlt`, `notifications/repository.js:140`) : la facturation s'arrête à la Zuordnung ; l'import du registre est logé chez Lohn (porte d'écriture à vérifier) ; `db:pflichten` AUS par défaut.

## C13-BTB — Bautagebuch
**Acteurs** : Sakra (écrit chaque jour, hors ligne), einsatzleiter (complète), bureau (valide pour le client).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | Sakra | `BautagebuchKnopf`, `BautagebuchEintrag.jsx` | `bautagebuch_schreiben` (météo, `BEHINDERUNG_ARTEN`, ≤6 photos) | table `bautagebuch_eintraege` | RPC (Baustelle lue dans le plan) | Behinderung → `bautagebuch_behinderung` → `dispo:einsatzleiter` (`bautagebuch/logic.js:148`) | `doku:bautagebuch` |
| 2 | einsatzleiter | `BautagebuchBuero.jsx` | compléter, `bautagebuch_liste` | idem | RPC | — | — |
| 3 | bureau | idem | `bautagebuch_freigeben` élément par élément (« für den Auftraggeber ») | idem | RPC | — | `bautagebuch:abgelehnt_entwurf_1121` |

**États** : entwurf → freigegeben (par élément) | abgelehnt (retour entwurf).
**Trous candidats** : pas de diffusion au client trouvée (« für den Auftraggeber » = vue interne ?) ; pas de cloche au Sakra sur refus.

> Complément C12 : un statut de paiement existe **seulement** dans le LV-Tracker des Projekte (`modules/projekte/tracker.js:43,100-130` : `LN fehlt / RE fehlt / RE offen / Bezahlt`, champ saisi `bezahltAm` par Abruf, `state:akten`). Il n'est pas relié à `state:rechnungzuordnung` ni au registre `state:rechnreg` : deux registres de factures parallèles (candidat).

## C14-MAT — Material : planification → sortie → remise au MA → consommation → retour → contrôle / perte
**Acteurs** : einsatzleiter (planifie le besoin), material (sort, contrôle), MA/Sakra (reçoit, consomme, rend), lohn (perte imputée ?).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | einsatzleiter | `MaterialView` (`App.jsx:15411`) / Kasten du plan | planifier le matériel du chantier | `plan:week:*` (bloc), `state:material` (vorschläge) | — | `material_geplant` → `dispo:material` (`ereignisse.js:749`) | — |
| 2 | material | `MaterialVorschlaege.jsx`, `MaterialAusgabeRueckgabe.jsx`, `AusgabeArtWahl.jsx`, `MaterialScan`/`MaterialQrCodes` | `vorschlagEntscheiden` (`material/repository.js:1079`) → `bewegungBuchen` typ Ausgabe (`:923`), photo de dépôt | `state:material` ; tables `material_bewegungen` (`trg_00_spalten_check`), `material_journal` (immuable), `material_bestand` | `trg_16_material_freigabe_grenze`, `trg_18_app_state_material_code` | `material_vorschlag_entschieden` → `dispo:einsatzleiter` (`ereignisse.js:1071`) ; `material_ausgegeben` → `ma:<id>` (`:808`) ; stock bas → `material_bestand_niedrig` (`:858`) | `material:ausgabe_ablage_foto`, `material:bestand_streng`, `material.ausgabe_lot`, `schreib_zeile.material` |
| 3 | MA | `MaterialMa.jsx`, `MaterialBlattUebergabe.jsx` (`modules/maB3`) | confirmer la remise (`uebergabeBestaetigen` `:1256`, `annahme` voll/teil, Mängel) ou « nicht erhalten » (`nichtErhaltenMelden` `:551`) | `state:material` ; RPC `material_uebergabe_beantworten` | RPC | `material_mitgenommen` → `dispo:material` (`:842`) ; `material_nicht_erhalten` → `dispo:material` (`repository.js:597`) ; échec → `material_uebergabe_fehlgeschlagen` (`ereignisse.js:731`) | `material:uebergabe_tuer`, `material.ma_nicht_erhalten` |
| 4 | Sakra / einsatzleiter | `MaterialVerbrauchsart`, `MaterialLageVerbrauch` | `verbrauchBuchen` (`:375`) ; écart → `verbrauchZuruecknehmen` | `state:material` | — | `material_verbrauch_abweichend`/`_zurueckgenommen` → `dispo:einsatzleiter` (`repository.js:462,519`) | `ui:material_woche_verbrauch_1119` |
| 5 | material | `MaterialVerfolgung`, `MaterialBaustellen`, `BaustellenQr` | `transferBuchen` (`:1667`) entre chantiers | idem | — | — | `material:transfer_grau_mit_grund`, `material:baustellen_qr` |
| 6 | système (Wächter) | `MaterialWaechter.jsx` | Rückgabe fällig | lecture | client seulement | `material_rueckgabe_faellig` → `ma:<id>` (`ereignisse.js:917`) et `dispo:material` (`:1014`) | — |
| 7 | MA | `MaterialBlattFoto.jsx`, `MaterialBlattBs.jsx` | `rueckgabeEinreichen` (photo obligatoire, `:1876`) | `state:material` ; RPC `material_rueckgabe_einreichen`, table `material_rueckgaben` | RPC (anti-double-retour) | `material_rueckgabe_pruefung` → `dispo:material` (`ereignisse.js:1084`) | `material:rueckgabe_pruefung_glocke_1121`, `material.rueckgabe_ganze_stueck`, `material:stueck_familien` |
| 8 | material | `MaterialPostfach.jsx`, `MaterialAktionSheet` | `rueckgabeEntscheiden` akzeptiert/abgelehnt/prüfung (`:1928`), `rueckgabeNeuEntscheiden` (`:2058`) | idem | — | `materialRueckgabeEntschiedenNotif` → `ma:<id>` (`ereignisse.js:1094-1097`) ; abgelehnt → `dispo:material` (`:1127`) | — |
| 9 | MA / material | `VerlustMaMelden.jsx`, `VerlustMelden.jsx` | `verlustMaMelden`, `verlustBuchen` (`:2551`), `verlustNachtraeglichBuchen` (`:2668`) | idem ; RPC `material_verlust_nachtraeglich` | RPC | `material_verlust_ma` → `dispo:material` (`repository.js:3664`) ; MA averti (`verlustNachtraeglich.js:190`) | `material.ma_verlust_melden`, `material:verlust_nachtraeglich` |
| 10 | système | Austritt (C50) | `mitarbeiterEntfernt` (`:2808`) | idem | — | `material_offen_nach_austritt` → `dispo:material` (`:2866`) | — |

**États d'une sortie** : vorgeschlagen → ausgegeben → übergeben (voll/teil) | nicht erhalten | fehlgeschlagen ; draußen (`auf Baustelle`/`bei Mitarbeiter`) → Rückgabe eingereicht → pruefung → akzeptiert | abgelehnt (→ neu entscheiden) ; storniert (`ausgabeStornieren`, `stornoAufheben`) ; Verlust/Schaden.
**Jonctions** : ← C01/C04 (planifié, Baustelle supprimée) ; → C50 (Austritt), C54 (coût par chantier : `geld_sicht.material`), C27 ? (perte imputée au salaire : non trouvé).
**Trous candidats** : perte constatée → **aucune suite paie/Verwaltung trouvée** (pas de Lohnabzug comme pour Fuhrpark/Kraftstoff) ; rappels « Rückgabe fällig » seulement par Wächter navigateur ; retour « abgelehnt » : le MA reçoit la cloche, mais l'étape suivante attendue de lui n'est pas un écran nommé.

## C15-MIETE — Mietmaterial (location externe)
**Acteurs** : material (et einsatzleiter).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | material | `MaterialMiete.jsx` | louer (`MIETE_PREIS_ARTEN` tag/woche/pauschal, `MIETE_NEBEN_ARTEN`, Kaution) | `state:material` (zeilen Miete) | — | — | `material:miete_zeilen`, `material:miete_formular_zeigen`, `material:miete_menge_spalte` |
| 2 | material | idem | statut unterwegs → im_einsatz → rueckgabe_faellig → zurückgegeben ; Kaution offen → erstattet (`mieteKaution.js`) | idem | — | — | `material:miete_ende_projekt_abschluss` |
| 3 | material | idem | archiver / stornieren (`MIETE_ARCHIV_ARTEN`) | idem | — | — | — |

**Trous candidats** : `rueckgabe_faellig` sans cloche trouvée ; Kaution non erstattet sans rappel ; pas de lien vers C12/C54 (coût de location) vérifié.

## C16-FG — Fahrgemeinschaft
**Acteurs** : fahrgemeinschaft (organise), MA conducteur et passagers, fuhrpark, kraftstoff, verwaltung (adresses).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | fahrgemeinschaft | `FgVorschlaege.jsx`, `FgSzenarien`, `FahrgemeinschaftBereich.jsx` | propositions depuis le plan (`state:fahrgemeinschaft_vorschlaege`), `anlegen`/`bestaetigen` | `state:fahrgemeinschaften`, `state:fahrgemeinschaft`, `state:fahrgemeinschaft_regeln` ; tables `fahrgemeinschaften`, `fahrgemeinschaft_fahrten`, `_teilnehmer` (`trg_10_teilnehmer_schutz`), `_fahrt_mitfahrer` | — | `fahrgemeinschaft_vorschlag` → `dispo:<drole>` (`fahrgemeinschaft/repository.js:733`) ; à la confirmation : « du fährst » → conducteur, passagers (`:636-651`), `dispo:fuhrpark` | `fahrgemeinschaft:vorschlag_glocke_weg_1121`, `fahrgemeinschaft:fahrer_nicht_selbst_1123` |
| 2 | MA | `MaFahrgemeinschaftPanel` (`App.jsx:20184`), `SchichtFahrgemeinschaft` (maHeute) | `empfangBestaetigen`, `mitfahrtAbsagen`, `aussteigen`/`einsteigen` ; Handfahrten | table `ma_fg_antwort` | — | `fahrgemeinschaft_empfang` → conducteur (`:1268`) | `fahrgemeinschaft:handfahrten_ma`, `fahrgemeinschaft:handfahrten_glocken_1121` |
| 3 | fahrgemeinschaft | `FgProbleme.jsx` | `melden` problème, `fahrerAusgefallen`, `fahrerWechseln`, `geklaert` | `state:fahrgemeinschaft_probleme` ; table `fahrgemeinschaft_probleme` | — | `fahrgemeinschaft_fahrer_ausgefallen` → passagers (`:1478,1769`), `fahrgemeinschaft_fahrer_fehlt` → `dispo:fahrgemeinschaft` (`:1089,1143`), `fahrgemeinschaft_fahrzeug_problem` → `dispo:fuhrpark` (`:1470`) | `fahrgemeinschaft:geklaert_id_1123` |
| 4 | système | C04 | `stornoKaskade` | idem | — | `fahrgemeinschaft_storno` → `dispo:<drole>` (`:1422`) ; `fahrgemeinschaft_geaendert` → MA | `fahrgemeinschaft:retraits_1121` |
| 5 | fahrgemeinschaft | `FgNichtOptimiert.jsx` | conflit carburant | — | — | `fahrgemeinschaft_kraftstoff_konflikt` → `dispo:kraftstoff` (`FgNichtOptimiert.jsx:22`) ; adresse → `dispo:verwaltung` (`FgVorschlaege.jsx:158`) | `fahrgemeinschaft:adresse_gilt_ab` |
| 6 | fahrgemeinschaft | idem | `durchgefuehrtSetzen`, `abgelehnt` (`:865`), papierkorb/wiederherstellen | `state:fahrgemeinschaft_papierkorb` | — | `fahrgemeinschaft_abgelehnt` | — |

**États** : `Vorschlag` → `Bestätigt` | `Abgelehnt` | `Änderung erforderlich` → `Problem` → `Beendet` (`fahrgemeinschaft/logic.js:662`).
**Jonctions** : ← C01/C04 ; → C32 (km / carburant), C34 (véhicule), C36 (Fahrten reconstitués).
**Trous candidats** : « Änderung erforderlich » sans écran de traitement nommé ; le passager n'a pas de geste de confirmation obligatoire avant départ (empfang = conducteur ?).

## C17-UK — Unterkunft : besoin → recherche → décision → contrat → attribution → problèmes → paiements → fin
**Acteurs** : unterkunft, einsatzleiter (besoin depuis le plan), MA (logé), lohn (Kaution/Schlüssel, retenues), chefin (décision).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | système / Wächter | `UnterkunftWaechter.jsx`, `UnterkunftBedarf.jsx`, `glocken.js` | détecter le besoin depuis le plan (MA loin de chez lui) | lecture plan + `state:unterkunft_zuordnungen` | client (`waechter_uhr` non repris) | `UK_BEDARF_TYP`, `UK_LEERSTAND_TYP` → `dispo:<drole>` (`unterkunft/glocken.js:100,131`) ; `unterkunft_pruefung_kandidat` → `dispo:unterkunft` | `leerstand:eine_regel` |
| 2 | unterkunft | `UnterkunftSucheAufgaben.jsx`, `planFreigabe.js` | recherche, candidats (`kandidatHinzufuegen`) | `state:unterkunft_entscheidungen`, table `unterkunft_kandidaten` | — | `UK_SUCHE_TYP` → `dispo:<UK_SUCHE_LESER>` (`planFreigabe.js:147`) | — |
| 3 | unterkunft / chefin | `UnterkunftEntscheidung.jsx` | `entscheidungFesthalten` / `entscheidungZuruecknehmen` | `state:unterkunft_entscheidungen`, `state:unterkunft_entscheidung_regeln` | `trg_17_unterkunft_monat_garde` | `unterkunft_entscheidung` → `dispo:<drole>` (`repository.js:2322,2357`) | — |
| 4 | unterkunft | `UnterkunftVertraege.jsx`, `UnterkunftHaeuser.jsx` | contrat `anlegen`/`beenden`/`stornieren`/`wiederOeffnen` | `state:unterkunft_vertraege`, `state:unterkunft` ; tables `unterkuenfte`, `unterkunft_betten`, `unterkunft_vertraege` | idem | `unterkunft_vertrag_beendet/storniert/wieder_geoeffnet` → `dispo:<drole>` ; cron `uk_fristen_glocken` (`unterkunft_vertrag_ablauf`) | `unterkunft:fristen_server`, `verwaltung:uk11_betten_gesperrt_1119` |
| 5 | unterkunft | `UnterkunftZuordnungen.jsx`, `UnterkunftWoche.jsx` | `belegen` MA→lit, `belegungAendern`, `tagSetzen` | `state:unterkunft_zuordnungen` ; tables `unterkunft_zuordnungen`, `unterkunft_belegungen` | idem | `unterkunft_zugewiesen` → `ma:<id>` (`:467,827,1032`) ; `UK_FREIGABE_TYP` → MA (`planFreigabe.js:177`) ; doublons → `unterkunft_bett_doppelt`, `unterkunft_haus_doppelt`, `kapazitaet_unzureichend` | `unterkunft:zwei_klicks_ein_eintrag_1123`, `unterkunft:tag_haus_fehlt_1123`, `notifications:ma_ziel_unterkunft_1121` |
| 6 | MA | `MaUnterkunftPanel` (`App.jsx:20087`), `MaUnterkunftKommend.jsx` | voir son logement ; signaler un problème | `state:unterkunft_probleme` | — | `unterkunft_problem` → `dispo:<drole>` (`:2586`) | `unterkunft:melden_nur_mit_haus_1122`, `unterkunft:problem_keine_dublette`, `unterkunft:meldung_status` |
| 7 | unterkunft | `UkProbleme.jsx` | traiter : `unterkunft_problem_status`, `_erledigt` → MA (`:2663,2682`) | idem | — | → `ma:<id>` | — |
| 8 | unterkunft | `UnterkunftBuchhaltung.jsx` | `zahlungErfassen` (`ZAHLUNG_STATUS` Geplant/Fällig/Bezahlt/Teilbezahlt/Überfällig/In Klärung) | `state:unterkunft_zahlungen` ; tables `unterkunft_zahlungen`, `unterkunft_zahlungseingaenge` | `trg_17_unterkunft_monat_garde` | cron : `unterkunft_zahlung_faellig` | `unterkunft:zahlung_monat_fallback`, `unterkunft:miete_anteilig` |
| 9 | unterkunft / lohn | `KautionSchluessel.jsx` | Kaution / clés | idem | — | `unterkunft_kaution` → `dispo:lohn` (`kautionSchluessel.js:112`) | `unterkunft:kaution_schluessel` |
| 10 | unterkunft | idem | fin d'attribution `beenden` / Austritt | idem | `unterkunft:austritt_monat_zu` | `unterkunft_beendet` → MA (`:780`), `unterkunft_belegung_beendet` → `dispo:unterkunft` (`:947`), `unterkunft_austritt_monat_zu` (`:73`) | — |

**États** : Unterkunft `Aktiv/Voll/Nicht verfügbar/Beendet` ; Bedarf `offen → in_bearbeitung → versorgt/gedeckt/teilweise/ohne_bedarf` ; problème `offen → in_bearbeitung → erledigt` ; paiement (ci-dessus).
**Jonctions** : ← C01 (plan) ; → C27 (Kaution/retenue logement : seulement une cloche `dispo:lohn`), C54 (coût logement par chantier : `state:unterkunft_zahlungen` lu par Statistik).
**Trous candidats** : Kaution → Lohn = simple cloche, pas d'écriture de retenue trouvée ; besoin calculé côté navigateur ; « In Klärung » (paiement) sans circuit de Klärung.

## C18-PROJ — Projekte : Akte, Machbarkeit, LV-Tracker, Nachtrag, QM-Freigabe, Kontrolle
**Acteurs** : projektmanager, teamleiter, chefin, qm, lnb (facture le Nachtrag), einsatzleiter.

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | projektmanager | `ProjekteBereich.jsx`, `AkteAnsicht.jsx` | créer le projet/Akte (`anlegen`, `aendern`), lier les Schichten (`EinsatzProjektChip`) | `state:projekte`, `state:akten` ; tables `projekte`, `projekt_baustellen`, `projekt_anummern`, `projekt_preise`, `projekt_soll_*` | `trg_18c_pd05_projekt_loeschen` | — | `schreib_zeile.akten` |
| 2 | projektmanager / teamleiter | `MachbarkeitPanel.jsx` | Machbarkeit (`varianteSpeichern`, `varianteAnnehmen`/`Verwerfen`) | `state:projekte` | — | `machbarkeit_angenommen` → `dispo:teamleiter` (`projekte/repository.js:560`) | — |
| 3 | projektmanager | `TrackerCockpit`, `TrackerLv`, `TrackerLos`, `TrackerAlarm`, `LvWaechter` | suivi LV (Abrufe : LN, RE, bezahltAm) ; alarme « Erschöpft – NT beantragen » | `state:akten` | — | Wächter client (`lvAlarme`) | `projekte:nachtrag_tracker` |
| 4 | projektmanager | `TrackerAntrag.jsx`, `NachtragNachweis.jsx` | `nachtragErfassen` → statut `pruefung` → `eingereicht` | `state:nachtraege` ; tables `nachtraege`, `nachtrag_dateien`, `nachtrag_verlauf` | `trg_18_pj02_nachtrag_schreiben` | `nachtrag_eingereicht` → `dispo:<drole>` (`:713`) | `projekte:nachtrag_glocken_1121`, `projekte:nachtrag_g24_1122` |
| 5 | chefin (décideur) | idem | `nachtragStatus` genehmigt / abgelehnt | idem | `trg_18_app_state_nachtrag_entscheiden` | `nachtrag_entschieden` → `dispo:projektmanager` (`:717`) | — |
| 6 | lnb | `NachtraegeAbrechenbar.jsx` | abrechenbar → abgerechnet ; `NachtragZahlung` (paiement) | idem | `trg_18b_app_state_nachtrag_archiv` | `nachtrag_abrechenbar` → `dispo:<drole>` (`:728`) | `projekte:nachtrag_zahlung`, `projekte:nachtrag_storno` |
| 7 | qm | `qmFreigabe.js`, `KontrolleVorbereiten`, `KontrolleErfassung`, `Checkliste` | Freigabe QM d'un projet ; contrôle de chantier (`punktGeprueft`) | `state:qm_freigaben`, `state:elkontrolle` | — | `qm_freigabe` → `dispo:<an>` (`qmFreigabe.js:163,199`) | `qm:kontrolle_je_besuch` |

**États Nachtrag** : `erfasst → pruefung → eingereicht → genehmigt | abgelehnt → abgerechnet` ; `storniert` (`projekte/logic.js:37`).
**Jonctions** : → C12 (Nachtrag facturé), C38 (contrôle → NK, herkunft `kontrolle`), C54 (marge : `projekte:marge-ohne-erloes`).
**Trous candidats** : refus de Nachtrag : la cloche va au profil `projektmanager`, pas à l'auteur nommé ; payé (`NachtragZahlung`) sans lien vers C12.

## C19-PRJG — Projektierung (dossier de Sicherungsplan)
**Acteurs** : Planer (profils qui écrivent le Wochenplan, `projektierungDarf`), Planprüfer (personne différente, Vordruck 132.0118V10), einsatzleiter.

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | Planer | `ProjektierungBereich`, `PlanungAusSipla`, `ManuellErfassung`, `DossierListe` | lire le Sicherungsplan (PDF), saisir les corrections | `projektierung:dossier:<id>`, `state:projektierung_index`, `state:projektierung_regelwerk` (KV, `projektierung/repository.js`) | KV commun | — | `projektierung:modul`, `projektierung:lesung_erweitert` |
| 2 | Planer | `DossierAblauf`, `ErgebnisSeite`, `Rechenweg` | donner au contrôle : `entwurf → zur_pruefung` | idem | **client** (règle « le Planer ne se contrôle pas » dans `dossier.js`) | `pruefung` → profils (`meldungen.js`) | — |
| 3 | Planprüfer | idem, `UnterschriftenAbschnitt` | `geprueft` (calcul figé) ou `zurueckInEntwurf` (motif) | idem | client | — | `projektierung:unterschriften`, `projektierung:abschnitt1_unterschrift` |
| 4 | Planer | `DossierPdfKnopf`, `NeueFassung`, `VersionVergleich` | `exportiert` ; `neueVersion` | idem | — | — | `projektierung:neue_fassung` |
| 5 | système | `SchichtProjektierung.jsx` | Erinnerungen : `fehlt`, `entwurf`, `pruefung`, `ablauf`, `ausserhalb` sur les Schichten à venir | lecture plan | client | `projektierungMeldungen` → `dispo:<profil>` (`meldungen.js`) | `projektierung:schichten_serie` |
| 6 | Planer | `BesetzungVorschlag`, `BesetzungAbgleich`, `WochenplanAbschnitt` | proposer/abgleichen la Besetzung avec le plan | lecture/écriture plan ? | — | `projektierung:abgleich_melden` | `projektierung:besetzung_vorschlag` |

**États** : `entwurf → zur_pruefung → geprueft → exportiert` (+ versions).
**Trous candidats** : **séparation Planer/Prüfer et figement vérifiés seulement côté client** (dossier en KV commun, aucune porte serveur dédiée trouvée) ; la cloche s'adresse à un profil et non à la personne Prüfer.

---

# B. PERSONNEL : DEMANDES ET ABSENCES

> Deux magasins d'« Anträge » : `state:antraege` (urlaub, krank, gespraech, sonstige, nachmeldung, reklamation ; écran `Antraege` `App.jsx:13162`, `AbwesenheitenView`) et `state:sonstige_antraege` (tausch, vorschuss ; `SonstigeAntraegeBereich`, `modules/antraege`). Le MA dépose par `AntragModal` (`App.jsx:21911`), `MaAntraege` (`:21467`) ou `MaC2Einreichen` (`modules/ma-einreichen`), routé par `EINREICHEN_ZIEL`/`EINREICHEN_EMPFAENGER` (`modules/chat/einreichenZiel.js`). Destinataires des cloches : `antragGlockenEmpfaenger(typ)` = Verwaltung + décideurs du Rechte-Schirm + routage (`antraege/logic.js:379`).

## C20-URL — Urlaub
**Acteurs** : MA → verwaltung (décide, `urlaubverw`), einsatzleiter (libère le plan), lohn (Urlaubsentgelt, kürzung).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA | `AntragModal` typ `urlaub` (`URLAUB_ARTEN` Urlaub/Unbezahlt frei/Fortbildung/Sonstiges) | déposer | `state:antraege` | `trg_15v_app_state_antraege_ma`, `trg_17_app_state_antraege_form`, `trg_19z_lohn_monat_antraege` | Antrag-Glocke → Verwaltung + décideurs (`antragGlockenId`) | `antraege_eigen_strikt`, `antraege:ma_antrag_maid_1122` |
| 2 | verwaltung | `Antraege` (vue `antr`), `AbwesenheitenView.jsx`, `UrlaubGenehmigungZeile.jsx` | `setStatus` genehmigt/abgelehnt/rueckfrage (`App.jsx:13369`) via `abwesenheitTor.entscheiden` ; prévisualisation du compte (`urlaubGenehmigungVorschau`) ; chevauchement → Rückfrage automatique | `state:antraege` ; compte `state:verwaltung` (urlaubKonto, `urlaubVerbuchen`) ; tables `urlaub_konto`, `urlaub_buchungen`, `urlaub_freigaben` | `trg_17_c15_e21_entscheiden`, `abwesenheitMonatsWache` (mois clos → motif) | `antrag_entschieden` → `ma:<id>` (`abwesenheit/wirkung.js:298`) ; refus = message chat (`App.jsx:13455`) | `abwesenheit:auswirkungen_urlaub`, `verwaltung:urlaub_unter_minimum`, `verwaltung:urlaub_saisie_fest` |
| 3 | système | `abwesenheitWirkung` (`wirkung.js`) | Schichten touchées : storno du plan (`urlaubStornoPlan`) | `plan:week:*` | — | `urlaub_freigabe` → `dispo:einsatzleiter` « Einsatz freigeben ? » (`wirkung.js:97`) | `lohn:urlaub_feiertage_einstellungen_1128` |
| 4 | MA | `MaUrlaubAenderung.jsx`, `MaAntragZurueckziehen.jsx` | modifier / retirer (motif) | `state:antraege` | — | → décideurs | `abwesenheit:aenderung_nach_genehmigung`, `abwesenheit:selbstrueckzug`, `abwesenheit:zurueckziehen_maid_1122` |
| 5 | verwaltung | `UrlaubAenderungen.jsx`, `UrlaubJahreswechselKnopf.jsx`, `UebertragVerfallWaechter.jsx` | storno d'un Urlaub accordé ; report 31.03 / verfall | `state:verwaltung` | — | `urlaub_storniert` → MA (`verwaltung/repository.js:2780,2853`) ; `urlaub_uebertrag_verfall_aufgehoben` → `dispo:verwaltung` | `urlaub:jahreswechsel_18h` |
| 6 | lohn | `UrlaubKuerzungEntscheidung.jsx` | Urlaubskürzung (C30) | `state:urlaubkuerzung` | `trg_17_urlaubkuerzung_garde` | `urlaub_kuerzung` → MA | `lohn:urlaub_kuerzung_entscheidung` |

**États** : `offen/eingereicht → rueckfrage → genehmigt | abgelehnt | storniert` (retrait = storniert + `zurueckGrund`) ; en vigueur = `genehmigt` non supprimé (`abwesenheit/regeln.js:32`).
**Jonctions** : → C01 (exclu de l'envoi), C02 (conflit), C27 (Urlaubsentgelt, Nachweis « Urlaub »), C30.
**Trous candidats** : « Einsatz freigeben ? » à l'Einsatzleitung = cloche sans geste de confirmation tracé ; Rückfrage → réponse du MA : pas d'écran de réponse dédié trouvé (le MA modifie ou retire ?).

## C21-KRANK — Krankmeldung, AU, krank depuis la Durchführung
**Acteurs** : MA → verwaltung + lohn (+ einsatzleiter si Schichten touchées).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 0 | einsatzleiter / verwaltung | `Antraege` → saisie téléphone `telErfassen` (`App.jsx:13281`) | saisir une absence annoncée par téléphone (même garde de chevauchement) | `state:antraege` | idem C20 | → `abwesenheitWirkung` | — |
| 1 | MA | `AntragModal` typ `krank`, `KrankUnfallFeld` (lien Arbeitsunfall) | déclarer | `state:antraege` | idem C20 | « Neu: Krankmeldung » `antrag_neu` kritisch → `dispo:einsatzleiter` avec Schichten touchées (`wirkung.js:142`) ; routage Verwaltung + Lohn (`EINREICHEN_EMPFAENGER.krank`) | — |
| 2 | MA | `MaAuNachreichen.jsx` | déposer l'AU (photo) | `state:antraege` + fichier (`state:fileindex`) | — | `au_eingegangen` → `dispo:verwaltung` (`MaAuNachreichen.jsx:41`, `AbwesenheitenView.jsx:397`) | — |
| 3 | Wächter | `AbwesenheitWaechter` | AU manquante | lecture | client | `au_fehlt` → MA et `dispo:<rolle>` (`abwesenheit/logic.js:497,508`) | `abwesenheit:waechter_nicht_beim_lesen_1121` |
| 4 | verwaltung | `AbwesenheitenView` | genehmigen (en vigueur) | `state:antraege` | `abwesenheitMonatsWache` | `antrag_entschieden` → MA | — |
| 5 | einsatzleiter | `DurchfuehrungBoard` (C07) | motif krank | `state:durchfuehrung` | — | `krank_aus_durchfuehrung` → `dispo:verwaltung` (`ausDurchfuehrung.js:39`) | `abwesenheit:krank_df_zuruecknehmen` |
| 6 | système | `wirkung.js` | krank pendant un Urlaub accordé | — | — | `krank_im_urlaub` → `dispo:<rolle>` (`:124`) | — |
| 7 | MA / verwaltung | idem | Krank zurückgenommen | — | — | `antrag_neu` « wieder verfügbar » → einsatzleiter (`:160`) | `zeit:zf_mineurs` |

**États** : comme C20 ; AU fehlt/eingegangen.
**Jonctions** : → C01/C02 (Schichten touchées), C26 (Arbeitsunfall : `arbeitsunfall_krank_verknuepfen`), C27 (Lohnfortzahlung : `krankAbSiebterWoche`, `krankKetten`, `lohn/abwesenheitHinweise.js`), C20.
**Trous candidats** : Krank déclaré par la Durchführung ne crée pas l'Antrag ; la règle « krank = en vigueur seulement si genehmigt » implique qu'une Krankmeldung non traitée n'exclut pas du plan (à vérifier).

## C22-TAUSCH — Schicht-Tausch entre MA
**Acteurs** : MA demandeur → MA collègue → einsatzleiter (décide et inscrit au plan).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA A | `MaSonstigeAntraege.jsx` / `MaC2Antrag` | demander (typ `tausch`, statut `kollege`) | `state:sonstige_antraege` ; table `sonstige_antraege` (`trg_17_sonstige_antraege_garde`) | `trg_15_app_state_ma_tausch` | `tausch_anfrage` → `ma:<B>` (`antraege/repository.js:445,1436`) | `antraege.sonstige_tabelle_garde` |
| 2 | MA B | `MaFuerDich.jsx` (route `tauschAntragRoute.js`), `TeamFuerDich` | `tauschKollegeAntwort` (absage = motif) | idem | idem | `tausch_kollege` → MA A (`:485,1430`) ; `tausch_entscheiden` → `dispo:<drole>` (`:494`) | `team:tausch_403_text_1121` |
| 3 | einsatzleiter | `SonstigeAntraegeBereich.jsx` | genehmigt / abgelehnt / rueckfrage | idem | `trg_17_app_state_tausch_entscheiden` | `antrag_entschieden` → MA (`:602`), `antrag_rueckfrage` (`:613`) ; `tausch_umsetzen` → `dispo:<drole>` (`:632`) | `antraege.tausch_nur_entscheider` |
| 4 | einsatzleiter | idem + plan | `tauschUmsetzen` (inscrire au plan) → `umgesetzt` | `state:sonstige_antraege` + plan | — | `tausch_umgesetzt` → MA (`:752`) | — |
| 5 | MA A | idem | retirer | idem | — | `tausch_zurueckgezogen` → MA B (`:1091`) | — |

**États** : `beantragt → kollege → pruefung → rueckfrage → genehmigt → umgesetzt` | `abgelehnt` | `entfallen` (Schicht annulée) (`antraege/logic.js:82`).
**Trous candidats** : **voie parallèle morte** `team_tausch_*` (RPC `team_tausch_vorschlagen/antworten/entscheiden`, tables `team_tausch`, `team_tausch_verlauf`) : « `vorschlagen` n'a aucun appelant, `entscheiden` aucun écran » (`anforderungen/tauschAntragRoute.js:3-4`) ; `genehmigt` reste ouvert tant que l'Einsatzleitung n'a pas inscrit (rappel ?).

## C23-VORSCH — Vorschuss (avance sur salaire)
**Acteurs** : MA → chefin/lohn (décident) → lohn (retient le 15).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA | `MaSonstigeAntraege` / `AntragModal` typ `vorschuss` | demander (montant, `betragZahl`) | `state:sonstige_antraege` | `trg_17_app_state_vorschuss` (`app_state_vorschuss_garde`) | → décideurs (`zustaendigFuer` : chefin, lohn) | `antraege.vorschuss_nicht_selbst`, `antraege.form_check` |
| 2 | chefin / lohn | `SonstigeAntraegeBereich` | genehmigt / abgelehnt (pas soi-même : `vorschussNichtSelbst.js`) | idem | idem | `vorschuss_genehmigt` → `dispo:<drole>` (`:657,1221`) ; `antrag_entschieden` → MA | — |
| 3 | lohn | idem / `LohnMonatView` | `vorschussAbziehen` « am 15. abgezogen » (`abzugFaelligkeit`, `abzugStand`) | idem | — | `vorschuss_abgezogen` → MA (`:926,1214`) | `lohn.abzug_vorschuss_monat`, `lohn.abzug_folgemonat` |

**États** : `beantragt → pruefung/rueckfrage → genehmigt → abgezogen` | `abgelehnt`.
**Jonctions** : → C27 (retenue dans le mois).
**Vérifié** : `abzuegeJeMitarbeiter` (`lohn/logic.js:746,827`) lit les Vorschüsse `vorschuss` de `sonstige_antraege`, avec Kraftstoff et Fuhrpark.
**Trous candidats** : `genehmigt` reste « ouvert » jusqu'au clic manuel « am 15. abgezogen » (aucun déclenchement par la clôture C27 trouvé) ; la vue `antr` des Einsatzleiter masque le montant (G40) — Rechte cohérents ?

## C24-GESPR — Mitarbeitergespräch et « Sonstiges »
**Acteurs** : MA → verwaltung + chefin + Einsatzleitung (`EINREICHEN_EMPFAENGER.gespraech/sonstiges`) ; décideur : `sonder.antrag_sonstige` (chefin, teamleiter, master).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA | `AntragModal` typ `sonstige`/`gespraech` | demander | `state:antraege` | idem C20 | `antragGlockenEmpfaenger` | `antraege:gespraech_teamleiter` |
| 2 | décideur | `Antraege` | genehmigt / abgelehnt / rueckfrage | idem | `trg_17_c15_e21_entscheiden` | `antrag_entschieden` → MA | `antraege:motiv_nur_entscheider` |

**Trous candidats** : un Gespräch genehmigt ne crée ni rendez-vous ni tâche (pas de lien vers `dispo_chat_termin_anlegen` ou C43) — fin sans fin.

## C25-VERF — Disponibilité / Präsenz déclarée (Bereich Präsenz) et conflits
**Acteurs** : MA (déclare), einsatzleiter (lit en planifiant), assistant (demande).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA | plan MA (`maDesign2/plan/Plan.jsx`) | déclarer verfügbar / nein / Schulung | `state:verf` (`App.jsx:2061`) ; tables `ma_verfuegbarkeit`, `presence` | `presence.trg_60_presence_konflikt` (genehmigt vs plan → Planungsfall) | — | — |
| 2 | assistant | `faktenraum.js` | demander une disponibilité | — | — | `verfuegbarkeit_anfrage` → `ma:<id>` (`lib/assistent/faktenraum.js:612`) | `smart.*` |
| 3 | einsatzleiter | `PlanEdit`, `ErsatzKetteHost` | planifier selon `state:verf` ; `nein` → case en « pendeln » + Planungsfall | `state:conf2`, `planungs_faelle` | idem | — | — |

**Trous candidats** : réponse à `verfuegbarkeit_anfrage` : canal de retour non identifié.

## C26-UNFALL — Arbeitsunfall et Verbandbuch
**Acteurs** : MA → verwaltung + einsatzleiter ; lecture Verbandbuch : verwaltung, lohn.

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA | `ArbeitsunfallMelden.jsx` (via `MaC2ProblemWahl`, `PROBLEM_UNFALL`) | `arbeitsunfall_melden` (quand, Baustelle, Hergang, Körperteil, Zeuge, Erste Hilfe, AU, photo) ; file hors ligne | table `arbeitsunfaelle` (`20261113432240_t01_arbeitsunfall_verbandbuch.sql`) | RPC (re-juge tout) ; `arbeitsunfall:foto_nur_verbandbuch` | `arbeitsunfall` → `dispo:verwaltung` et `dispo:einsatzleiter`, sans contenu médical (`arbeitsunfall/logic.js:65,67`) | `ma:arbeitsunfall` |
| 2 | MA | `KrankUnfallFeld.jsx` | lier à une Krankmeldung (`arbeitsunfall_krank_verknuepfen`) | colonne `krank_antrag_id` | RPC | — | — |
| 3 | verwaltung / lohn | `Verbandbuch.jsx` | lire (`verbandbuch_lesen`, droit `lesen.verbandbuch`) | idem | RPC | — | — |
| 4 | MA | profil | `arbeitsunfaelle_eigene` | idem | RPC | — | — |

**États** : aucun (table sans colonne de statut ; seulement `gemeldet_am`, `archiviert_am`).
**Trous candidats** : **circuit sans fin** : pas d'état « bearbeitet », pas d'étape Unfallanzeige BG (obligatoire au-delà de 3 jours d'AU), pas de NK/QM automatique (herkunft `ereignis` existe en C38 mais pas de lien trouvé).

---

# C. PAIE (Lohn) — accès donné par la propriétaire

## C27-LOHNM — Lohn-Monat : calcul → contrôle → Klärung → clôture → Freigabe → export → bulletin au MA
**Acteurs** : lohn (pilote), chefin/master, einsatzleiter (Klärung), MA (destinataire), statistiker (Lohnkosten).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | lohn | `LohnMonatView` (`App.jsx:16213`, vue `lohnmonat`), `LohnBereich.jsx`, `lohnauto` | calcul `berechneLohnMonat`, `nachweisMonat` (lit plan, `state:conf2`, `state:ist`, `state:zeitbefunde`, `state:durchfuehrung`, `state:antraege`, `state:lohnsaetze`, `state:buero`, abzüge) | lecture ; `state:lohnkonfig`, `state:lohnkonditionen` | — | — | `lohn` (kv/tables), `lohn:monat_geteilt`, `lohn:segment_merken`, `lohn:feiertag_stundengenau` |
| 2 | lohn | `PruefassistentPanel.jsx` (`lohn/pruefassistent.js`) | `lohnBlocker`, `lohnAnomalien`, `vormonatVergleich`, `IstzeitFehltHinweis` | — | — | `LohnUngeklaertSignal` | `lohn:pruef_vertrag_volumen` |
| 3 | lohn ↔ einsatzleiter | `KlaerungTab.jsx` | ouvrir/répondre une Klärung (C28) | `state:lohnklaerung` | `trg_20_lohnklaerung_nur_die_antwort` | `lohn_klaerung` | — |
| 4 | lohn | `MonatsAbschluss.jsx` (`modules/abschluss`) | `abschlussPruefung` puis clôture avec photo (`schnappschuss`), `ABSCHLUSS_STATUS` offen/geprueft/geschlossen ; rouvrir (`wiederOeffnenText`) | `state:monatsabschluss`, `state:lohnabschluss` ; tables `monatsabschluesse` (`trg_20_kein_zukunftsmonat`, `trg_05_monatsabschluesse_ohne_personen`), `monatsabschluss_verlauf`, `monatsabschluss_kennzahlen` | **gardes mois clos** : `trg_17_lohn_monat_conf2_ds`, `trg_17_lohn_monat_listen`, `trg_17_lohn_monat_nachweis`, `trg_19z_lohn_monat_antraege`, `trg_14_plan_week_monat_zu`, `zuweisungen.trg_17_lohn_monat_zuweisung` | — | `lohn.monat_geschlossen_serveur`, `lohn.monatsabschluss_garde`, `lohn.monat_schluessel_zuerst`, `abschluss.erzwungen_mit_notiz`, `abschluss.durchfuehrung_pflicht`, `abschluss.laufender_monat_zu`, `lohn:monat_zu_conf2_durchfuehrung_1118`, `lohn:monat_zu_antraege_1118`, `planung:monat_zu_server` |
| 5 | lohn | `SammelFreigabeKnopf.jsx`, liste du mois | Freigabe par MA (`lohn/repository.js:582 freigeben`), Sammelfreigabe, Rücknahme | `state:lohnfreigabe` ; tables `lohn_freigaben`, `lohn_abrechnungsstand` | `trg_17_lohn_freigabe_monat_garde` | `lohn_freigabe` → `ma:<id>` (`repository.js:645,672`, `sammelfreigabe.js:209`) | `lohn:freigabe_monat_garde`, `lohn:sammelruecknahme`, `lohn:abrechnung_nur_lohn` |
| 6 | lohn | `NachweisTab.jsx`, `NachweisSammelPdf.jsx` | Stundennachweis PDF (`nachweisPdfErzeugen`) | `state:nachweis` ; table `lohn_nachweis_azk` | `trg_17_lohn_monat_nachweis` | `nachweis_erzeugt` → `ma:<id>` (`repository.js:1027`) | `lohn:nachweis_*` (une dizaine) |
| 7 | lohn | export (`csvMonat`, `csvLohnGesamt`, `bueroCsvDatev`, `DatevPnrFeld`) | export Steuerberater DATEV / CSV / PDF | `state:lohnexporte` ; table `lohn_exporte` | — | — | `lohn:export_gesamt_csv`, `statistik.lohn_unbekannt_export` |
| 8 | lohn | `LohnView` (`App.jsx:13848`, vue `lohn`) | déposer le bulletin (PDF/photo) par MA et mois | `state:lohn` (+ fichier) ; table `lohn_abrechnungen` | `useSchreibWache("lohn")` | `lohn_abrechnung` → `ma:<id>` (`App.jsx:13865`) | `ma:lohn_neu_marke_1121` |
| 9 | MA | `MaProfil` (`App.jsx:21562`), `ProfilTeamNachweise.jsx` | lire ses bulletins (`meine_lohnabrechnungen`) et Nachweise | RPC | RPC | — | — |
| 10 | statistiker | `LohnkostenAblage.jsx` | Lohnkosten par période/chantier | `state:lohnkosten` | — | — | `statistik:lohnkosten_server`, `abschluss:lohnkosten_beim_abschluss` |
| 11 | lohn | `lohnAusgleich.js` | mois rouvert après paiement → Ausgleich au mois suivant | `state:monatsabschluss` | — | `LohnAusgleichHinweis` | — |

**États du mois** : `offen → geprueft → geschlossen` (rouvrable avec notiz) ; Freigabe MA : non freigegeben → `FREIGEGEBEN` → `ZURUECKGENOMMEN` ; `freigabeVeraltet` si les données bougent.
**Jonctions** : ← C02, C07, C08, C09, C20, C21, C23, C29, C30, C31, C33 (Kraftstoff-Abzug), C35 (Fuhrpark-Abzug), C17 (Kaution) ; → C54 (Lohnkosten), C10 (mois clos verrouille LN : `lnLohnMonatZu`).
**Trous candidats** : l'ordre Abschluss ↔ Freigabe ↔ Export n'est pas imposé par une porte unique (trois gestes, trois clés) ; le bulletin (`state:lohn`) est un fichier déposé à la main, sans lien avec la Freigabe calculée ; beaucoup de règles de paie derrière interrupteurs `lohn:*` AUS.

## C28-LKLAER — Lohn-Klärung (Lohn ↔ Einsatzleitung ↔ MA)
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | lohn | `KlaerungTab.jsx`, `sammelRueckfrage.jsx` | ouvrir un cas numéroté (`lohn_klaerung_nummer_vergeben`, `fallNummerVergeben`) | `state:lohnklaerung` ; tables `lohn_klaerungsfaelle`, `lohn_klaerung_nummern` | RPC numéro | `lohn_klaerung` → `dispo:einsatzleiter` (`lohn/klaerung.js:554,728`) | `lohn:klaerung_monat_real` |
| 2 | einsatzleiter | idem (vue Lohn-Klärung) / `MaPlan` | répondre | idem | `trg_20_lohnklaerung_nur_die_antwort` (seule la réponse s'écrit) | `lohn_klaerung` → `dispo:lohn` (`:585,670`) ; depuis le MA : `MaPlan.jsx:173` | — |
| 3 | lohn | idem | clore / verwerfen (`fallNummerErledigt`) | idem | — | — | — |

**États** : `LOHN_KLAERUNG_STATUS` (offen → beantwortet → erledigt/verworfen), `istUeberfaellig`.
**Trous candidats** : Klärung ouverte qui bloque la Freigabe (`lohnKlaerungSperrText`) mais relance d'échéance seulement par affichage.

## C29-BUERO — Büro-Stunden (personnel de bureau)
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | lohn | `BueroKalender.jsx`, `BueroPersonal.jsx` | saisir les heures (la source est une saisie, jamais le plan, `lohn/buero.js:1-11`) ; fiches bureau (`bueroFicheNeu`) | `state:buero`, `state:buerokonfig`, `state:bueroabschluss` ; tables `buero_zeiten` (`trg_10_monat_offen`, `trg_11_freigabe_frei`, `trg_12_kein_doppelter_tag`), `buero_konditionen`, `buero_monatsabschluss` | `trg_19b_app_state_buero_ueberlappung` | — | `lohn:buero_ueberlappung_server`, `lohn:buero_satz_ein_ort`, `buero:datev_vermerk_monat` |
| 2 | lohn | idem | geprüft / korrigiert (motif) | idem | idem | `buero_geprueft`, `buero_pruefung` → `ma:<id>` (`buero.js:449,512,553,612`) | — |
| 3 | lohn | idem | clôture bureau + DATEV (`bueroCsvDatev`) | idem | — | — | — |

**Trous candidats** : le salarié de bureau ne saisit pas lui-même (ok si voulu) ; deux clôtures (chantier C27, bureau) pour une même personne mixte.

## C30-AZK — Arbeitszeitkonto, Urlaubskürzung, Sonderfall
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | lohn | `AzkModusJeMa.jsx`, `AzkMonatsentscheid.jsx`, `AzkAuszahlungFelder.jsx` | régler l'AZK par MA ; décision mensuelle (Aufbau/Abbau/Auszahlung, `azkMonatsentscheidRegel.js`) | `state:azkeinstellungen`, `state:azkkorrektur` | `trg_17_lohn_monat_listen` | `azk_einstellung` → `ma:<id>` (`azkEinstellungen.js:101,132,165`) ; `azk_korrektur` → MA (`azk.js:133,163`) | `schreib_zeile.azkeinstellungen` |
| 2 | lohn | `UrlaubKuerzungEntscheidung.jsx` | kürzen / zurücknehmen | `state:urlaubkuerzung` | `trg_17_urlaubkuerzung_garde` | `urlaub_kuerzung` → MA (`urlaubKuerzungRepository.js:51`) | `lohn:urlaub_kuerzung_entscheidung`, `lohn:urlaub_kuerzung_ausblenden` |
| 3 | lohn | `sonderfall.js` | Sonderfall (motif, jour) | `state:lohnsonderfall` | `trg_17_lohn_monat_listen` | `lohn_sonderfall` → MA (`sonderfall.js:101`) | — |

## C31-LSATZ — Lohnsätze, Konditionen, Zuschläge, Einstellungen
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | lohn | `LohnSaetze` (`App.jsx:13943`), `StundensatzMatrix.jsx`, `KonditionenGueltigAb.jsx`, `ZuschlagConfig` (`App.jsx:15958`) | saisir taux / Zuschläge datés (`lohnsatz_schreiben`, `lohnsaetze_zeile_setzen`) | `state:lohnsaetze`, `state:lohnkonditionen` ; tables `lohn_stundensaetze`, `lohn_zuschlagsregeln`, `lohn_funktionszusaetze`, `lohn_vma_regeln` | `trg_12_lohn_zuschlaege_recht`, `lohn_stundensaetze.app_state_override_trg` | `lohn_regel`, `lohn_kondition` → `dispo:<wer>` (`lohn/repository.js:807,925,967`) | `schreib_zeile.lohnsaetze`, `verlauf:lohnsatz_maske`, `stammdaten.loehne_entfernen_lohn` |
| 2 | lohn | `einstellungen/` | Lohn-Einstellungen versionnées (`versionPruefen`, `nurAngefuegt`) | `state:lohneinstellungen` | `trg_17_lohneinstellungen_garde` | — | `lohn:einstellungen` |

---

# D. FLOTTE ET CARBURANT

## C32-KRAFT — Kraftstoff : Anfrage → Freigabe → Tanken → Beleg → Prüfung → Rückzahlung / Abzug → Zuordnung
**Acteurs** : MA (conducteur), kraftstoff (Tank-Manager, seul décideur standard), lohn (Abzug), lnb (Zuordnung chantier), einsatzleiter (lecture masquée de l'argent).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA | `TankBlattNeu.jsx`, `KraftstoffEinstieg.jsx` (`modules/maB3`), `MeineAnfragen.jsx`, `FahrtenWahl.jsx` | `einreichen` (`kraftstoff/repository.js:552`) : Fahrten, km (calcul indicatif, RPC autoritaire) ; nachträglich (`maNachtraeglich.js`) | `state:fuelreq` ; RPC `kraftstoff_anfrage_einreichen` ; tables `kraftstoff_anfragen` (`trg_20_verbuchung`, `trg_25_kosten_baustelle`), `kraftstoff_umwege`, `kraftstoff_anfrage_nummern` | `trg_15u_kraftstoff_motiv_pflicht`, `trg_15u_kraftstoff_schicht_neu`, `trg_95k_kraftstoff_anfrage_nummer`, `trg_18_fuelreq_chats_garde` | `kraftstoff_anfrage` → `dispo:kraftstoff` (`repository.js:643`, `maNachtraeglich.js:134,150`) | `kraftstoff`, `kraftstoff:motiv_pflicht`, `kraftstoff:ma_nachtraeglich`, `kraftstoff:anfrage_korrektur`, `kraftstoff:offline_wartet_netz`, `kraftstoff:server_eingang` |
| 2 | kraftstoff | `KraftstoffLeitstand.jsx`, `LeitstandAnfragen.jsx`, `FreigabeFahrten.jsx` | `annehmen` (montant libéré, `:1283`) / `ablehnen` (`:1624`) / `anfrageWiederOeffnen` / `freigabeKorrigieren` ; TÜV-Abweisung (`tuevAbweisen`) | idem ; `kraftstoff_transaktionen` | `trg_12_fuelreq_tag_absage` (motif d'absage par jour) | `kraftstoff_anfrage_angenommen`/`_abgelehnt`/`_revision`/`kraftstoff_freigabe_korrigiert` → `ma:<id>` (`:1379,1646,1721,1809`) ; `kraftstoff_freigabe` → `dispo:<drole>` (`:393`) ; `fahrzeug_tuev` → `dispo:fuhrpark` (`:498`) | `kraftstoff:tag_absage_grund_1119`, `kraftstoff:anforderung_schliessen` |
| 3 | MA | (hors app) | tanke | — | — | — | — |
| 4 | MA | `TankBlattBeleg.jsx`, `TankBelegAkte.jsx` | `belegEinreichen` (`:704`), OCR montant | `state:fuelreq` ; RPC `tankbeleg_einreichen` ; table `tankbelege` | `trg_11_tankbeleg_doppel`, `trg_13_*` (fichier gardé) | `tankbeleg_eingereicht` → `dispo:kraftstoff` (`:816`) ; écart → `tankbeleg_differenz` → MA (`:812`) | `kraftstoff:beleg_nur_eigene`, `kraftstoff.beleg_geldfelder_fest` |
| 5 | Wächter / kraftstoff | `OffenOhneBeleg.jsx`, `logic.js:935 tankbelegMahnungen`, `erinnern` (`:2538`) | relance du Beleg manquant | — | **client** (Wächter) ; table `erinnerungen.trg_50_tankbeleg_stufe` | `tankbeleg_mahnung` → MA et `dispo:kraftstoff` (`logic.js:935,946`) ; `tankbeleg_fehlt` (`:2560`) | `kraftstoff:alarm_server` |
| 6 | kraftstoff | `LeitstandBelege.jsx`, `BelegAblehnen.jsx`, `BelegStellvertretend.jsx`, `LeitstandDoppelbelege.jsx` | `belegPruefen` (`:1821`) / `belegAblehnen` (`:2287`, RPC `kraftstoff_beleg_ablehnen_protokollieren`) / `belegTeilAnnehmen` (`:2322`) / stellvertretend / Doppelbeleg freigeben-verwerfen / `pruefungWiederOeffnen` | idem ; tables `kraftstoff_beleg_ablehnung`, `kraftstoff_beleg_stellvertretend` (immuables) | `trg_13_fuelreq_beleg_ablehnung`, `trg_13_fuelreq_beleg_stellvertretend` | `tankbeleg_geprueft`/`tankbeleg_korrektur`/`tankbeleg_abgelehnt` → MA (`:1917,1923,2309,2346`) ; `tankbeleg_doppelt` → `dispo:kraftstoff` (`:3742`), freigegeben/verworfen → MA | `kraftstoff:beleg_ablehnen`, `kraftstoff:beleg_teilannahme_1128`, `kraftstoff:beleg_stellvertretend`, `kraftstoff:notfall_beleg_uebernehmen` |
| 7 | MA | `TankBlattDetail.jsx`, `TransaktionsChat.jsx` | `belegErgaenzen` après correction (`:1436`) ; chat de la transaction | idem ; table `kraftstoff_nachrichten` | — | `tankbeleg_ergaenzt` → `dispo:kraftstoff` (`:1537`) ; `kraftstoff_nachricht` ↔ (`:2613,2620`) | `kraftstoff:chat_zuruecknehmen`, `kraftstoff:chat_zuruecknehmen_knopf_1121` |
| 8 | kraftstoff | `LeitstandRueckzahlungen.jsx`, `RueckzahlungAusnahmen.jsx` | `rueckzahlungAnfordern` (`:2946`) / `rueckzahlungErledigen` art bar/Überweisung/mitLohn (`:2988`) / Ausnahme | `state:fuelreq` ; table `kraftstoff_rueckzahlungen` | `trg_12_fuelreq_rueckzahlung_genehmigt` | `kraftstoff_rueckzahlung` → MA (`:2485,2973,3022`) ; mitLohn → `kraftstoff_lohnabzug_verschoben` → `dispo:lohn` (`:3017`) ; Ausnahme (`:3937`) | `kraftstoff:rueckzahlung_nur_genehmigt`, `kraftstoff:rueckzahlung_ausnahme` |
| 9 | kraftstoff | `KraftstoffBuchhaltung.jsx` | Belegverlust (`belegverlustErfassen`), `vorschussFehlend`, `bewegungStornieren` | `state:fuelreq` ; tables `kraftstoff_belegverluste`, `ma_konten` (`trg_00_saldo_schutz`), `ma_konto_bewegungen` (immuable, `trg_50_saldo`) | — | `kraftstoff_belegverlust`, `kraftstoff_fehlendes_geld`, `kraftstoff_bewegung_storno` → MA | `kraftstoff:konto_verwaist_1119` |
| 10 | lnb / kraftstoff | `LeitstandZuordnung.jsx`, LN-Management | rattacher le Beleg au(x) chantier(s) (`tankbelegZiele`, Leistungszeitraum) | `state:tankbelegzuordnung` ; table `tankbeleg_zuordnungen` | `trg_10_tankbeleg_freigabe` | `tankbeleg_zuordnung_freigegeben` → `dispo:kraftstoff` (`ln/managementRepository.js:1143`) | `schreib_zeile.tankbelegzuordnung` |
| 11 | kraftstoff | `Wochenprognose.jsx`, `VerbrauchWoche.jsx`, `KraftstoffAbweichungen.jsx`, `LeitstandBericht.jsx` | prévision, contrôle de consommation, Bericht | `state:fuelwk` ; tables `kraftstoff_wochen`, `kraftstoff_tageskosten` | — | `VERBRAUCH_PRUEF_TYP` → `dispo:<drole>` (`verbrauchSchaetzung.js:495`) | `kraftstoff:wochen_archiv` |

**États Anfrage** : `eingereicht → angenommen | abgelehnt → ausgezahlt → beleg_erhalten → abgeschlossen` (`kraftstoff/logic.js:232`) ; Beleg `fehlt → eingereicht → geprueft | korrektur | abgelehnt | teilweise` ; Zuordnung `vorschlag → freigegeben`.
**Jonctions** : → C33 (Abzug salaire), C10 (Zuordnung via LN-Management), C54 (coût chantier : `kraftstoff_baustelle_verbuchung`), C34/C36 (véhicule, TÜV), C16 (conflit FG), C46 (Anforderung « Tankbeleg senden »).
**Trous candidats** : relance du Beleg manquant dépend d'un navigateur ouvert (`waechterUhr.js:10-11` cite explicitement « Tankbeleg-Mahnung ») ; `ausgezahlt` : geste de paiement réel non identifié (statut posé par quoi ?) ; refus d'Anfrage : retour au MA ✓, mais réouverture par le MA non trouvée (seulement par le Leitstand).

## C33-KABZ — Kraftstoff-Lohnabzug et Aufrechnung du compte MA
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | kraftstoff | Leitstand | `lohnabzugVorschlagen` (`:1950`) | `state:fuelreq` (Lohnabzüge) ; table `kraftstoff_lohnabzuege` | `trg_17_lohndroits_kraftstoff_konto`, `trg_17_lohndroits_lohnabzug_monat` | `kraftstoff_lohnabzug` → `dispo:lohn` et MA (`:1979,1985`) | `kraftstoff:lohnabzug_recht_streng` |
| 2 | lohn | `LohnPostfach.jsx` (`abzugQuelle`), `FuhrparkAbzuegeTeil` | `lohnabzugBestaetigen` (`:2006`) / `lohnabzugAblehnen` (`:2095`) / `lohnabzugStornieren` | idem | idem | → MA et `dispo:kraftstoff` (`:2048-2180`) ; verschoben → `dispo:lohn` | `postfach:lohn` |
| 3 | kraftstoff | `KraftstoffBuchhaltung` | `aufrechnungFreischalten` (`:2502`) | `ma_konten` | `trg_00_saldo_schutz` | `kraftstoff_aufrechnung` → MA (`:2519`) | — |

**États** : `vorgeschlagen → bestaetigt | abgelehnt` (+ storniert) (`kraftstoff/repository.js:141`).
**Vérifié** : `abzuegeJeMitarbeiter({ kraftstoff, fuhrpark, antraege })` (`lohn/logic.js:746`) reprend les Abzüge dans le mois.
**Trous candidats** : Abzug `vorgeschlagen` non traité par Lohn avant la clôture du mois : report automatique ou perte ? (`kraftstoff_lohnabzug_verschoben` existe, déclencheur à vérifier).

## C34-FZZU — Fahrzeug-Zuordnung, Fahrzeug-Anfrage, Übergabe/Rückgabe-Protokoll
**Acteurs** : fuhrpark, MA, einsatzleiter (lecture), teamleiter (`fzteam`, lecture).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA | `MaFahrzeugPanel` (`App.jsx:20339`) | `fahrzeugAnfrageStellen` (`fuhrpark/repository.js:1221`) | `state:fuhrpark` ; table `fahrzeug_anfragen` | — | `fz_anfrage` → `dispo:fuhrpark` (`:1252`) | `fuhrpark:anfrage_glocke_weg_1121` |
| 2 | fuhrpark | `FuhrparkBereich.jsx` (`fzzuord`), `AnfrageZuordnen.jsx`, `FahrzeugBedarf.jsx` | `fahrzeugAnfrageErledigen` (`:1258`) ; `zuordnen` (`:295`) / période (`zuordnungPeriodeSpeichern/Bearbeiten/Loeschen`) | `state:fuhrpark` ; tables `fahrzeuge` (`trg_50_zuordnung`), `fahrzeug_zuordnungen` | `trg_41_d5_regeln` | `fz_anfrage` → MA (`:1016,1283`) ; `fahrzeug_zugeordnet`/`fahrzeug_entzogen` → MA (`:179,191`) | `fuhrpark:bedarf_glocke`, `fuhrpark:bedarf_glocke_nur_voll`, `fuhrpark:aktueller_ma_schreiben` |
| 3 | fuhrpark + MA | `FahrzeugProtokollSheet.jsx`, `protokollAnsicht.jsx`, `josanSheet.jsx`, `FahrzeugAkte.jsx` | `protokollAnlegen` Übernahme/Rückgabe signé (`:1305`, `PROTOKOLL_ART`) ; `protokollWiderrufen` (`:1426`) | `state:fuhrpark` ; table `fahrzeug_protokolle` (`trg_00_unveraenderlich`) | `trg_17_fuhrpark_protokoll_datum` | `fz_protokoll` → `dispo:fuhrpark` et MA (`:1388-1478`, `fahrzeugAkte.js:256-270`) | `fuhrpark:protokoll_datum`, `fuhrpark:protokoll_josan_formular`, `fuhrpark:glocke_ohne_uebergabe_1124`, `uebernahme:rueckgabe_gesperrt`, `fuhrpark:fahrzeug_akte` |
| 4 | teamleiter | `TeamFahrzeuge.jsx`, `TeamFahrzeugeAnsicht.jsx` (`fzteam`) | lecture TÜV/permis de son équipe (RPC `team_fahrzeuge_lesen`) | RPC | RPC | — | `fuhrpark:team_sicht` |

**États véhicule** : `verfuegbar / unterwegs / werkstatt / stillgelegt` (`fuhrpark/logic.js:20`) ; Anfrage offen → erledigt (antwort) ; Protokoll posé → widerrufen.
**Trous candidats** : la Zuordnung sans Protokoll d'Übergabe est possible (`OHNE_UEBERGABE_ARTEN`, `fuhrpark:glocke_ohne_uebergabe_1124`) ; signature MA du protocole : porte serveur de la signature non identifiée.

## C35-FZSCH — Panne / Schaden / Unfall véhicule → Reparatur-Freigabe → Bußgeld / Lohnabzug
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | MA | `SchadenMelden.jsx` | `schadenMelden` (`SCHADEN_ARTEN` panne/schaden/unfall, `:2082`) / `panneMelden` (`:1487`) | `state:fuhrpark` ; RPC `fuhrpark_schaden_melden` ; table `fahrzeug_ereignisse` | `trg_15f_app_state_fuhrpark_schaden` | `fz_panne` → `dispo:fuhrpark` (`:1538,2110`) | `fuhrpark:schaden_jedes_fahrzeug`, `fuhrpark:schaden_monat_zu_warnung_1121`, `fuhrpark:ereignis_idempotent` |
| 2 | fuhrpark | `FuhrparkBereich` (`fzereignis`) | `panneStatusSetzen` gemeldet → geschätzt → an_leitung → erledigt (`PANNE_STATUS`, `logic.js:1184`) | idem | — | `fz_panne` → MA (`:1617,1630`), → `dispo:chefin` (`:1621`) | `fuhrpark:glocke_gegenteil_zurueck_1121` |
| 3 | chefin | `ReparaturFreigabe.jsx` | libérer la réparation | idem | — | `fz_panne` → `dispo:fuhrpark` (`reparaturFreigabe.js:87`) | `fuhrpark:gf11_reparatur_freigabe` |
| 4 | fuhrpark | `BussgeldTeil.jsx`, `abzugTuer.js` | Bußgeld / Selbstbeteiligung → Lohnabzug (`ABZUG_ARTEN`) | `state:lohnabzug_fuhrpark` | — | `fuhrpark_lohnabzug` → `dispo:lohn` et MA (`abzugTuer.js:73,77,100`) | `fuhrpark:bussgeld_abzug` |
| 5 | lohn | `FuhrparkAbzuegeTeil.jsx` (`lohn/fuhrparkAbzug.js`) | accepter / refuser l'Abzug | `state:lohnabzug_fuhrpark` | — | → MA et `dispo:fuhrpark` (`fuhrparkAbzug.js:92-118`) | — |

**Trous candidats** : un Unfall de véhicule avec blessé ne rejoint pas C26 ; `an_leitung` sans délai/relance.

## C36-FZFRI — TÜV, Wartung, Versicherung, Kosten, Fahrten, ADAC
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | fuhrpark | `FuhrparkBereich` (`fzwartung`, `fzversicherung`, `fzkosten`, `fzadac`, `fzfahrten`) | `speichern` (dates TÜV/Wartung), `versicherungSpeichern`, `kfzKostenSpeichern` (`KFZ_KOSTEN_ART`), documents (`fahrzeugDokumentAnlegen`) | `state:fuhrpark` ; tables `fahrzeug_versicherungen`, `fahrzeug_kosten`, `fahrzeug_dokumente` | `trg_41_d5_regeln` | Wächter `FuhrparkWaechter` : J-60/J-30 (`WARTUNG_WARNUNG`) → `dispo:fuhrpark` | `fuhrpark:fz02_fristen_glocken`, `fuhrpark:fz04_tuev_grenzen`, `fuhrpark.rf2_archiv` |
| 2 | fuhrpark | `fzfahrten` | trajets reconstitués depuis le plan (`planBedarf.js`) | lecture | — | — | `fuhrpark:akte_wochenplan_1124` |

**Trous candidats** : échéances TÜV seulement par Wächter navigateur (aucun cron trouvé pour le Fuhrpark) ; véhicule TÜV échu toujours planifiable ? (`tuevAbweisen` seulement côté Kraftstoff).

## C37-FS — Führerschein-Kontrolle
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | fuhrpark | `FuehrerscheinWaechter.jsx`, `fzfuehrerschein`, `BefaehigungFelder.jsx` (Verwaltung) | contrôle périodique ; `fuehrerscheinSetzen` (`:1110`) | `state:fuhrpark` ; RPC `befaehigung_fuehrerschein_setzen` ; table `fuehrerscheine` | RPC | `fz_fuehrerschein` → `dispo:fuhrpark` et MA (`fuehrerscheinWaechter.js:40,42`) | `sonder.fuehrerschein_pflegen`, `fuhrpark:fuehrerschein_nur_lesen` |
| 2 | einsatzleiter | plan | conducteur sans permis valable (`planung:fahrer_kandidaten`) | lecture | — | — | `planung:fahrer_kandidaten` |

**Trous candidats** : contrôle échu → aucun blocage serveur de la planification « Fahrer » trouvé.

---

# E. QUALITÉ, NOTATION, DOCUMENTS, OBLIGATIONS

## C38-NK — Nichtkonformität (QM), Nachfassen, Audit-Mappe, Kennzahlen
**Acteurs** : qm (pilote), teamleiter/chefin/einsatzleiter (`NK_MELDEN_AN`), MA (déclare un écart, donne une Erklärung), responsable de mesure.
Statut **dérivé** du contenu, jamais saisi (`lib/audit/nichtkonformitaeten.js:85`).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | qm / Dispo / MA | `NkRegister.jsx` (vue `abweichungen`), `MaAbweichungMelden.jsx` | `erfassen` (herkunft : kontrolle, ereignis, reklamation, arbeitszeit, schuldfrage, audit, meldung) | `state:nichtkonformitaeten` ; table `qm_kv_eintraege` (miroir) | `trg_14_nk_zweite_meldung` | `nichtkonformitaet_qm_neu` → `dispo:qm` (`:503`) ; `dispo:<an>` (`:511`) | `qm:nk_eigene_glocke`, `nk:zweite_meldung` |
| 2 | qm | `QmUebersicht.jsx` (vue `qmcockpit`) | `bewerten` (schwere, wesentlich), `sofortmassnahme`, `ursacheFesthalten` (5 Warum) | idem | — | — | `qm:nk_bewertung_offen` |
| 3 | qm | idem | `massnahmeHinzufuegen` (korrektur/vorbeugung, verantwortlich, frist) / `massnahmeZurueckziehen` | idem | — | **aucune** cloche au responsable trouvée | — |
| 4 | responsable | idem | `korrekturMelden` | idem | — | **aucune** cloche au QM trouvée | — |
| 5 | qm | idem | `wirksamkeitPruefen` wirksam / fehlgeschlagen | idem | — | — | — |
| 6 | qm → MA | `MaNkErklaerungen.jsx` | `erklaerungAnfordern` → MA `erklaerungAbgeben` / `erklaerungZurueckziehen` | idem | `darfErklaerungAbgeben` | `nichtkonformitaet` → `ma:<id>` (`:940`) ; réponse MA → **pas de cloche trouvée** | `ma:nur_ansicht_ohne_tuer` |
| 7 | qm | idem | `schliessen` (texte, ausnahme) / `wiedereroeffnen` | idem | — | MA informé (`nkAbschlussMa.js:41`) | — |
| 8 | système | `NachfassMarke.jsx`, `audit/nachfassen.js` | Nachfassen (relances d'échéance) | `state:nachfassen` | client | `dispo:<rolle>` (`nachfassen.js:149`) | — |
| 9 | qm / chefin | `AuditMappe.jsx`, `AuditParcours.jsx`, `AuditKennzahlen.jsx`, `KennzahlenSchirm.jsx` | constituer la Mappe d'audit (PDF/paquet), parcours guidé, Kennzahlen | `state:auditmappen` ; RPC `audit_probe_ablegen` ; table `audit_probe_ablage` | — | — | `audit:mappe_pdf`, `auditmappe.paket.*`, `audit:parcours_gefuehrt`, `audit:kennzahlen_schirm` |

**États** : `erfasst → bewertet → massnahmen → korrektur_gemeldet → wirksamkeit_geprueft | wirksamkeit_fehlgeschlagen → geschlossen` (réouverture possible).
**Jonctions** : ← C06 (Kontrolle), C18 (QM-Kontrolle), C39 (Schuldfrage), C27/C08 (dépassement ArbZG), C42 (Ereignis du Baustellen-Postfach) ; → C54 (Kennzahlen).
**Trous candidats** : étapes 3, 4 et 6 sans cloche à l'étape suivante (à confirmer par l'audit : peut-être couvert par Nachfassen) ; Arbeitsunfall (C26) n'alimente pas NK.

## C39-NOTE — Notation : Stellungnahme, Schuldfrage, Notenvorschlag, Pünktlichkeit
**Acteurs** : einsatzleiter (crée, décide), MA (répond), teamleiter/chefin (lecture).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | einsatzleiter | `StellungnahmeBereich.jsx` (vue `notation`) | `stellungnahmeSpeichern` sur un Ereignis (`ereignisEntscheiden`) | `state:notation` ; tables `stellungnahmen` (`trg_60_stell_aktiv`), `stellungnahme_verursacher` (`trg_50_schuld_bewertung`) | `trg_14n_notation_ma_vorschlag` | `stellungnahme_offen` → `ma:<id>` (`notation/repository.js:123`) | `notation:dispo_ohne_stellungnahme`, `notation:dispo_zusammenfassung` |
| 2 | MA | `MaStellungnahme.jsx`, `StellungnahmeBanner.jsx` | `stellungnahmeAntworten` | idem ; table `stellungnahme_antworten` | — | `stellungnahme_beantwortet` → `dispo:<erstelltVon>` (`:782`) | — |
| 3 | einsatzleiter | idem | `schuldEntscheiden` (verschuldet / kein_verschulden) | idem | — | `stellungnahme_entschieden` → MA (`:963`) | `notation:bewertet_schliesst` |
| 4 | système / einsatzleiter | idem | Notenvorschlag (`bewertungHinzufuegen`, `puenktlichkeitBuchen`) | `state:notation` ; tables `ma_bewertung_ereignisse` (`trg_50_recalc`), `ma_noten_vorschlaege`, `notation_regeln` | `trg_19_app_state_notation_korrektur` | `notenvorschlag_offen` → `dispo:einsatzleiter` (`:502`) | `notation:vorschlag_null_weglassen`, `notation:note_korrigieren_server`, `notation:objektiv_mit_punkten` |

**États** : `offen → beantwortet → entschieden (verschuldet | kein_verschulden) → erledigt` ; vorschlag → angenommen.
**Jonctions** : ← C06, C07 (Ausfall-Note), C04 ; → C38 (Schuldfrage), C01 (score de planification `notenBeitrag`).
**Trous candidats** : Stellungnahme sans réponse du MA : délai et relance non trouvés.

## C40-DOK — Personal-Dokumente et Scheine : Anforderung → Upload → Prüfung → Ablauf → planbar → Einsatz-Freigabe
**Acteurs** : verwaltung (pilote), MA, einsatzleiter, fuhrpark (Führerschein, C37).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | verwaltung | `VerwaltungBereich.jsx` (vue `dokumente`), `DokumentFiche.jsx` (Datencenter) | `dokumentAnfordern` ; types `dokumentTypSpeichern`/`dokumentTypPflichtUmschalten` | `state:verwaltung`, `state:dokumente`, `state:personalakte`, `state:qualis` ; tables `ma_dokumente` (`trg_05_status`, `trg_60_planbar`), `personalakte_dokumente`, `dokument_typen`, `dokumentkatalog` | `trg_10_dokumentregel_wache`, `trg_19_app_state_dokumente_notbremse` | `dokument_angefordert` → `ma:<id>` (`verwaltung/repository.js:1363`) ; `unterlage_angefordert` (`datencenter/repository.js:324`) | `dokumente:cas`, `dokumente:archiv`, `kvs:dokumente` |
| 2 | MA | `MaProfil` « Meine Nachweise », `ProfilTeamNachweise.jsx`, `MaFuerDich` | téléverser (`dokument_ma_setzen`, `meine_dokumente`) | idem | `trg_16_d4_datei_autor`, `trg_16_d4_datei_fremd` | → `dispo:verwaltung` ? | `ma:meine_dokumente`, `dokumente:ma_direkt` |
| 3 | verwaltung | `DokumentPruefung.jsx`, `DokumentPruefDialog.jsx` | `dokumentPruefen` geprüft / unklar / ungültig | idem | — | `dokument_unklar`/`dokument_ungueltig` → MA (`:1307`) | `verwaltung:pruefung_nach_aenderung` |
| 4 | cron | — | `dokumente_ablauf_pruefen()` (06:00) | `erinnerungen`, `notifications` | cron | `dokument_ablauf` → `dispo:verwaltung` et MA (`verwaltung/repository.js:2665,2690`) | `dokumente:fristen_server`, `verwaltung:ablauf_j7_hoch` |
| 5 | système | planification (C01) | non planifiable si document échu (`expiredCerts`, `planbar_medizinisch`) | `ma_dokumente.planbar` | `trg_60_planbar`, `mitarbeiter.trg_61_planbar_wiedereintritt` | `nicht_planbar` → MA (`:3807`) | `verwaltung:lesefehler_nicht_planbar`, `pflichten:medizin_unbewertet` |
| 6 | verwaltung → einsatzleiter | `VerwaltungBereich` | `einsatzFreigabeAnfordern` (congé approuvé vs Schichten, ou pflicht) → `einsatzFreigabeEntscheiden` | `state:verwaltung` | — | `einsatz_freigabe_angefordert` → `dispo:einsatzleiter` (`:2297`) ; décision → `dispo:verwaltung` + MA (`:2355,2361`) ; rouverte (`:2432-2443`) | `verwaltung:pflicht_freigabe_glocke` |
| 7 | verwaltung | `medizinisch` | `medizinischOeffnen` (accès tracé) | table `medizinisch_zugriffe` | — | — | `personal:medizin_dokument_maske`, `lot_l` maske |
| 8 | verwaltung | idem | supprimer / restaurer un document | `state:dokumente` → Papierkorb | `trg_93_dokumente_papierkorb` | `dokument_geloescht` → MA (`:932,1010`) + `dispo:verwaltung` | `verwaltung:papierkorb_spur` |

**États document** : angefordert → hochgeladen (ungeprüft) → geprüft | unklar | ungültig ; gültig → läuft_ab (J-30/J-7) → abgelaufen ; supprimé → wiederhergestellt.
**Jonctions** : → C01 (Sperre), C37, C41, C42 (Datencenter), C46 (Anforderung « Dokument senden »).
**Trous candidats** : l'upload MA (étape 2) n'a pas de cloche Verwaltung identifiée (la RPC `dokument_ma_setzen`, `20261105060000_audit_e7_dokument_ma_direkt.sql`, n'écrit aucune notification) ; `unklar` sans geste MA de réponse dédié.

## C41-SCHUL — Schulungen, Unterweisungen, PSA et signatures
**Acteurs** : verwaltung, einsatzleiter, MA.

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | verwaltung | `VerwaltungBereich` (`schulungen`), `SchulungOrtFeld.jsx`, `schulungPose.js` | `schulungSpeichern` (date obligatoire), zuweisen | `state:verwaltung` ; tables `schulungen`, `team_schulungen` | — | `schulung_zugewiesen` → `ma:<id>` (`dispoteam/komm/schulungZuweisungGlocke.js`) ; `SCHULUNG_ANGEKUENDIGT` → MA ou `ma:*` (`ereignisse.js:1927`) | `schulung:zuweisung_glocke_1121`, `verwaltung:schulung_datum_pflicht`, `verwaltung:av17_schulung_monat_zu` |
| 2 | MA | profil / `MeineUnterschriften.jsx` (`modules/ma`) | signer Unterweisung / PSA-Empfang | `state:psaq` ; tables `psa_quittungen`, `ma_nachweise` | `ma.psa_unterschrift_streng` | — | `unterweisung:fristen_server` |
| 3 | verwaltung | `psakleidung` | `psaBestellungSpeichern` → `psaBestellungLiefern` / `psaLieferungStornieren` | tables `psa_artikel`, `psa_bestellungen` | — | `psa_lieferung_storniert` → `dispo:verwaltung` | `verwaltung:psa_zweite_lieferung` |
| 4 | Dispo | `lib/dokument/teilen.js` | partager un document à signer | `state:dokumente` | — | `dokument_unterschrieben` / `_zurueck` → `dispo:<drole>` (`teilen.js:239,274`) | — |
| 5 | verwaltung | `FunktionsListe.jsx` (`funktionenRepository.js`) | Funktionen (qualifications) | `state:verwaltung` ; table `ma_funktionen` | — | `funktionen_bestaetigt` → MA (`:162,225`) | `funktionsliste.*` |
| 6 | lecture | `PflichtenDeckung.jsx` (`modules/pflichten`) | couverture des obligations | lecture | — | — | `pflichten:umfang0_ohne_plakette` |

**Trous candidats** : une Schulung manquée/expirée → lien vers la Sperre de planification (C40) via `schulungAm` seulement ; PSA livrée sans signature : relance non trouvée.

## C42-DOKU — Dokumentation (Fälle), Datencenter, Baustellen-Postfach, Speicher
**Acteurs** : chefin/teamleiter/master (Fälle), lnb (speicher), tous (Datencenter selon droits).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | Dispo | `DokumentationBereich.jsx` (vue `dokumentation`) | documenter un Fall (numéroté) selon règles/seuils | `state:dokumentationen`, `state:dokumentation_regeln` ; tables `dokumentationen`, `dokumentation_nummernkreise`, `dokumentation_schwellen` | `trg_98_doku_linie_einmal` | `dokumentation` → `dispo:chefin/teamleiter/master` (`dokumentation/logic.js:326-328`, `repository.js:1442`) | — |
| 2 | Dispo | `DatencenterView.jsx`, `DatencenterZuordnen`, `DatencenterDossiers`, `DatencenterAuffaelligkeiten`, `DatencenterNachweisPaket` | classer, rattacher, reporter (`datencenter_zurueckstellungen`), paquet de preuves | `state:datencenter`, `state:dokumentregister(_zeiger)`, `state:dateien_status`, `state:dateien_archiv` | `datencenter_zurueckstellung_stempel` | `unterlage_angefordert` → MA | `datencenter:*`, `dateien` |
| 3 | Dispo | `BaustellenPostfach.jsx` (vue `postfach`), `DomaenenPostfach.jsx` | dossier complet d'un chantier ; boîtes par domaine | lecture + `state:baustellenfotos` | `trg_15f_app_state_foto_eigen` | `postfach_eingang` → `dispo:einsatzleiter` (`notifications/repository.js:2431`) | `postfach:domaenen`, `chantier:foto_eigen`, `chantier:spiegel_fest` |
| 4 | lnb | `SpeicherView.jsx` | archive / libération d'espace (`lnFreigabeDateien`) | `state:dateien_archiv` | — | — | `archive_auf_abruf` |

**Trous candidats** : Fall documenté sans état de clôture identifié.

---

# F. COORDINATION ET COMMUNICATION

## C43-AUFG — Aufgaben (Todos) entre profils
**Acteurs** : chefin, teamleiter (assignent à tous), chaque profil Dispo (exécute), MA (cartes `MaTodoKarten`).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | chefin / teamleiter | `TeamleiterBereich.jsx` (`todosall`), `AufgabePanel.jsx`, `AufgabeSchirm.jsx`, `TodoEcke.jsx` | `todoSpeichern` (zuweisen, frist) | `state:koordination` ; tables `todos` (`trg_20_todo_rolle`, `trg_60_zuweisung`, `trg_60_rueckmeldung`), `todo_unteraufgaben`, `todo_mitwirkende`, `todo_dateien` | `trg_18_gf03_koordination_zuweisen`, `trg_17_c15_e18_schreibluecken` | `aufgabe_zugewiesen` → `dispo:<besitzerRolle>` (`ereignisse.js:1152`) | `koordination:frist_pflicht_auftrag`, `todo:fremde_abteilung_sperre` |
| 2 | exécutant | `TeamAufgaben.jsx` | `todoStatus` offen → in_arbeit → blockiert / eingereicht ; `todoNachricht` | idem ; `todo_nachrichten`, `todo_status_verlauf` | — | `aufgabe_rueckmeldung` → donneur (`:1361`) | — |
| 3 | donneur | idem | prüfen : geprüft / unzureichend / prüfung aufgehoben ; `todoOrganisation` (déléguer) | idem | — | `aufgabe_geprueft`/`aufgabe_unzureichend`/`aufgabe_pruefung_aufgehoben` → exécutant (`:1392-1427`) ; organisation `:1442-1475` | — |
| 4 | système | `ErinnerungenSenden.jsx`, `KoordinationWaechter.jsx` | relance d'échéance, escalade | `state:aufgabenerinnerung` | client | `AUFGABE_ESKALATION_TYP` (`:1601`) ; `aufgabe_wiedergeoeffnet` (`koordination/logic.js:2034`) | `todo:frist_erinnerung` |
| 5 | donneur | idem | `todoLoeschen` | idem | `koordination:loeschen_nur_poseur` | `aufgabe_geloescht` → `zugewiesenVon` (`:1526`) | — |

**États** : `offen → in_arbeit → blockiert → eingereicht → geprueft | unzureichend → erledigt` (+ abgelaufen).
**Trous candidats** : relances via Wächter navigateur (`KoordinationWaechter`) ; double stockage KV `state:koordination` / table `todos`.

## C44-ZIEL — Ziele, Berichte d'Abteilung, GF-Cockpit, Entscheidungen
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | chefin / teamleiter | `TeamleiterBereich` (`ziele`), `MeineZiele.jsx` | `zielSpeichern` → `zielStatus` (erreicht/verfehlt/unzureichend) ; `zielRueckmelden` | `state:koordination` ; table `ziele` (`trg_20_ziel_rolle`) | — | `ziel_zugewiesen`, `ziel_bewertet`, `ziel_unzureichend`, `ziel_rueckmeldung` (`ereignisse.js:1244-1333`) | — |
| 2 | Abteilung | `BerichtEingang.jsx`, `BerichtLeser.jsx`, `BerichtChips.jsx` | `berichtSpeichern` (rapport d'Abteilung), annexe | `state:koordination` ; tables `berichte` (`trg_20_abteilung_rolle`), `bericht_anlagen`, `bericht_kennzahlen` | — | `bericht_gemeldet` → GF (`koordination/logic.js:1550`), `bericht_anlage_nachgereicht` (`:1588`) | `koordination:bericht_kennzahlen` |
| 3 | chefin | `GfCockpit.jsx` (vue `gfcockpit`), `GfReiter`, `GfKontrolle`, `GfAufgabenblick`, `KostenJeAbteilung` | lire, `berichtGelesen` | idem | — | `bericht_gelesen` → `dispo:<abteilung>` (`:1623`) | `gf:profil_v2`, `gf:cockpit_periode`, `gf:abteilung_steuerung_1119` |
| 4 | chefin / master | `EntscheidungsSicht.jsx`, `Entscheidungsfeld.jsx` (vue `entscheidungen`, `lib/entscheidungen.js`) | `entscheidungSchliessen` / `Vertagen` / `Ablehnen` / `AufschubZuruecknehmen` | `state:koordination`, `state:statistik_entscheidungen` | — | `entscheidung_geschlossen/vertagt/abgelehnt/geoeffnet` → `dispo:<an>` (`ereignisse.js:1972-2072`) | `entscheidungen:nur_recht`, `entscheidungen:quelle_label`, `smart.kette_kompass` |
| 5 | chefin | `GfLeitlinien.jsx` | lignes directrices | `state:gfleitlinien` | — | — | — |

**Trous candidats** : Bericht « gelesen » sans réponse/consigne de la GF (vit dans C45) ; décision « vertagt » sans échéance.

## C45-TB — Tagesbericht du bureau (Büro → GF)
**Acteurs** : chaque compte bureau (`buero`), leitung (chefin/master via `sonder.vollzugriff`), vertretung. Tout passe par RPC `tagesbericht_*` (tables RLS sans policy) ; module derrière `read_from["tagesbericht:modul"]="an"` (`20261124210000_tagesbericht_basis.sql`).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | leitung | `TagesberichtStand`, `TeamCockpit`, `PersonenKarten` | référentiel : fonctions, tâches datées, affectations (haupt/vertretung) (`tagesbericht_stamm_schreiben`) | `tagesbericht_funktionen`, `_themen`, `_zuordnungen` (`tagesbericht_zuordnung_ohne_gf`), `_personen`, `_einstellungen` | RPC + `tagesbericht_konto` | — | `tagesbericht:modul` |
| 2 | bureau | `MeinTagesbericht.jsx`, `HeuteKarte`, `SchreibFeld`, `KwSeite` | écrire le jour (`tagesbericht_tag_schreiben`) : erledigt / geplant / zielbezug ; version (40001 si dépassée) | `tagesbericht_tage`, `_eintraege` (`tagesbericht_hindernis_ohne_text`) | RPC | — | `tagesbericht:schnell`, `tagesbericht:diktat` |
| 3 | cron | — | `tagesbericht_auto_erinnerung_1128()` (matin/après-midi) | `notifications` (quelle_id `tagesbericht:auto-erinnerung`) | cron | rappel → le bureau | `tagesbericht:auto_erinnerung_1128`, `tagesbericht:erinnerung` |
| 4 | leitung | `TagesberichteTeam.jsx`, `PersonLeser.jsx`, `DialogFaden.jsx` | lire, Rückmeldung (`tagesbericht_rueckmeldung_schreiben/korrigieren/zuruecknehmen`), GF-Punkte (`tagesbericht_gf_punkt_setzen/erledigen`) | `tagesbericht_rueckmeldungen`, `_gf_punkte`, `_faden_gelesen` | RPC | ? (client) | `tagesbericht:dialog` |
| 5 | bureau ↔ bureau | `UebergabeNotiz.jsx`, `MeineVertretung.jsx` | Übergabe/Vertretung + Quittung ; Weitergabe (anbieten/entscheiden/zurückziehen) ; Rückgabe | `tagesbericht_uebergaben`, `_uebergabe_quittungen`, `_weitergaben`, `_rueckgaben` | RPC | `tagesbericht_uebergabe_glocken` (josan.intern) | `tagesbericht:uebergabe`, `tagesbericht:uebergabe_quittung`, `tagesbericht:vertretung`, `tagesbericht:rueckgabe` |
| 6 | leitung → bureau | `AuftraegeBlock.jsx` | Auftrag (`tagesbericht_auftrag_anlegen/uebernehmen/auskunft`) | `tagesbericht_auftraege`, `_auftrag_empfang` | RPC | ? | `tagesbericht:auftrag` |
| 7 | leitung | `MeinZielgespraech.jsx`, `ZielgespraechTermin.jsx` | Ziele + Zielgespräch (messpunkte, schritte) ; termin via `dispo_chat_termin_anlegen` | `tagesbericht_ziele`, `_zielgespraeche`, … | RPC | — | `tagesbericht:ziele`, `tagesbericht:zielgespraech(_termin)` |
| 8 | bureau | `MeineAblaufSchritte.jsx`, `NetzVorschlaege.jsx`, `LernVorschlaege.jsx`, `WochenVorrat.jsx`, `AnhaengeBlock.jsx` | Abläufe (dossiers), Fristen, Netz-Vorschläge (Edge `netz-vorschlaege`), Lernen, Vorrat, Anhänge (Edge `tagesbericht-anhang-loeschen`) | `tagesbericht_ablaeufe`, `_fristen`, `_netz_vorschlaege`, `_lernentscheide`, `_anhaenge` | RPC | — | `tagesbericht:ablauf`, `:fristen`, `:netz`, `:lernen`, `:vorrat`, `:anhang` |
| 9 | bureau | `DatenschutzHinweis.jsx`, `MeineDatenStufen.jsx` | DSGVO (Schwärzen, Auskunft) | `tagesbericht_loeschprotokoll` | RPC | — | `tagesbericht:datenschutz` |

**Trous candidats** : la migration d'erinnerung dit « l'envoi est celui du client » (`20261124230000_tagesbericht_erinnerung.sql:55`) — les cloches des Rückmeldungen/Aufträge sont-elles émises ? ; ~30 interrupteurs `tagesbericht:*` : circuit réel indéterminable sans la carte.

## C46-ANF — Team-Anforderungen (« Für dich »)
**Acteurs** : Dispo (stellt), MA (antwortet), cron (relance).

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | Dispo | `DispoAnforderungen.jsx` | `team_anforderung_stellen` (types `ANFORDERUNG_TYPEN` : tankbeleg, ln, dokument, erinnerung, checkliste…) + Frist | tables `team_anforderung`, `team_anforderung_empfaenger`, `team_anforderung_verlauf` | RPC | cloche serveur typ `team_anforderung` | `anforderungen.austritt_filter` |
| 2 | MA | `MaFuerDich.jsx`, `TeamFuerDich.jsx` | `team_anforderung_antworten` (Beleg obligatoire pour tankbeleg/ln, D2 `ENTSCHEIDUNGEN-1111.md`) | idem | RPC | — | `anforderungen.antwort_vor_ort` |
| 3 | cron | — | `team_anforderung_auto_erinnern()` (*/15) | idem | cron | relance | — |
| 4 | Dispo | idem | `team_anforderung_erinnern` / `_zurueckziehen` | idem | RPC | — | — |

**États** : `offen → erledigt | ueberfaellig | zurueckgezogen`.
**Trous candidats** : « la Anforderung Tankbeleg/LN se ferme seulement par la réponse avec Beleg » mais le dépôt dans C32/C10 ne la ferme pas tout seul (correction proposée hors périmètre, `ENTSCHEIDUNGEN-1111.md` point 3) ; cartes `erinnerung`/`dokument_anfordern` jetées par `chat/maKanaele/todoKarten.js:56` (point 1 du même fichier).

## C47-CHAT — Chat : Dispo ↔ MA, Dispo-Team, Gruppen, Alle-Kanal, Sakra-Kanal
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | Dispo ↔ MA | `MsgsView.jsx` (vue `msgs`), `DispoChatFaeden.jsx`, `MaChat` (`App.jsx:21385`), `maTeamB1/*` | messages par Schicht / privés | `state:msgs`, `state:chatindex` (`trg_97_chatindex_folgen`) ; tables `nachrichten` (`trg_04_nachricht_basis`, `trg_05_nachricht_aenderung_schutz`), `konversationen`, `konversation_teilnehmer`, `nachricht_lesungen` | `trg_15c_chat_nach_abschluss`, `schichten.trg_74_chat_archiv`, `zuweisungen.trg_74_chat_team` | `useMaChatGlocke` ; `refusGlockeMsgsAn` | `chat`, `chat:nach_abschluss`, `chat:archiv_verrou`, `chat:bilanz`, `nachrichten_nur_eigene`, `team:machat_glocke_gelesen_1121` |
| 2 | Dispo ↔ Dispo | `TeamChat.jsx`, `DispoGruppe.jsx`, `KommTeam.jsx` (`modules/dispoteam`) | DM et groupes Dispo, termine, sondages, audio | `state:dispomsgs` (`trg_00_dispomsgs_garde`) ; tables `dispo_gruppe_*`, `dispo_chat_*`, `dispo_dm_stumm` | `notifications.trg_05_dispo_dm_stumm` | `DM_GLOCKE_TYP` / `dispo_nachricht` → `konto:<id>` (`dispoteam/logic.js:695`, `modern.js:235`) | `kvs:dispomsgs`, `lesen:team_buendel` |
| 3 | MA ↔ MA | `TeamGruppen.jsx`, `MaTeamKanaele.jsx`, `AlleMitarbeiterKanal.jsx` | groupes d'équipe, canal de tous | tables `team_gruppen*` (`trg_15_a21_teamchat_garde`, `trg_hotfix_team_glocke`), `team_alle_nachrichten` (`trg_hotfix_team_alle_glocke`) | RPC `team_gruppe_*`, `team_alle_*` | cloches serveur (triggers hotfix) | `chat:teamchat_id_drossel`, `chat:alle_entfernen_leitung`, `komm:alle_sehen` |
| 4 | lnb ↔ Sakras | `SakraKanal.jsx` (C11) | | `state:sakrakanal` | | | |
| 5 | MA | `MaEinreichen.jsx`, `MaGesendet.jsx` | soumettre (11 arts, `EINREICHEN_ZIEL`) dans le fil de l'Abteilung | `state:msgs`, `state:antraege` | — | → Abteilung | `komm:antraege_ansicht` |

**Trous candidats** : trois piles de messagerie (KV `msgs`, tables `nachrichten`, tables `team_*`) ; archive après clôture du chantier (`chat:nach_abschluss`) : qui rouvre ?

## C48-AUSH — Mitteilungen et Anschläge (Schwarzes Brett)
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | Dispo | `MitteilungenZentrale.jsx` | diffuser une Mitteilung (`mitteilungNotif`) | table `mitteilungen` (`trg_00_schutz`), `interne_post`, `interne_post_empfaenger` | — | `mitteilung` → `ma:<id>` (`ereignisse.js:1838`) | — |
| 2 | Dispo | `SchwarzesBrett.jsx`, `MappeAushaenge.jsx` | publier un Aushang | `state:anschlaege`, `state:brett` ; table `anschlaege` | `trg_98_realtime_kanal_melden` | `anschlag` → `ma:*` | `anschlaege:nur_besetzte_rollen` |
| 3 | MA | `MaAnschlaege.jsx`, `VBrettB.jsx` | lire / quittieren | `state:anschlag_lesungen`, `state:brettack` ; table `anschlag_lesungen` (`trg_00_unveraenderlich`) | — | — | — |
| 4 | Dispo | `AushangWarnung.jsx` | voir les non-lus | lecture | — | — | — |

**Trous candidats** : Aushang non quittancé : relance non trouvée.

## C49-GLOCKE — Cloche, Push, Wächter (circuit transversal de transport)
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | émetteur | tous | `notificationsRepository.sende` / RPC `glocke_senden` | `state:notifv2` (`trg_13_notifv2_ohne_stueck`) / table `notifications` | `trg_00_schutz`, `trg_01_fremder_absender_fest`, `trg_10_waechter_recht`, `trg_10_sichtbar_ab` | — | `notifications`, `notifications:kv`, `schreib_zeile.notifv2`, `glocke:*`, `waechter:glocke_nur_mit_recht` |
| 2 | destinataire | `NotificationBell.jsx`, `NotificationCenter.jsx`, `glockeLinien.jsx` | lire, quittieren (`glocke_lesestand`, `notification_quittungen`, `notification_gelesen`) | tables | `trg_80_lesestand_folgt` | — | `glocke:panel_v2`, `glocke:erledigt_raeumt_1123` |
| 3 | appareil | `PushOptIn.jsx`, `PushEinladung.jsx`, `PushErreichbarkeit.jsx` | abonnement (`push_geraet_eintragen`), Nicht stören (`nicht_stoeren_setzen`) | `push_subscriptions`, `ma_nicht_stoeren` | — | Edge `push-dispatch`, cron `push-uhr` | `push:abo_erinnerung` |
| 4 | Wächter | composants `*Waechter` | rappels calculés au navigateur | — | `waechter_uhr` (cron, inactif) | voir circuits | — |

**Trous candidats** : voir section H (transversaux).

---

# G. RÉFÉRENTIELS, DROITS, TRAÇABILITÉ, PILOTAGE

## C50-ONB — Onboarding d'un Mitarbeiter (fiche → compte → profil → droits → qualifs → conditions) et Austritt
**Acteurs** : verwaltung (fiche), master/chefin (comptes), lohn (conditions), MA.

| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | verwaltung | `Stammdaten` (`App.jsx`), `StammdatenSchirm.jsx`, `StammMaZeile.jsx`, `FicheLueckenHinweis.jsx` | créer la fiche MA (`stammdaten_fiche_schreiben`) | `stammdaten` (KV), table `mitarbeiter` (`trg_05_fiche_version`, `trg_96_profil_link`) | RPC | — | `stammdaten.schreiben_ohne_plan`, `stammdaten_ma_fremd_ohne`, `stamm:faul` |
| 2 | master / chefin | `StammdatenSchirm.jsx:528` (gestion des comptes) | Edge `admin-accounts` : `invite`, `reinvite`, `list`, `delete`, `kontoUmhaengen` (`KontoUmhaengen.jsx`) | `auth.users`, `profiles` | `profiles.trg_06_mitarbeiter_link`, `trg_07_c12_ein_konto_je_akte`, `trg_08_g38_eine_fiche_ein_konto`, `profiles_rolle_folgt_drole`, `trg_05_rolle_v2` | e-mail d'invitation | `konto.eine_fiche_ein_konto`, `auth:passwort_zehn` |
| 3 | MA | `FirstLogin` (`App.jsx:21869`), `WelcomeSplash`, `TutorialEinladung` | premier accès, mot de passe, données | `profiles` | — | — | `inaktiv_ohne_identitaet` |
| 4 | verwaltung / fuhrpark / lohn | `ZertPflege` (`App.jsx:17637`), `FunktionsListe`, `BefaehigungFelder`, `LohnSaetze`, `DatevPnrFeld`, `VertragsWochenstunden` | Scheine, Funktionen, Führerschein, taux, n° DATEV, heures contractuelles | `state:qualis`, `state:verwaltung`, `state:lohnsaetze` | voir C31/C37/C40 | `funktionen_bestaetigt` → MA | `stamm:rechte_zu` |
| 5 | verwaltung | `Stammdaten` | renommer (`mitarbeiter_umbenennen`, `umbenennenPlanNachziehen`) | `mitarbeiter`, plan | RPC | `umbenennen_plan_offen` → `dispo` (`lib/bugs947/umbenennenPlanNachziehen.js:50`) | `stammdaten:umbenennen_plan_nachziehen`, `ma:homonym_*` |
| 6 | verwaltung | `Stammdaten` | Austritt (date de sortie) | `mitarbeiter` | `trg_62_profil_folgt_austritt` ; cron `s2-profil-austritt` | `material_offen_nach_austritt` (C14), `unterkunft_austritt_monat_zu` (C17), Fuhrpark/FG `mitarbeiterEntfernt` | `mitarbeiter.delete_zu`, `anforderungen.austritt_filter` |
| 7 | master | Edge `admin-accounts delete` | supprimer le compte | `profiles` | `trg_97_konto_geloescht` | — | — |

**Trous candidats** : Austritt → la paie (solde AZK `azkSchlussauszahlung`, Urlaub restant) sans déclenchement trouvé ; checklist d'onboarding (documents obligatoires à demander) non reliée à C40.

## C51-RECHT — Droits : matrice par rôle, droits par compte, modules par profil
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | master / chefin / teamleiter | `RechteMatrix.jsx`, `ModuleJeProfil.jsx` (`modules/rechte`), Stammdaten « Schreibrechte » | `rechte_setzen` | tables `role_permissions` (`trg_rechte_katalog_nachziehen`, `trg_50_menue_weg`), `rechte_katalog`, `ansicht_rechte`, `plan_spalten_rechte` | RPC ; `hat_recht_fuer` partout | `recht_geaendert` → `dispo:<rolle>` (`StammdatenSchirm.jsx:247,278`) | `rechte:matrix_sicher_1122`, `stamm:rechte_zu`, `rechte:menue_erst_nach_tabelle` |
| 2 | master | `RechteJeKonto.jsx` | `rechte_je_konto_geben` / `_beenden` | table `rechte_je_konto` | RPC | `recht_geaendert` → `konto:<id>` (`rechtEntzogenNotif`, `ereignisse.js:1665`) | `rechte.je_konto` |
| 3 | utilisateur | `GeraeteBerechtigungen.jsx` | autorisations appareil | local | — | — | `geraet:berechtigungen` |

**Trous candidats** : double source (matrice client `DISPO_ALLOW` dans `roles.js` vs `role_permissions` serveur) ; la cloche de changement de droits au rôle n'atteint pas forcément la personne.

## C52-KORB — Papierkorb et restauration
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | tout profil | suppression dans chaque module | suppression logique | table `papierkorb` | `trg_93_app_state_listen_papierkorb`, `trg_93_dokumente_papierkorb`, `schichten/plan_bloecke.trg_93_*_papierkorb`, `event_log.trg_93_event_log_papierkorb_grund` | — | — |
| 2 | master / propriétaire du domaine | `PapierkorbAnsicht.jsx` | `papierkorb_wiederherstellen`, `papierkorb_endgueltig_archivieren`, `papierkorb_leeren` | idem ; `papierkorb_verfallen` | RPC | domaines : `*_wiederhergestellt` → `dispo:verwaltung` (verwaltung) ; `tankbeleg_wiederhergestellt` → `dispo:kraftstoff` | — |
| 3 | cron | — | `papierkorb_frist_leeren()` (02:41) | idem | cron | — | — |

**Trous candidats** : restauration d'un objet dont le parent a changé (Schicht restaurée dans un mois clos ?).

## C53-VERL — Verlauf, Richtigstellung, archive
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | tous | — | `logEreignis` / RPC `verlauf_anhaengen` | `state:eventlog*` / `event_log` | `trg_00_geheim_maskieren`, `trg_98_audit_kette` (chaîne immuable), `trg_u1_eventlog_kv_satz` | — | `verlauf`, `verlauf:kv`, `verlauf.ein_lesen`, `verlauf:archiv_tabelle` |
| 2 | chefin / master / teamleiter | `VerlaufView.jsx` (vue `verlauf`) | lire, filtrer (`verlauf_gezielt`, `verlauf_zu_refs`) | idem | `verlauf_domaene_recht` | — | `verlauf:lohnsatz_maske`, `verlauf:lohn_verdeckt` |
| 3 | autorisé | idem | `verlauf_richtigstellungen` (Richtigstellung) | idem | `trg_05_richtigstellung_recht` | `verlauf_richtiggestellt` → `dispo:<box>` (`verlauf/repository.js:224`) | `verlauf_richtigstellung_recht` |
| 4 | cron | — | `verlauf-archiv-tage`, `g6-event-log-pflege` | `eventlog_archiv_*` | cron | — | `archive_auf_abruf` |

## C54-STAT — Statistik : Kostenzuordnung, Befunde, Entscheidungen, Wirtschaft, Kennzahlen
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | système | triggers | coûts remontent avec Vorschlag (`kosten_position_vorschlag`) | tables `kosten_positionen`, `agg_kosten_baustelle`, `agg_kraftstoff`, `agg_ma_stunden` | `trg_40_vorschlag`, `trg_45_verbuchung` | — | `statistik` |
| 2 | statistiker | `StatistikBereich.jsx` (`statzuord`, `statkosten`), `KostenInventar.jsx` | `kosten_zuordnung_bestaetigen` / `_ablehnen` / `_manuell` | `state:statistik` ; `kosten_zuordnungen` | RPC | `statistik_zuordnungen_entschieden/zurueck`, `statistik_zeitraum_*`, `statistik_kosten_zurueck` → `dispo:statistiker` (`statistik/repository.js:361-770`) | `statistik.korrektur_nur_geaendert` |
| 3 | statistiker | `WirtschaftCockpit.jsx`, `Wirtschaft.jsx`, `KundenAuswertung.jsx`, `rentab`, `defizit` | rentabilité, analyse de déficit | `state:statistik_wirtschaftregeln`, `state:finanzen` | — | `statistik_*` (`WirtschaftCockpit.jsx:246`) | `statistik:perioden_berlin_1122`, `statistik:regeln_lesen` |
| 4 | statistiker → propriétaire | `BefundRueckwege.jsx` (`statistik/befunde.js`) | Befund vers un profil responsable, retour | `state:statistik_befunde` | — | `statistik_befund` → `dispo:<besitzerRolle>` (`befunde.js:156-324`) | `statistik.befund_nach_abschluss`, `koordination:befund_wiederkehr` |
| 5 | GF | `statistik/entscheidungen.js` | décision statistique (frist) | `state:statistik_entscheidungen` ; `statistik_entscheidung_verlauf` | — | `statistik_entscheidung`, `statistik_regeln` (`:111,425`) | `statistik.entscheidung_frist_pflicht` |

**Trous candidats** : Befund retourné → pas d'état de clôture côté propriétaire identifié.

## C55-SMART — Smart / Josan : dossiers, relais (Staffelstab), Daueraufträge, Wörterbuch, Erfahrung, Assistent
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | Dispo | `JosanTiroir.jsx`, `JosanBand.jsx`, `Lage*.jsx` (vue `lage`) | lire la situation (radar, ketten, ziele) | lecture | — | — | `smart.radar_lage`, `smart.staffelstab_lage`, `smart.band_sieben` |
| 2 | Dispo | `DossierSchirm.jsx`, `DossierListe.jsx` | dossier Smart → décision | `state:dossiers` | `schreib_zeile.dossiers` | `DOSSIER_MELDUNG_TYP`, `dossier_entschieden` → `dispo:<rolle>` (`smart/dossierRepository.js:95,246,268`) | `smart:dossier_link_sicht` |
| 3 | Dispo → Dispo | `lib/assistent/staffelstab.js` | relais (`smart_relais_stellen` / `_beantworten`) | `smart_relais` | RPC | `RELAIS_TYP` → `dispo:<rolle>` / `konto:<id>` (`staffelstab.js:158,198`) | — |
| 4 | Dispo | `AuftraegeListe.jsx`, `AuftragKarte.jsx` | Dauerauftrag (`smart_dauerauftrag_setzen`) ; cron `smart_dauerauftraege_vorbereiten` (*/15) → `smart_vorbereitungen` → `smart_vorbereitung_antworten` | tables `smart_dauerauftraege`, `smart_vorbereitungen` | RPC + cron | — | `smart.dauerauftrag_server`, `smart.auftragsbuch_server` |
| 5 | Dispo | `WoerterbuchSchirm.jsx` | proposer / décider un terme | `state:woerterbuch` | — | `woerterbuch_entschieden` → `dispo` (`woerterbuchRepository.js:108,130`) | — |
| 6 | Dispo | `ErfahrungAbschnitt.jsx` (`lib/erfahrung/repository.js`) | `lehreSchreiben` / `Schliessen` / `Wiederoeffnen` | `state:lehren` | — | `dispo:<rolle>` (`:93`) | `smart.erfahrung_verbunden` |
| 7 | Dispo | `AssistentFrage.jsx` (vue `assistent`), Edge `assistent-ki` | question à l'assistant, mémoire (`josan_gedaechtnis_*`), retour (`josan_rueckmeldung_*`) | `josan_gedaechtnis`, `josan_rueckmeldung` | RPC | — | `smart.ki_knopf`, `smart.kein_modell`, `josan.*` |

## C56-ADMIN — Sicherung, Werksreset, Diagnose
| # | Acteur | Écran | Geste | Stockage | Porte | Cloche | read_from |
|---|---|---|---|---|---|---|---|
| 1 | cron / master | `DiagnoseView.jsx` (vue `diagnose`), `lib/backup.js` | sauvegarde (`sicherung_ablegen`, cron `sicherung-taeglich`), restauration (`wiederherstellung_pruefen/tabellen`) | `sicherungen`, `sicherung_tabellen*` | RPC | `backup_erstellt`, `protokolle_geloescht`, `dashboards_zurueckgesetzt` → `dispo:chefin` (`backup.js:645,1210,1440`) | `werksreset.nur_sonderrecht` |
| 2 | master | `DivergenzAufheben.jsx`, `GateSweepTafel.jsx`, `SystemLupe.jsx` | divergences KV/tables (`divergenz_setzen`, `divergenz_quelle_aufheben`) | `divergenz_marken`, `kv_spiegel_fehler` (cron `kv-spiegel-fehler-alarm`) | RPC | — | `kv.spiegel_fehler_alarm` |

---

# H. TROUS TRANSVERSAUX CANDIDATS (à vérifier par l'audit)

1. **Rappels dépendants d'un navigateur ouvert** : Tankbeleg-Mahnung, Unterkunft-Bedarf/Leerstand, Material Rückgabe fällig, TÜV/Wartung, Führerschein, Aufgaben-Fristen, AU fehlt sont calculés par des Wächter client ; `waechter_uhr` serveur n'a repris aucune famille (`notifications/waechterUhr.js:21`).
2. **Comportement réel indéterminable sans la carte `read_from`** : ~800 clés d'interrupteur, la plupart « AUS par défaut » ; plusieurs portes serveur ne mordent que sous interrupteur (`db:pflichten`, `lohn.monat_geschlossen_serveur`, `ln:ma_eingang_glocke_1128`, `bestaetigung:erinnerung_ep_server`…). L'audit doit lire `app_config.read_from` en lecture seule ou demander la carte.
3. **Deux mondes de stockage** (KV `state:*` et tables) par domaine ; cloches et portes diffèrent selon `read_from.<domaine>` (ex. `trg_72_ln_anfordern`, `trg_70_benachrichtigung` n'existent qu'en monde tables).
4. **Identité par nom** dans les clés historiques (`wKey` de la Bestätigung, `TAG_Name`) avec bascule maId par interrupteurs (`ma:homonym_kein_namensrueckfall`, `ma:homonym_rest_maid_1121`) : risque d'homonymes sur toutes les chaînes MA.
5. **Circuits qui s'arrêtent sur la décision** : Nachmeldung/Reklamation (C09), Gespräch (C24), Arbeitsunfall (C26), Rechnung sans paiement (C12), Nachtrag payé hors facturation (C18), perte de matériel sans suite (C14), Kaution UK → Lohn par simple cloche (C17).
6. **Voies mortes ou doublons** : `team_tausch_*` (C22), registre de paiement du LV-Tracker parallèle à `state:rechnungzuordnung` (C12), trois messageries (C47), présence MA vs Sakra (C06).
7. **Étapes sans cloche vers l'étape suivante** : NK Maßnahme → responsable, Korrektur gemeldet → QM, Erklärung MA → QM (C38) ; upload de document MA → Verwaltung (C40) ; Rückfrage (Urlaub/Antrag) → réponse MA sans écran dédié (C20).
8. **Gardes uniquement côté client** : séparation Planer/Prüfer de la Projektierung (C19) ; cascade de suppression de Baustelle / storno (C04) sans transaction serveur (journal `kaskade_journal` AUS).


---

# I. TABLE RÉCAPITULATIVE

| Code | Circuit | Étapes | Acteurs | Modules / fichiers principaux | Trou candidat (une ligne) |
|---|---|---|---|---|---|
| C01-PLAN | Wochenplanung + Plan senden | 5 | einsatzleiter, MA | `App.jsx` PlanEdit, einsatzsteuerung/planSenden.js, planStille.js | en monde tables aucune cloche serveur ; KV/tables double vérité |
| C02-BEST | Bestätigung | 5 | MA, einsatzleiter | bestaetigung/* (befehle, repository) | relances serveur sous interrupteur ; clé par nom |
| C03-ERSATZ | Refus → Ersatzkette / Planungsfall | 3 | einsatzleiter, MA, teamleiter | ketten/*, lib/ketten | pas d'état « chaîne épuisée » ; Fall sans clôture |
| C04-AEND | Änderung / Storno / Ausfall / entfernt / Baustelle gelöscht | 5 | einsatzleiter, MA, aval | ereignisse.js, baustelleCascade.js | « Problem » sans résolution ; cascade client non transactionnelle |
| C05-WA | WhatsApp-Export + Rückmeldung | 3 | einsatzleiter | App.jsx WhatsAppExport, bestaetigung | identité du répondant faible |
| C06-PRAES | Check-in / Präsenz | 3 | MA, Sakra, einsatzleiter | maHeute, zeitbefund, durchfuehrung/kontrolle.js | deux canaux de présence non réconciliés |
| C07-DURCH | Durchführung | 3 | einsatzleiter, lohn | durchfuehrung/* | krank → pas d'Antrag ; deux écrivains |
| C08-IST | Istzeit → Zeitbefund → Freigabe | 5 | Sakra, einsatzleiter, lohn, GF, MA | zeitbefund/*, Zeiterfassung.jsx | Rückfrage sans écran MA ; MA averti seulement s'il conteste |
| C09-ZMELD | Nachmeldung / Reklamation | 2 | MA, einsatzleiter, lohn | zeitMeldung/*, App.jsx Antraege | genehmigt sans effet sur Ist/paie |
| C10-LN | Leistungsnachweis | 10 | einsatzleiter, Sakra/MA, lnb, teamleiter | ln/* (dossier.js SCHRITT_STATUS, managementRepository) | cloche lnb sous interrupteur ; « erhalten » papier ; pas de suite facture auto |
| C11-LNKL | LN-Klärung, Sakra-Kanal, relances | 4 | lnb, einsatzleiter, Sakra | ln/klaerung.js, kanalRepository.js | Klärung sans échéance |
| C12-RECH | Rechnung / Register / Zuordnung / Erlös | 5 | lnb, lohn, verwaltung, GF | ln/rechnungRepository.js, lohn/RechnungsausgangImport, App.jsx FinanzenView | pas d'état « bezahlt » ; registre parallèle LV-Tracker |
| C13-BTB | Bautagebuch | 3 | Sakra, einsatzleiter, bureau | bautagebuch/* | refus sans cloche au Sakra ; diffusion client absente |
| C14-MAT | Material Ausgabe → Rückgabe → Verlust | 10 | einsatzleiter, material, MA | material/repository.js, maB3/Material* | perte sans suite ; rappels Wächter |
| C15-MIETE | Mietmaterial | 3 | material | material/miete*.js | rueckgabe_faellig/Kaution sans cloche |
| C16-FG | Fahrgemeinschaft | 6 | fahrgemeinschaft, MA, fuhrpark, kraftstoff | fahrgemeinschaft/* | « Änderung erforderlich » sans écran |
| C17-UK | Unterkunft | 10 | unterkunft, einsatzleiter, MA, lohn, GF | unterkunft/* | Kaution → Lohn = simple cloche ; besoin calculé au navigateur |
| C18-PROJ | Projekte / Nachtrag / QM-Freigabe | 7 | projektmanager, teamleiter, GF, qm, lnb | projekte/* | refus de Nachtrag au profil, pas à l'auteur |
| C19-PRJG | Projektierung (Sicherungsplan) | 6 | Planer, Planprüfer | projektierung/* | séparation Planer/Prüfer seulement client |
| C20-URL | Urlaub | 6 | MA, verwaltung, einsatzleiter, lohn | App.jsx Antraege, abwesenheit/*, verwaltung/repository.js | « Einsatz freigeben ? » sans geste tracé ; Rückfrage sans réponse |
| C21-KRANK | Krankmeldung / AU | 8 | MA, verwaltung, lohn, einsatzleiter | abwesenheit/*, MaAuNachreichen | krank non genehmigt n'exclut pas ? AU fehlt par Wächter |
| C22-TAUSCH | Schicht-Tausch | 5 | MA, collègue, einsatzleiter | antraege/repository.js, anforderungen/tauschAntragRoute.js | voie `team_tausch_*` morte |
| C23-VORSCH | Vorschuss | 3 | MA, chefin/lohn | antraege/*, lohn/logic.js:746 | `abgezogen` = clic manuel |
| C24-GESPR | Gespräch / Sonstiges | 2 | MA, verwaltung, GF | App.jsx Antraege | genehmigt sans rendez-vous ni tâche |
| C25-VERF | Disponibilité déclarée | 3 | MA, einsatzleiter, assistant | state:verf, presence | réponse à `verfuegbarkeit_anfrage` sans canal |
| C26-UNFALL | Arbeitsunfall / Verbandbuch | 4 | MA, verwaltung, einsatzleiter, lohn | arbeitsunfall/*, mig. 20261113432240 | aucun statut ; pas de BG-Unfallanzeige ni NK |
| C27-LOHNM | Lohn-Monat | 11 | lohn, GF, einsatzleiter, MA | App.jsx LohnMonatView, lohn/*, abschluss/* | ordre Abschluss/Freigabe/Export non imposé ; bulletin déposé à part |
| C28-LKLAER | Lohn-Klärung | 3 | lohn, einsatzleiter | lohn/klaerung.js | échéance sans relance |
| C29-BUERO | Büro-Stunden | 3 | lohn, salarié bureau | lohn/buero.js | double clôture pour profil mixte |
| C30-AZK | AZK / Urlaubskürzung / Sonderfall | 3 | lohn, MA | lohn/azk*.js, urlaubKuerzung*.js | — (à auditer avec C27) |
| C31-LSATZ | Lohnsätze / Konditionen / Einstellungen | 2 | lohn | App.jsx LohnSaetze, lohn/einstellungen | cloche au profil, pas au MA concerné |
| C32-KRAFT | Kraftstoff Anfrage → Beleg → Rückzahlung | 11 | MA, kraftstoff, lnb | kraftstoff/*, maB3/Tank* | Mahnung Beleg au navigateur ; `ausgezahlt` posé par ? |
| C33-KABZ | Kraftstoff-Lohnabzug / Aufrechnung | 3 | kraftstoff, lohn, MA | kraftstoff/repository.js | Abzug non traité avant clôture |
| C34-FZZU | Fahrzeug Zuordnung / Anfrage / Protokoll | 4 | fuhrpark, MA, teamleiter | fuhrpark/repository.js, FahrzeugProtokollSheet | Zuordnung sans Übergabe possible ; signature sans porte |
| C35-FZSCH | Panne / Schaden → Reparatur → Bußgeld | 5 | MA, fuhrpark, GF, lohn | fuhrpark/SchadenMelden, reparaturFreigabe, abzugTuer | Unfall avec blessé ≠ C26 |
| C36-FZFRI | TÜV / Wartung / Versicherung / Kosten | 2 | fuhrpark | FuhrparkWaechter, fuhrpark/logic.js | échéances seulement au navigateur |
| C37-FS | Führerschein-Kontrolle | 2 | fuhrpark, einsatzleiter | FuehrerscheinWaechter | pas de blocage serveur du Fahrer |
| C38-NK | Nichtkonformität / Audit-Mappe | 9 | qm, Dispo, MA | lib/audit/nichtkonformitaeten.js, audit/* | Maßnahme/Korrektur/Erklärung sans cloche |
| C39-NOTE | Stellungnahme / Notation | 4 | einsatzleiter, MA | notation/* | pas de relance si le MA ne répond pas |
| C40-DOK | Dokumente / Scheine / Ablauf / planbar | 8 | verwaltung, MA, einsatzleiter | verwaltung/repository.js, datencenter/* | upload MA sans cloche Verwaltung |
| C41-SCHUL | Schulungen / Unterweisung / PSA | 6 | verwaltung, MA | verwaltung, ma/MeineUnterschriften | PSA livrée non signée sans relance |
| C42-DOKU | Dokumentation / Datencenter / Postfach | 4 | GF, teamleiter, lnb, Dispo | dokumentation/*, datencenter/*, dateien/* | Fall sans clôture |
| C43-AUFG | Aufgaben | 5 | GF, teamleiter, profils | koordination, todo | relances au navigateur |
| C44-ZIEL | Ziele / Berichte / GF-Cockpit / Entscheidungen | 5 | GF, teamleiter, Abteilungen | koordination/*, lib/entscheidungen.js | vertagt sans échéance |
| C45-TB | Tagesbericht du bureau | 9 | bureau, GF | tagesbericht/*, mig. tagesbericht_* | cloches de réponse côté client ? |
| C46-ANF | Team-Anforderungen « Für dich » | 4 | Dispo, MA | anforderungen/* | dépôt Beleg/LN ne ferme pas l'Anforderung |
| C47-CHAT | Chat Dispo/MA/Team/Sakra | 5 | tous | chat/*, dispoteam/*, maTeamB1/B2 | trois piles de messagerie |
| C48-AUSH | Mitteilungen / Anschläge | 4 | Dispo, MA | mitteilungen/*, anschlaege/* | non-lu sans relance |
| C49-GLOCKE | Cloche / Push / Wächter | 4 | tous | notifications/* | waechter_uhr inactif |
| C50-ONB | Onboarding / Austritt | 7 | verwaltung, master, lohn, MA | stammdaten/*, Edge admin-accounts | Austritt sans solde paie déclenché |
| C51-RECHT | Droits | 3 | master, GF, teamleiter | rechte/*, roles.js | matrice client vs serveur |
| C52-KORB | Papierkorb | 3 | tous, cron | papierkorb/* | restauration dans mois clos ? |
| C53-VERL | Verlauf / Richtigstellung | 4 | tous, GF | verlauf/*, lib/verlauf.js | — |
| C54-STAT | Statistik / Befunde / Entscheidungen | 5 | statistiker, GF | statistik/* | Befund sans clôture côté destinataire |
| C55-SMART | Smart / Josan / Relais / Daueraufträge | 7 | Dispo, cron | smart/*, assistent/*, lib/assistent | — |
| C56-ADMIN | Sicherung / Diagnose | 2 | master, cron | diagnose/*, lib/backup.js | — |

# J. LOTS D'AUDIT PROPOSÉS (8 lots, ~30–40 étapes chacun)

| Lot | Thème | Circuits | Étapes | Modules à ouvrir |
|---|---|---|---|---|
| L1 | Planifier et confirmer | C01, C02, C03, C04, C05, C25, C16 | 30 | einsatzsteuerung, bestaetigung, ketten, fahrgemeinschaft, notifications/ereignisse.js, App.jsx PlanEdit |
| L2 | Terrain, temps, matériel | C06, C07, C08, C09, C13, C39, C14, C15 | 37 | maHeute, durchfuehrung, zeitbefund, zeitMeldung, bautagebuch, notation, material, maB3 |
| L3 | LN, facturation, projets | C10, C11, C12, C18, C19 | 32 | ln, projekte, projektierung, dateien (postfach) |
| L4 | Paie et bureau | C27, C28, C29, C30, C31, C23, C33, C45 | 37 | lohn, abschluss, antraege (Vorschuss), kraftstoff (Abzug), tagesbericht |
| L5 | Demandes, absences, documents du personnel | C20, C21, C22, C24, C40, C41 | 36 | abwesenheit, antraege, anforderungen (Tausch), verwaltung, datencenter, pflichten, ma-profil |
| L6 | Flotte, carburant, logement, accidents | C32, C34, C35, C36, C37, C17, C26 | 38 | kraftstoff, fuhrpark, unterkunft, arbeitsunfall, maB3 |
| L7 | Qualité, coordination, communication | C38, C43, C44, C46, C47, C48 | 32 | audit, lib/audit, koordination, todo, anforderungen, chat, dispoteam, maTeamB1/B2, mitteilungen, anschlaege |
| L8 | Référentiels, droits, traçabilité, transversal | C42, C49, C50, C51, C52, C53, C54, C55, C56 | 39 | dokumentation, datencenter, notifications, stammdaten, rechte, papierkorb, verlauf, statistik, smart, assistent, diagnose |

Consigne commune à tous les lots : chaque trou candidat se vérifie (1) par le code de la porte serveur la plus récente (dernière migration qui redéfinit la fonction), (2) par l'état de l'interrupteur `read_from` concerné — à obtenir **en lecture seule** —, (3) par la présence d'un écran qui traite l'état d'arrivée.
