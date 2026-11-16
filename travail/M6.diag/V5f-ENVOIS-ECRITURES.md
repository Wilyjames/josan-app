# V5.f — chaque clé V5 qui change un ENVOI ou une ÉCRITURE, et ce qui part sous APRÈS
DIAG, 16.11. Code 8b2c35a640. Carte AVANT 6ec8b969c1db → APRÈS eed6182cfd61 (165 clés : 139 « an », 26 « ein »). Aucun nom.
Banc : m6/diag-v5f-1116, src/__tests__/v5f/ (serveur 7, client 6). Juges : travail/M6.diag/V5f-juge-serveur.sql.

## 0. À retenir
- **Valeurs** : aucune clé posée avec la mauvaise valeur (« an »/« ein »), ni côté serveur (J3, banc ①), ni côté client (banc ①).
- **2 clés ne s'allument JAMAIS, défaut de LECTEUR** : `App.jsx` lit `kastenKarte(CLÉ) === "an"`, or kastenKarte = readFromKarte, qui ignore son argument et rend la carte entière → toujours faux.
  - `ma:heute_karte` (App.jsx:19591) : la carte « Heute » n'est jamais écrite dans le stockage de l'appareil.
  - `ma:startpunkt_meldung` (App.jsx:21750) : en plus, ce code est dans MaProfil, écran MORT (MQ_PROFIL) ; ProfilMaquette ne l'appelle pas. **Sous APRÈS : aucune cloche** (P60 a non porté au gel).
  - Correctif proposé (lot 44, DIAG ou M3) : `kastenKarte()[CLÉ] === "an"` ou `schalterAn(CLÉ)` ; banc rouge d'abord.
- **1 clé sans effet** : `stammdaten:start_suche` (stammdatenStartSucheAn n'a aucun appelant).
- **LA POSE ÉCRIT** (triggers d'app_config, `notation:*`) : spec eigen de `state:notation` (la part « dispo » cache 10 chemins de plus : ids/noms MA des bewertungEreignisse…) et 10 lignes dans `e7_432970_zusatz`. Le retour (V4) rend la spec ; les 10 lignes restent (historique).
- **Droits** : seul changement des verdicts (17 profils) : les 15 Dispo ne lisent plus la ligne ENTIÈRE de `state:fileindex` (écriture gardée) ; ils lisent leur part par `app_state_eigen_lesen` (prouvé, R9).

## 1. Serveur (30 clés nommées ; 27 lues par des fonctions vivantes)
| clé | valeur | ce qui change sous APRÈS |
|---|---|---|
| db:pflichten | ein | ÉCRITURE refusée : une RE (rechnung_nr) sans LN du jour (trigger db_pflichten_re_ln_garde). Les RPC pruefer_zugang_erteilen / _widerrufen / pruefer_lesen RÉPONDENT (AUS : 42501). |
| notation:dispo_zusammenfassung, notation:dispo_ohne_stellungnahme | an | **à la pose** : triggers → spec eigen state:notation + e7_432970_zusatz (voir 0). Ensuite : la Dispo lit/écrit state:notation sans ces chemins. |
| d8:ohne_zuweisungen | an | les corps qui lisaient zuweisungen lisent les lignes de plan (présence). |
| d8:zuweisungen_zu | an | ÉCRITURE client directe dans zuweisungen refusée (42501) ; service_role passe. |
| d8:buero_zeilen | an | garde buero_tag_nicht_doppelt compte aussi la ligne de plan (gemeldet) → un Bürotag en double est REFUSÉ. |
| kraftstoff:anfrage_korrektur | ein (forme « schalter ») | une demande NEUVE de state:fuelreq pour une Schicht déjà demandée est jugée (correction de sa demande). |
| kraftstoff:rueckzahlung_nur_genehmigt | an | trigger : une Rückzahlung n'est écrite que sur une demande genehmigt (storniert → refus). |
| smart.ki_knopf | ein | RPC smart_ki_setzen répond (pose/retire smart.kein_modell dans read_from = ÉCRIT la carte). |
| planung:nur_schreiben_plan | an | plan_woche_schreiben : plan.write SANS schreiben.plan → refus. |
| waechter:glocken_recht | an | ENVOI : cloches uk_bedarf_fuehren / ks_beleg_mahnungen_fuehren : une adresse dispo:* ne va qu'aux comptes qui ont le droit. |
| waechter:glocke_nur_mit_recht | an | ENVOI : trigger notifications_waechter_schutz : cloche de gardien (uk-*, ks-beleg-mahnung…) refusée sans le droit. |
| material.ma_verlust_melden | ein (forme « schalter ») | ÉCRITURE : le MA peut écrire sa part « verlustMeldungenMa ». |
| ma:wa_ohne_verbergen | an | lecture : state:wa_ohne cachée à la session MA. |
| fuhrpark:team_sicht | ein | lecture : RPC team_fahrzeuge_lesen répond. |
| datei:eigene_mit_rolle | an | ÉCRITURE : file:* refusé à des claims sans rôle ; un id déjà à un autre est refusé (app_state_ma_datei). |
| backfill:nur_leere | an | ÉCRITURE : backfill_woche_ersetzen ne remplit que les lignes vides. |
| app_state.fileindex_dispo_eng | ein | lecture : voir 0 (part Dispo). |
| app_state.datei_waise_eng | ein | lecture : un file:* orphelin marqué se lit par son juge. |
| statistik:lohnkosten_server | an | lecture : RPC lohnkosten_je_baustelle répond. |
| plan:sicht_pro_zelle | an | lecture : vue de plan par case. |
| ma:schichten_nur_versendet | an | lecture : semaine non envoyée → vide pour le MA. |
| ma:meine_dokumente | an | lecture : RPC meine_dokumente répond. |
| konto.eine_fiche_ein_konto | ein | ÉCRITURE : un 2e compte sur la même fiche est refusé (admin-accounts / g38). |
| fuhrpark:schaden_jedes_fahrzeug | an | ÉCRITURE : RPC fuhrpark_schaden_melden répond (AUS : 42501). |
| verlauf:archiv_tabelle | an | ÉCRITURE : RPC eventlog_kv_tage_auslagern répond (déplace des jours de KV vers l'archive). |
| chat:alle_entfernen_leitung | an | ÉCRITURE : team_alle_entfernen (retrait de tous les membres) permis à la direction. |
| notify:id_stabil (edge notify) | ein | ENVOI : un avis SANS id reçoit une clé déterministe (plus de doublon au renvoi). |
| verlauf.ein_lesen, unterkunft:meldung_status | an | nommées en commentaire SQL seulement (lues par le client). |

## 2. Client — ENVOIS (cloches)
| clé | ce qui part sous APRÈS |
|---|---|
| qm:nk_eigene_glocke | une cloche à part `nichtkonformitaet_qm_neu` à dispo:qm par NK neuve ; QM sort du lot commun. |
| verwaltung:ablauf_j7_hoch | cloches d'échéance de document à ≤ 7 jours en priorité « hoch » (au lieu de « wichtig »). |
| verwaltung:pflicht_freigabe_glocke | `dokument_freigegeben` à dispo:einsatzleiter et dispo:lohn à la 1re validation d'un document obligatoire. |
| kraftstoff:pruefung_glocke_immer | « Tankbeleg geprüft » au MA même sans correction. |
| notation:bitte_zur_karte | la cloche « Stellungnahme erbeten » au MA mène à {tab:"antr"} (AUS : modal gespraech). |
| glocke:erinnerung_homonym_refus | un rappel de l'assistant sur un nom ambigu n'a AUCUN destinataire (AUS : la 1re personne de ce nom). |
| todo:frist_erinnerung | rappel quotidien d'échéance au titulaire + écrit state:aufgabenerinnerung et une trace aufgabe_erinnert. |
| unterkunft:austritt_monat_zu | à la sortie d'un MA : lits d'un mois clos gardés, autres libérés et écrits, cloche à dispo:unterkunft (AUS : toute la sortie refusée). |
| unterkunft:kaution_schluessel | panneau caution/clés : écrit state:unterkunft_vertraege (+ Verlauf) ; proposition de retenue → cloche `unterkunft_kaution` à dispo:lohn. |
| kraftstoff:rueckzahlung_ausnahme | exception de remboursement : status « ausnahme » dans state:fuelreq, cloches à dispo:chefin, dispo:teamleiter, dispo:qm et au MA, trace. |
| ln:rechnung_rueckweg | « annuler » appelle zuruecksetzen : rend l'ancienne attribution de facture, trace, AUCUNE cloche (AUS : re-confirme et sonne). |
| nk:keine_doppel_massnahme | une mesure / demande d'explication identique ouverte n'est pas écrite deux fois ; la cloche MA reprend l'id existant. |
| antraege:gespraech_teamleiter | le Teamleiter sort des décideurs par défaut de gespraech/sonstige ; ses genehmigt/abgelehnt/Rücknahme sur state:sonstige_antraege sont REFUSÉS. Cloche : **antraege:gespraech_glocke est déjà « an » (V3)**, qui remet le Teamleiter → à jouer ensemble (R9) au staging. |
| fahrgemeinschaft:handfahrten_ma | ajout/retrait à la main d'un passager → cloche au MA (dépôt, vivant). La carte côté MA est dans l'écran MORT (Z4, FZ-09) : rien ne s'affiche. |
| fuhrpark:fz02_fristen_glocken | cloches d'échéance de permis (60/30/7 j) à dispo:fuhrpark et au MA ; bouton « Zuordnen & beantworten » (écrit l'attribution, cloche fz_anfrage) ; TÜV invalide et coût 0 € refusés. |
| fuhrpark:gf11_reparatur_freigabe | statuts validé/refusé et champ freigabe sur la réparation, trace Verlauf, cloche de décision à dispo:fuhrpark ; « Erledigt » refusé avant validation. |
| ketten.ja_an_ersatz | validations d'étapes remises à zéro dans state:ketten (tracé) ; cloche kette_freigabe_noetig aux rôles qui ont l'écriture. |
| koordination:befund_wiederkehr | écrit faktenVerlauf dans state:koordination ; un fait vu 3 jours crée une tâche Teamleiter (cloche d'attribution). |
| ma:startpunkt_meldung | **RIEN** (voir 0). |

## 3. Client — ÉCRITURES (sans cloche)
- `anforderungen.antwort_vor_ort` (an) — ON offers an in-place "Gelesen & verstanden"/"Gesehen" button (aushang_lesebestaetigung, wochenplan_senden) that answers the Anforderung via RPC team_anforderung_antworten (ja=true); OFF only a link, no answer written from there ( [src/modules/anforderungen/fuerDichAnsicht.js:66]
- `anmeldung:speicher_voll_raeumen` (an) — ON: on storage-quota error while saving the auth session, offline mirror entries (spiegel + spiegelstand:*) are removed from localStorage until the session fits; OFF error is rethrown. Also ON value is remembered in localStorage v [src/lib/sitzungsmagazin.js:162]
- `antraege:vorschuss_storno_gleicher_monat` (an) — On Vorschuss deduction storno, abzugFaellig written to state:sonstige_antraege = "<monat>-15" (same month) under ON vs next month (naechsteFaelligkeit) under OFF. [src/modules/antraege/schalter.js:4]
- `arbeitsunfall:unfall_ohne_fileindex` (an) — ON: files with id prefix "unfall-" are NOT written into state:fileindex by dateiIndexieren (returns false); OFF they are indexed. [src/lib/files.js:112]
- `datencenter:fakt_ohne_ids` (an) — On "Zurueckstellen", the fakt written (upsert table datencenter_zurueckstellungen, or local fallback) is the hash "h1:..." under ON vs raw JSON with ids under OFF. [src/modules/datencenter/zurueckstellung.js:49]
- `datencenter:plan_erledigt_bleibt` (an) — ON: each executed plan step is stored in localStorage josan.datencenter.plan_erledigt.<profil> and restored on reopen; OFF nothing stored. [src/modules/datencenter/planErledigt.js:31]
- `dokument:freigabe_je_fassung` (an) — ON: a new document version is saved without carrying over the previous Freigabe (freigabeMitnehmen=false); OFF the Freigabe moves from vN to vN+1. [src/lib/dokument/lnL2Schalter.js:25]
- `dokument:unterschrift_nach_freigabe` (an) — ON: employee (line/function zone) signature on an LN template is refused (freigabe_vor_unterschrift) until a Freigabe exists, so no signature written. [src/lib/dokument/lnL2Schalter.js:26]
- `dokumente:korrektur_feld_recht` (an) — ON: a "feld" correction request (korrekturAnfordern) is refused for a matrix profile without right "dateien" that never received the document; OFF it is written. [src/lib/dokument/korrekturFeldRecht.js:44]
- `durchfuehrung.abschluss_pruefung` (an) — ON: "Kontrolle abschliessen" goes through the same checks as bestaetigen (can refuse the abgeschlossen write on the Kontrolle); OFF closes unchecked. [src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:723]
- `durchfuehrung.befehl_ueberschreibungen` (an) — ON: right check of command durchfuehrungAbschliessen uses Stammdaten Schreibrechte overrides (can allow/refuse the Durchfuehrung write); OFF overrides ignored. [src/lib/befehle.metier.js:375]
- `durchfuehrung.haken_mit_grund` (an) — ON: flipping a "nicht_durchgefuehrt" shift to "durchgefuehrt" requires a mandatory reason dialog before setze(); OFF set directly. [src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:669]
- `durchfuehrung.kontrolle_cadenas` (an) — ON: setzen refuses any change to a shift whose Kontrolle (state:elkontrolle) is abgeschlossen; OFF writes through. [src/modules/durchfuehrung/repository.js:643]
- `durchfuehrung.masse_gesehen` (an) — ON: mass "alle offenen bestaetigen" skips lines whose status changed since shown (returned in geaendert) instead of overwriting them. [src/modules/durchfuehrung/repository.js:665]
- `durchfuehrung.wiederoeffnen_mit_grund` (an) — ON: reopening a Kontrolle requires a reason (else throws) and the Verlauf trace also records the replaced attestation (details.ersetzt). [src/modules/durchfuehrung/kontrolle.js:242]
- `fahrgemeinschaft:plaetze_deckel` (an) — ON: saving/patching a Fahrgemeinschaft with more seats than the vehicle allows is refused (no write); OFF saved. [src/modules/fahrgemeinschaft/repository.js:599]
- `fahrgemeinschaft_register_recht` (an) — ON: bestaetigen/ablehnen/statusSetzen refused for a named role lacking write right "fahrgemeinschaft"; OFF written. [src/modules/fahrgemeinschaft/repository.js:108]
- `flotte:fuelwk_treffpunkt` (an) — ON: the weekly fuel record written to state:fuelwk (calcFuelWeek -> setFuelwk -> spiegelSchreiben) uses the day's Treffpunkt as target and default 8 l/100 when empty; OFF base address and raw consumption. [src/lib/fuelwkTreffpunkt.js:32]
- `fuhrpark.fiche_fassung` (ein) — ON: vehicle save without vorher is refused if fassung differs (optimistic lock) and fassung+1 is written on the vehicle in the fuhrpark store; OFF no fassung. [src/modules/fuhrpark/repository.js:2081]
- `fuhrpark:fz04_tuev_grenzen` (an) — ON: a new TUeV date in the past or >3 years ahead is refused (no vehicle speichern / TUeV ereignis written); OFF accepted. [src/modules/fuhrpark/tuevNeu.js:11]
- `glocke:stichtag_accuse_knopf` (an) — ON: kritisch notifications auto-acknowledged by the 01.11 counter offer again the "Zur Kenntnis genommen" button (user click writes the acknowledgement); OFF no button. [src/modules/notifications/stichtag.js:41]
- `koordination:bericht_kennzahlen` (an) — ON: a department report saved via berichtSpeichern also stores a 'kennzahlen' field (tile figures of the department) in the koordination store; OFF: no kennzahlen stored, band not shown [src/modules/koordination/kachelKennzahlen.js:25]
- `koordination:frist_pflicht_auftrag` (an) — ON: todo save gate (todoFehler) refuses a task delegated to another department without deadline ('Ein zugewiesener Auftrag braucht einen Termin'); OFF: saved without deadline; also a '*' on the deadline label [src/modules/koordination/logic.js:2360]
- `kraftstoff:lohnabzug_recht_streng` (ein) — ON: lohnabzugVorschlagen (salary deduction proposal written to state:fuelreq) throws unless the role has the Kraftstoff decision right (entscheidungsRechtFehler); OFF: today's check only [src/modules/kraftstoff/repository.js:3693]
- `ln:annehmen_nach_zuordnung` (an) — ON: ablage.akzeptieren refuses to accept an LN document without Baustelle and Leistungszeitraum (no state change written); OFF: accepted as today [src/lib/dokument/lnL2Schalter.js:24]
- `ln:folge_ln` (an) — ON: a signed LN is frozen and new days are written into a Folge-LN document (folgeLnPlan), and archiving an LN also archives the whole chain (ketteArchivieren -> sSet DOKUMENTE_KEY); OFF: days written into the existing LN, only th [src/lib/dokument/lnL1Schalter.js:14]
- `ln:foto_pdf` (an) — ON: a JPG/PNG photo of an LN is converted to PDF on the device and uploaded/stored (Sakra, Postfach, LN hooks); OFF: photo refused, only PDF uploads [src/lib/lnPapier.js:167]
- `ln:zeitraum_baustelle` (an) — ON: LNW screen offers LN-Zeitraum setting which saves into app:stammdaten (mutiereStammdaten), and LN/Vorbereitung creation reads the per-Baustelle Zeitraum (documents cut per period); OFF: setting hidden and ignored [src/lib/lnZeitraumSchalter.js:17]
- `ma:heute_karte` (an) — intended ON: writes today's shift card to device localStorage (MA_HEUTE_KEY); actual: never written for any posted value [src/modules/einsatzsteuerung/maHeuteKarte.js:88]
- `material.ausgabe_lot` (ein) — ON: Baustellen-QR Ausgabe movements are booked with clientRequestId '<lot>:<article>' so a resend returns the already-booked movement instead of a second write; OFF: no key added [src/modules/material/baustellenQr.js:224]
- `material.fiche_fassung` (ein) — ON: each inventory article write adds/increments 'fassung' and a stale article without _fp is refused ('inzwischen geändert'); OFF: nothing added, nothing refused [src/modules/material/repository.js:3724]
- `material:entwurf_veraltet_pruefen` (an) — ON: saving a rental (Miete) draft opened on an outdated state is refused (MIETE_FEHLER.veraltet); OFF: last writer wins [src/modules/material/entwurfVeraltet.js:13]
- `material:fehlschlag_wache_nur_schreiber` (an) — ON: the 14-day watch that books unanswered handovers as 'fehlgeschlagen' (mat.fehlschlagVerbuchen as System) runs only for roles with material write right; OFF: any viewer triggers it [src/modules/material/fehlschlagWache.js:17]
- `material:uebergabe_nur_empfaenger` (an) — ON: answering a material handover is refused unless the actor is the named recipient ('Diese Übergabe ist nicht für dich'); OFF: anyone can answer [src/modules/material/repository.js:3710]
- `material_inventarfeld_recht` (an) — ON: inventarFeld (inventory field write) requires material write right (materialRechtFehler); OFF: no right check [src/modules/material/repository.js:3740]
- `material_teilannahme_fehlt` (an) — ON: a partial acceptance whose remainder is declared missing is written with empfangRestFehlt=true (remainder enters stock blocked/defekt); OFF: remainder returns to stock as available; checkbox shown [src/modules/material/repository.js:3747]
- `notation:abzug_nach_grund` (an) — ON: a not-performed shift with reason krank/storniert writes no -5 note and removes an already-posted one (bewertungZuruecknehmen); OFF: always bewertungEinmalig delta -5 [src/modules/durchfuehrung/repository.js:44]
- `plan:treffpunkt_nur_uk_kraft` (an) — ON: plan meeting-point (Treffpunkt, field 'tp') edits are ignored unless role is master/chefin/unterkunft/kraftstoff; OFF: any plan writer [src/lib/treffpunktRecht.js:17]
- `planung:edit_monat_zu` (an) — ON: 'team vom Vortag' copy into the plan week is not performed for a closed month; OFF: written as today [src/legacy/App.jsx:7917]
- `planung:globale_demo_kv` (an) — ON + Global Demo active: planungBackend() returns "kv" so the demo plan is written to the KV store with demo: prefix instead of the real plan tables (plan_woche_schreiben); also lets the activation guard pass. OFF: team mode write [src/data/repositories/planung.js:2053]
- `planung:globale_demo_sperre` (an) — ON (team mode, read_from without valid planung value and globale_demo_kv not an): activation of the Global Demo throws before the world snapshot/durable demo flag write (demoWeltFotografieren), so the demo is refused; OFF: activat [src/modules/demo/global.js:1087]
- `planung:lokaler_flag_nur_ohne_team` (ein) — ON (team mode, non-demo): the device-local localStorage plan-backend flag is ignored, so plan reads/writes go to the team-decided backend (app_config planung, default tables) instead of the local override. [src/data/repositories/planung.js:2002]
- `qm:kontrolle_je_besuch` (an) — ON: the site-inspection document written by dokumentAblage.nachfuehren gets the visit period (kontrolleBesuchZeitraum, chain keyed per visit) as zeitraum; OFF: the construction-site period (one chain per site). [src/lib/kontrolle.js:895]
- `statistik.befund_nach_abschluss` (an) — ON: creating a Befund or its Aufgabe in a closed pay month is allowed and written to state:statistik_befunde (marked nachAbschluss/aufgabeNachAbschluss); OFF: monatsTor throws and nothing is written. [src/modules/statistik/befunde.js:84]
- `statistik.entscheidung_frist_pflicht` (an) — ON: entscheidungFehler refuses a decision/measure without Frist, so it is not saved to state:statistik_entscheidungen (create and edit paths); OFF: saved without Frist. Label also shows (Pflicht). [src/modules/statistik/wirtschaft.js:366]
- `statistik.korrektur_nur_geaendert` (an) — ON: korrigieren drops unchanged fields from the patch, so the saved decision and the Verlauf trace details.felder list only changed fields (and an all-unchanged correction writes nothing); OFF: all sent fields are written/traced. [src/modules/statistik/entscheidungen.js:448-452]
- `team:entwurf_je_person` (an) — ON: the unsent team-thread draft is stored in browser sessionStorage under a per-person key (team:entwurf:konv:<id>:<personId>) instead of the shared konv:<id> key (local device storage only, no server write). [src/modules/maTeamB1/entwurfPerson.js:7-13]
- `todo:fremde_abteilung_sperre` (an) — ON: aufgabeStatusFehler refuses status changes (offen/zugewiesen/in_arbeit/blockiert) on a task by a role that is neither the owning department, the poser, nor koordination override, so the task status write does not happen; comma [src/modules/todo/aufgabe.js:617-624]
- `todo:team_person_allein` (an) — ON: a team task given to one person can only be set erledigt by that person (others refused by aufgabeStatusFehler) and only appears in that person's Meine list; OFF: any member of the role can close it. [src/modules/todo/logic.js:612-616]
- `tuer_nachtschicht_ende` (an) — ON: the planning gate darfEingeplantWerden also checks mandatory documents on the end day (bis) of a night shift, so assignments of people whose papers expire that day are refused (plan cell not written); OFF: only the start day i [src/modules/einsatzsteuerung/logic.js:438-442]
- `ui:toast_rueckgaengig` (an) — ON: after archiving a site / deleting a shift / removing Soll entries an 8 s Rueckgaengig toast is offered; clicking it writes the inverse through the same door (mutiereStammdaten unarchive, dupRueckgaengig restore). OFF: plain to [src/modules/rueckgaengig/angebot.js:29]
- `verwaltung:av02_bestandsschutz_erneuerung` (ein) — ON: when a legacy document loses its pruefung on renewal, field erneuertOhnePruefungAm is written on the document in state:verwaltung and it no longer counts as geprueft by Bestandsschutz; OFF: no field, Bestandsschutz stays. [src/modules/verwaltung/bestandsschutzErneuerung.js:25-31]
- `verwaltung:av17_schulung_monat_zu` (ein) — ON: editing a training also checks the months in the middle of the old/new period against closed months (monatsWache), refusing the state:verwaltung write if one is closed; OFF: only the end months are checked. [src/modules/verwaltung/schulungMonatZu.js:18-23]
- `verwaltung:medizin_name_bewahren` (an) — ON: dokumentTypSpeichern and the Plansperre-per-function save write the real document-type name (entmaskiert) instead of the masked medical placeholder name into the document-type registry; OFF: masked name is written back. [src/modules/verwaltung/medizinOriginal.js:19-23]
- `verwaltung:papierkorb_spur` (an) — ON: a soft-deleted employee document in state:verwaltung maDokumente also gets geloeschtVon and geloeschtGrund (shown in the trash chip); OFF: only deletedAt. [src/modules/verwaltung/papierkorbSpur.js:16-28]
- `verwaltung:psa_zweite_lieferung` (an) — ON: a second delivery of an already delivered PSA order is flagged schonGeliefert and (dual-write) no kosten_positionen upsert is made; OFF: the dual path upserts kosten_positionen again. [src/modules/verwaltung/psaZweiteLieferung.js:17-33]
- `verwaltung:urlaub_saisie_fest` (ein) — ON: holiday entitlement saved to the urlaub account keeps the typed number with an anspruchStempel, half-day bookings count 0.5 (and halbtag ledger writes in Lohn Buero), no contract default; OFF: number equal to default saved as  [src/modules/verwaltung/urlaubSaisieFest.js:27-32]

(Les lignes de la partie 3 reprennent le texte de l'analyse, en anglais ; chaque ligne porte sa référence fichier:ligne.)

## 4. Client — lecture / affichage seulement (59)
abwesenheit:zurueck_ehrlich anforderungen.austritt_filter audit:kennzahlen_schirm audit:mappe_pdf cockpit:metier datencenter:nur_sichtbare_quellen entscheidungen:quelle_label fuhrpark:fuehrerschein_nur_lesen geraet:berechtigungen heute:fg_abgefahren_weg josan.dimensionen ketten.vorbereitet_nicht_laeuft komm:abwesenheit_maske komm:tl_ohne_dispo_faden kraftstoff:offline_wartet_netz leerstand:eine_regel lesen:fehler_gnade ln:digital_hinweis ln:dossier_monatssperre ln:kompass_nur_gelesen ln:papier_pruefen ln:postfach_tafel ma.psa_unterschrift_streng ma:meine_meldungen ma:nur_ansicht_ohne_tuer material:miete_formular_zeigen material:miete_menge_spalte material:transfer_grau_mit_grund notation:bewertet_schliesst notation:hilfe_objektiv notation:objektiv_mit_punkten notation:relecture_attendue notifications:postfach_ohne_ziel_kein_plan perf:akte_nur_mit_recht perf:ma_heute_wartet perf:profil_merken_5min perf:start_nach_laden plan:kandidat_lohn_nur_recht postfach:lohn postfach:unterkunft qm:nk_bewertung_offen smart.band_sieben smart.erfahrung_verbunden smart.verbunden_alle smart:bilanz_luecke stammdaten:start_suche statistik.aktion_wartet_relesen statistik.ergebnis_gemerkt statistik.lohn_unbekannt_export statistik.perioden_berlin_tag statistik:eingang_gedeckelt suche:antraege_recht suche:rechnungen_nur_recht ui:bereich_pastille_ziel ui:fehlerzustand ui:responsive_gesamt unterweisung:nur_eigene verwaltung:kosten_archiviert zeiten:ist_offen_bis_antwort 
