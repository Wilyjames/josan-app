# SIGNALE · jeder Signaltyp hat einen sichtbaren Platz ? (GÉNÉRÉ)

> Généré par `node scripts/signale-1218/sichtbarkeit.mjs` — ne pas modifier à la main. `--check` vérifie qu'il est à jour.
> Source : `src/modules/signale1216/signalPlan.js` (106 types). États : `origin/reprise/plan-1217:docs/plan-1217/einstellung/read_from-prod.json` (lu) ; listes d'allumage : pose l lue, pose l reste lue, pose m lue, pose n lue.
> Places comptées : **Glocke** (seulement avec un émetteur : source d'avant `vorher`, type cité par une migration ou par le code client) · **Mein Zwilling** « Meine Signale » (profils du bureau de `an`, Lohn exclu) · écrans qui citent le type. L'intérieur « Signale » du Planspiel montre tout le catalogue hors paie sous `planspiel:innen_signale_1218` (AUS en prod) : il n'est pas compté comme place, c'est un catalogue.
> Paie : aucun fichier de paie ouvert ; un signal qui va à Lohn est écrit « Lohn: manuell ».

## Bilan

- 106 types · **0 sans aucune place visible** · 5 sans intérieur ni dossier · 1 sans émetteur (ne sonnent jamais) · 28 adressés seulement à un rôle (traeger, jedes, mitarbeiter, auftraggeber) : absents de « Meine Signale ».
- Clé maîtresse `concept:signale_v2_1216` : an en prod.

## Trous (à router vers le propriétaire)

| Type | Reçu par | Trou | Clé (prod · listes) | Propriétaire |
|---|---|---|---|---|
| `bg_anzeige_frist` | verwaltung | sans intérieur ni dossier | `concept:signale_v2_1216` seule | SIGNALE 1216 (signalPlan / anbindung) |
| `entscheidung_auftrag` | traeger | aucun émetteur (ne sonne jamais) | `concept:v2_ausfuehrung_1218` (AUS · pose m) | DOSSIER (R4) |
| `push_fehlt` | jedes | sans intérieur ni dossier | `concept:signale_v2_1216` seule | SIGNALE 1216 (signalPlan / anbindung) |
| `kv_spiegel_fehler` | master | sans intérieur ni dossier | `concept:signale_v2_1216` seule | SIGNALE 1216 (signalPlan / anbindung) |
| `dauerauftrag` | traeger | sans intérieur ni dossier | `concept:signale_v2_1216` seule | SIGNALE 1216 (signalPlan / anbindung) |
| `nachricht` | traeger | sans intérieur ni dossier | `concept:signale_v2_1216` seule | SIGNALE 1216 (signalPlan / anbindung) |

### Lecture des trous (relue dans le code, rien corrigé hors de mes fichiers)

- `bg_anzeige_frist` : Sonne (n3-bg-frist) ; sans pas par construction : la BG-Anzeige se fait hors de l'app. Intérieur possible : la fiche de l'accident (Verwaltung). Propriétaire : SIGNALE 1216.
- `entscheidung_auftrag` : Place : la ligne de SON dossier dans « Ausführung der Entscheidungen » (V2Ausfuehrung.jsx, data-signal, fenêtre DOSSIER, clé AUS). Reste : AUCUNE ligne de Glocke n'est créée — aucun émetteur serveur. À faire (fond, hors de ce lot) : émettre une notification au porteur du pas quand un ordre de clé « v2dossier:% » passe à wartet_ja, einspruch_frist ou fehler (Vernetzung / migration signaux). Propriétaire : VERNETZUNG + SIGNALE serveur.
- `push_fehlt` : Sonne ; technique, chaque compte pour lui-même : l'intérieur naturel est le réglage Push du compte. Propriétaire : SIGNALE 1216 / Komm.
- `kv_spiegel_fehler` : Sonne (alarme serveur) ; technique, Admin seul : l'intérieur naturel est l'écran de diagnostic KV. Propriétaire : SIGNALE 1216 / Admin.
- `dauerauftrag` : Sonne (smart-dauerauftraege) ; un ordre posé par soi-même, sans Ablauf : l'intérieur naturel est la liste des Daueraufträge. Propriétaire : SIGNALE 1216.
- `nachricht` : Sonne (chat, team, dispo, WhatsApp) ; communication sans Ablauf : l'intérieur naturel est la conversation. Propriétaire : SIGNALE 1216 / Komm.

## À noter (pas un trou) : adressés à un rôle, pas à un profil du bureau

« Meine Signale » (Mein Zwilling) liste les signaux par PROFIL du bureau : un signal adressé à `traeger`, `auftraggeber`, `jedes` ou `mitarbeiter` n'y figure pour aucun profil. La personne le reçoit dans sa Glocke (émetteur présent) ; un Mitarbeiter n'a pas Mein Zwilling.

`tankbeleg_mahnung` (mitarbeiter) · `kraftstoff_entschieden` (mitarbeiter) · `tankbeleg_rueckmeldung` (mitarbeiter) · `tankbeleg_geprueft` (mitarbeiter) · `fahrzeug_zuordnung` (mitarbeiter) · `unterkunft_freigegeben` (mitarbeiter) · `bestaetigung_erinnerung` (mitarbeiter) · `schicht_zuweisung` (mitarbeiter) · `schicht_aenderung` (mitarbeiter) · `schicht_erfasst` (mitarbeiter) · `checkin_erinnerung` (mitarbeiter) · `fahrgemeinschaft_info` (mitarbeiter) · `aufgabe_faellig` (traeger) · `aufgabe_blockiert` (auftraggeber) · `aufgabe_info` (traeger) · `anforderung_erinnerung` (mitarbeiter) · `ln_unterschrift_fehlt` (mitarbeiter) · `unterweisung_faellig` (mitarbeiter) · `psa_ausgabe` (mitarbeiter) · `antrag_entschieden` (mitarbeiter) · `material_rueckgabe_faellig` (mitarbeiter) · `material_info` (mitarbeiter) · `vertretung_meldet` (traeger) · `assistent_relais` (traeger) · `entscheidung_auftrag` (traeger — SANS émetteur) · `push_fehlt` (jedes) · `dauerauftrag` (traeger) · `nachricht` (traeger)

## Tous les types

| Type | (a) Reçu par · paliers | (b) Places | (c) Intérieur | (d) Clés |
|---|---|---|---|---|
| `kraftstoff_anfrage` | kraftstoff · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: kraftstoff | pas `kraftstoff_ablauf_leitstand_entscheidung#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `kraftstoff_freigabe` | kraftstoff · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: kraftstoff · Zwilling-Regler | pas `kraftstoff_ablauf_leitstand_entscheidung#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `tankbeleg_eingereicht` | kraftstoff · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: kraftstoff | pas `kraftstoff_ablauf_leitstand_pruefung#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `tankbeleg_ergaenzt` | kraftstoff · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: kraftstoff | pas `kraftstoff_ablauf_leitstand_pruefung#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `tankbeleg_doppelt` | kraftstoff · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: kraftstoff | pas `kraftstoff_ablauf_leitstand_belegverfolgung#5` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `kraftstoff_nachricht` | kraftstoff · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: kraftstoff | pas `kraftstoff_ablauf_leitstand_belegverfolgung#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `tankbeleg_mahnung` | mitarbeiter · traeger → kraftstoff → chefin | Glocke (vorher) · KraftstoffWaechter | pas `kraftstoff_ablauf_ma_beleg#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `kraftstoff_entschieden` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `kraftstoff_ablauf_ma_anfrage#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `tankbeleg_rueckmeldung` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `kraftstoff_ablauf_ma_beleg#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `tankbeleg_geprueft` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `kraftstoff_ablauf_ma_beleg#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `lexoffice_freigabe` | kraftstoff · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: kraftstoff | pas `kraftstoff_ablauf_lexoffice#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `startpunkt_geaendert` | kraftstoff · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: kraftstoff | pas `d1_app_mit_auto_planen#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `fz_tuev` | fuhrpark · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: fuhrpark · FuhrparkWaechter | pas `fuhrpark_ablauf_flotte#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `fuehrerschein_laeuft_ab` | fuhrpark, mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: fuhrpark · Planspiel · Zwilling-Regler | pas `fuhrpark_ablauf_flotte#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `adac_laeuft_ab` | fuhrpark · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: fuhrpark | pas `fuhrpark_ablauf_flotte#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `fz_bedarf` | fuhrpark · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: fuhrpark | pas `fuhrpark_ablauf_anfrage#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `fz_anfrage` | fuhrpark · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: fuhrpark | pas `fuhrpark_ablauf_anfrage#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `fz_panne` | fuhrpark · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: fuhrpark | pas `fuhrpark_ablauf_schaden#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `fz_protokoll` | fuhrpark · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: fuhrpark | pas `fuhrpark_ablauf_flotte#7` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `fahrzeug_zuordnung` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `fuhrpark_ablauf_ma_fahrzeug#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `unterkunft_entscheidung` | unterkunft · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: unterkunft | pas `unterkunft_ablauf_entscheidung#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `unterkunft_pruefung` | unterkunft · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: unterkunft | pas `unterkunft_ablauf_entscheidung#3` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `unterkunft_abgewaehlt` | unterkunft · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: unterkunft | pas `unterkunft_ablauf_entscheidung#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `unterkunft_freigegeben` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `unterkunft_ablauf_belegung#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `unterkunft_vertrag_frist` | unterkunft · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: unterkunft | pas `unterkunft_ablauf_haus#4` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `unterkunft_problem` | unterkunft · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: unterkunft · Planspiel | pas `unterkunft_ablauf_problem_buero#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `zuweisung_status` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter | pas `d1_bestaetigung_einsatzleitung_nimmt_auf#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `bestaetigung_offen` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter | pas `d1_bestaetigung_erinnern#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `bestaetigung_erinnerung` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) · Planspiel · Zwilling-Regler | pas `d1_bestaetigung_ma_antwortet#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `schicht_zuweisung` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) · App | pas `d1_ma_woche_bestaetigen#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `schicht_aenderung` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) · App | pas `d1_ma_woche_bestaetigen#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `schicht_erfasst` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `d1_ma_schicht_tag#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `ma_absage` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter | pas `d1_app_ersatz_kette#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `abwesenheit_konflikt` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter · Zwilling-Regler | pas `d1_bestaetigung_abwesenheit_konflikt#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `schicht_ohne_ersatz` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter | pas `d1_app_ersatz_kette#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `planungsfall_offen` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter | pas `d1_bestaetigung_abwesenheit_konflikt#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `ist_abweichung` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter · MaPlan · Zwilling-Regler | pas `d1_app_ist_zeit_entscheiden#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `checkin_fehlt` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter | pas `d1_durchfuehrung_praesenz_kontrolle#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `checkin_erinnerung` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `d1_ma_schicht_tag#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `einweisung_fehlt` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter · Planspiel · Zwilling-Regler | pas `d1_einsatzsteuerung_schicht_detail_pflegen#11` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `tausch_offen` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter · Planspiel · Zwilling-Regler | pas `d1_app_schichttausch#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `notenvorschlag_offen` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter | pas `d2_notation_vorschlag_entscheiden#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `stellungnahme_frist` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter | pas `d2_notation_schuldfrage#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `fahrt_nach_planaenderung` | fahrgemeinschaft · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: fahrgemeinschaft · Planspiel · Zwilling-Regler | pas `fahrgemeinschaft_ablauf_pflege#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `fahrgemeinschaft_problem` | fahrgemeinschaft · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: fahrgemeinschaft | pas `fahrgemeinschaft_ablauf_probleme#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `fahrgemeinschaft_info` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `fahrgemeinschaft_ablauf_ma_antwort#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `problem_gemeldet` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter · Zwilling-Regler | pas `d1_app_dossier#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `ma_notfall` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter | pas `d1_app_dossier#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `aufgabe_faellig` | traeger · traeger → auftraggeber → chefin | Glocke (vorher) | pas `d1_app_ln_eskalation#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `aufgabe_blockiert` | auftraggeber · traeger → vertretung → chefin | Glocke (vorher) · Planspiel · Zwilling-Regler | pas `d1_koordination_aufgabe_zuweisen_und_pruefen#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `aufgabe_info` | traeger · traeger → vertretung → chefin | Glocke (vorher) | pas `d1_koordination_aufgabe_zuweisen_und_pruefen#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `anforderung_erinnerung` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `d1_ma_team_b1_fuer_dich#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `anforderung_ueberfaellig` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter | pas `d1_dispoteam_anfragen#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `ln_fehlt` | lnb · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: lnb · GfCockpit · Planspiel · Zwilling-Regler | pas `d1_app_ln_klassisch#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `ln_klaerung` | lnb · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: lnb · Zwilling-Regler | pas `d2_ln_klaerung#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `ln_eingereicht` | lnb · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: lnb | pas `d1_app_ln_klassisch#3` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `ln_zuordnung` | lnb · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: lnb | pas `d2_ln_erloes#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `ln_korrektur` | lnb · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: lnb | pas `d2_ln_dossier_phase#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `ln_unterschrift_fehlt` | mitarbeiter · traeger → lnb → chefin | Glocke (vorher) · LnPostfach · Planspiel · Zwilling-Regler | pas `d1_ma_leistungsnachweis#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `ln_freigabe_ohne_empfaenger` | chefin · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: chefin · Planspiel · Zwilling-Regler | pas `projekte_ablauf_ln_versand_einrichten#4` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `ln_abrechenbar` | lnb · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: lnb | pas `d1_app_ln_klassisch#9` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `rechnung_fehlt` | lnb · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: lnb · Planspiel · Wirtschaft · Zwilling-Regler | pas `d1_app_ln_klassisch#9` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `rechnung_ueberfaellig` | chefin · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: chefin | pas `d1_app_manuelle_rechnung#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `lv_alarm` | projektmanager · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: projektmanager · Planspiel · Zwilling-Regler | pas `d1_befehle_nachtrag_einreichen#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `plan_lv` | projektmanager · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: projektmanager · Zwilling-Regler | pas `projekte_ablauf_lv_lose_fuehren#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `stunden_ohne_lv` | projektmanager · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: projektmanager | pas `projekte_ablauf_projekt_aufsetzen#3` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `nachtrag_eingereicht` | chefin · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: chefin | pas `d1_befehle_nachtrag_entscheiden#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `nachtrag_entschieden` | projektmanager · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: projektmanager | pas `d1_befehle_nachtrag_einreichen#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `statistik_daten_unvollstaendig` | statistiker · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: statistiker | pas `d4_statistik_befund#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `bericht_kritisch` | teamleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: teamleiter · Planspiel · Zwilling-Regler | pas `d1_koordination_bericht_lesen_und_bearbeiten#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `tagesbericht_braucht_gf` | chefin · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: chefin · Zwilling-Regler | pas `d1_koordination_entscheidungsfeld#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `kette_woche_offen` | master · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: master | pas `zwillingregler_roh#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `traeger_ohne_recht` | master · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: master | pas `lib_rechte#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `dokument_ablauf` | verwaltung, mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: verwaltung | pas `d1_app_dokument_ablauf#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `nachweis_blockiert_einsatz` | verwaltung · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: verwaltung | pas `d1_app_dokument_ablauf#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `nachweis_eingereicht` | verwaltung · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: verwaltung | pas `d4_verwaltung_personalakte_dokument#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `dokument_auffaelligkeit` | verwaltung · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: verwaltung · Planspiel · Zwilling-Regler | pas `d4_verwaltung_personalakte_dokument#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `unterweisung_faellig` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `d1_ma_team_b2_gruppe#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `psa_ausgabe` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `d1_ma_psa_ausgabe#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `abwesenheit_offen` | verwaltung · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: verwaltung · App · Planspiel · Zwilling-Regler | pas `d1_app_antrag_entscheidung#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `gespraech_angefragt` | teamleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: teamleiter | pas `d1_abwesenheit_gespraech_termin#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `krankmeldung_neu` | einsatzleiter · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: einsatzleiter | pas `d1_app_krankmeldung#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `au_fehlt` | verwaltung · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: verwaltung · AbwesenheitWaechter · Zwilling-Regler | pas `d1_abwesenheit_au_mahnung#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `antrag_entschieden` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) · App | pas `d1_ma_einreichen_antrag_einreichen#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `kontrolle_offen` | qm · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: qm · postfachKarte · Planspiel · Zwilling-Regler | pas `d4_phasec_checkliste_pruefen#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `bg_anzeige_frist` | verwaltung · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: verwaltung | — (sans pas : Die BG-Anzeige selbst geschieht außerhalb der App (kein Schritt im Katalog aus d) | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `nk_bewertung_offen` | qm · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: qm · Planspiel · Zwilling-Regler | pas `d4_audit_nk_bewertung_qm#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `nk_frist` | qm · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: qm | pas `d4_audit_nk_bewertung_qm#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `material_nicht_bereit` | material · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: material · Planspiel · Zwilling-Regler | pas `d1_app_material_woche#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `bestand_niedrig` | material · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: material · Planspiel · Zwilling-Regler | pas `d1_app_material_lager#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `miete_ende` | material · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: material | pas `material_ablauf_miete#2` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `kaution_offen` | material · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: material | pas `material_ablauf_miete#3` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `material_rueckgabe_faellig` | mitarbeiter · traeger → material → chefin | Glocke (vorher) · MaterialWaechter | pas `material_ablauf_ma_rueckgabe#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `material_geplant` | material · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: material · MaterialWaechter · Planspiel | pas `d1_app_material_woche#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `material_info` | mitarbeiter · traeger → vertretung → chefin | Glocke (vorher) | pas `material_ablauf_ma_uebernahme#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `material_vorschlag_entschieden` | material · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: material | pas `d1_app_material_planen#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `kette_schritt_wartet` | traeger · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: tout le bureau (« * ») · Planspiel · Zwilling-Regler | pas (tout pas qui attend) `*` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `netz_motor` | traeger · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: tout le bureau (« * ») | pas (tout pas qui attend) `*` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `vertretung_meldet` | traeger · traeger → vertretung → chefin | Glocke (vorher) | pas `d2_tagesbericht_vertretung_absagen#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `tagesbericht_erinnerung` (Lohn: manuell) | teamleiter, master, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, verwaltung, material, lnb, projektmanager, qm, lohn · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: teamleiter, master, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, verwaltung, material, lnb, projektmanager, qm | pas `d2_tagesbericht_tagesbericht_schreiben#1` | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `assistent_relais` | traeger · traeger → vertretung → chefin | Glocke (serveur) · Zwilling-Regler | pas `d4_smart_relais_antwort#1` | `concept:signale_v2_1216` an [pose l reste, pose n] + `hotfix:signal_trous_1217` AUS [pose l reste] |
| `entscheidung_auftrag` | traeger · traeger → vertretung → chefin | V2 ausfuehrung | dossier `?v2dossier=<ent-…>` | `concept:signale_v2_1216` an [pose l reste, pose n] + `concept:v2_ausfuehrung_1218` AUS [pose m] |
| `push_fehlt` | jedes · traeger → vertretung → chefin | Glocke (vorher) | — (sans pas : Technik: betrifft jedes Konto selbst.) | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `kv_spiegel_fehler` | master · traeger → vertretung → chefin | Glocke (vorher) · Mein Zwilling: master | — (sans pas : Technik: nur der Admin kann es beheben.) | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `dauerauftrag` | traeger · traeger → vertretung → chefin | Glocke (vorher) · Planspiel · Zwilling-Regler | — (sans pas : Ein selbst gesetzter Auftrag, kein Ablauf.) | `concept:signale_v2_1216` an [pose l reste, pose n] |
| `nachricht` | traeger · traeger → vertretung → chefin | Glocke (vorher) · DispoGruppe · DispoTeamPanel · KommTeam · LnVersandSchirm · Zwilling-Regler | — (sans pas : Kommunikation (Chat, Team, Dispo), kein Ablauf.) | `concept:signale_v2_1216` an [pose l reste, pose n] |

