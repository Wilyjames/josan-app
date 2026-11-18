# Clés neuves AUS en prod après hf/1125e + hf/1126, plus hf/1127 — CTRL, 17.11.2026

Base : carte prod 886 (9ba1f1fea808). Source : fiches docs/schalter ajoutées 4ed3..c046 + clés lues dans le code ajouté.
Type « d'après la fiche » (le R9 tranche). Règles : staging d'abord ; une carte cmp après chaque lot ; paie = R9 LOHN + OK écrit M5.
Carte attendue d'un lot : 886 + une ligne "clé": "an" par clé, triée. CTRL la calcule à la demande (envoyer la liste du lot).

## A. BLOQUÉES ce soir (ne pas allumer)
| clé | pourquoi |
|---|---|
| lohn:ist_schritte_schreiben_1117 | porte à part sur state:conf2 (hf/1128) ; josan-v2-001 rouge ; R9 LOHN + M5 |
| ln:drehen | inventaire d7 manquant en prod (AGENT a3963159b0 → doit être EN PROD d'abord) ; puis R9 écriture LN |
| zeitbefund:zf06_restrisiken | journal avec libellé « zeitbefund » faux (dette hf/1128) ; attendre le remède M3 |
| projektierung:lageplan_behalten, :lesung_erweitert, :unterschriften, :fa_abschnitt1 | non jugées pour allumage ce soir (pas demandées) |
| ma:heute_karte_lesung, ma:startpunkt_meldung_lesung, plan:schreiben_eine_lesung | clés de LECTURE de bascule (kastenKarte, plan) : changent la source lue ; hors lot ce soir |

## B. AFFICHAGE seul (R9 = écran à 1280 et 390 px, aucun appel d'écriture au réseau)
abschluss:monat_veraendert_hinweis · auth:konto_ohne_akte_hinweis · plan:senden_hinweis · plan:nicht_gesendet_hinweis ·
plan:wochenplan_ohne_griff · ui:responsive_gesamt_fein · lesen:spiegel_konto_marke · mae:fiche_mehrdeutig_streng ·
schale:qcm_p1_schirm · statistik:nachtrag_periode · planung:fahrer_kandidaten · abwesenheit:auswirkungen_urlaub ·
fehler:leere_liste_erneut_laden · ln:menage_panel · projektierung:fa_nur_abschnitt1 (écran FA rempli : contrôle visuel) ·
diagnose:fehlerlog_maske et personal:medizin_dokument_maske (MASQUES : vérifier qu'aucune donnée n'apparaît en clair)

## C. ÉCRITURE (R9 = le geste réel au staging, puis relire la clé écrite ; 0 DELETE)
fahrgemeinschaft:adresse_gilt_ab · fahrgemeinschaft:handfahrten_ma_profil · fuhrpark:aktueller_ma_schreiben ·
fuhrpark:ereignis_idempotent (même événement 2× = 1 écriture) · dokument:nachfuehren_auf_kommando (cba0 : rien sans clic) ·
verlauf:akteur_ma_id · verwaltung:loehne_nicht_purgen (vérifier : aucune purge) · plan:kopie_nur_eigene ·
planung:zutun_abgelehnt · ma:profil_p57a · ma:startpunkt_meldung_profil · ln:anschreiben_sperre ·
kasten:sonstiges_auch_mit_typ (R9 Sonstiges en cours) · projektierung:lageplan_haus_1117 (R9 en cours : dossier + PDF) ·
statistik:fix_nur_bezahlte_monate (lit la paie : R9 + regard M5)
SENSIBLES (R9 avec 2 comptes, 1er passage du compte) : auth:ma_sitzung_id · netz:app_config_wache (garde de app_config : vérifier que M6 peut encore écrire read_from APRÈS allumage, sinon plus d'interrupteur !)

## D. ENVOI (R9 = un envoi réel vers un compte de test, compter les cloches/mails)
fuhrpark:bedarf_glocke_nur_voll · abwesenheit:kollision_zukunft_abgelehnt (statut + cloche) · arbeitsunfall:foto (photo + envoi)

## E. PAIE (R9 LOHN au staging + OK ÉCRIT de M5 avant chaque allumage ; carte après chaque clé ou petit lot)
lohn:abrechnung_fenster_nur_ok_1117 · lohn:abrechnung_gilt_bestaetigt_1117 · lohn:abrechnungen_gruppen ·
lohn:abzug_verfuegbar_alles_1117 · lohn:azk_journal_berlintag_1117 · lohn:feiertag_alteditor_kalender_1117 ·
lohn:feiertag_arbeitsort · lohn:feiertag_im_urlaub_1117 · lohn:feiertag_zusatz_behaelt_kalender_1117 ·
lohn:ist_gilt_bestaetigt_1117 · lohn:krank_kette_feiertag_1117 · lohn:ln_versionen_marke_1117 ·
lohn:ln_versionen_uez_schutz_1117 · lohn:monat_export_geldspalten_1117 · lohn:nachtschicht_gestern_1117 ·
lohn:nachweis_pause_abrechnung_1117 · lohn:verlauf_jahr_monatssumme_1117
Rappel M5 : lohn:doppelzeile_einmal_1117 (C2) reste AUS (bulletin sans filtre zaehltMit).

## F. COMPLÉMENT (22:18Z) — clés plus ANCIENNES (déjà dans le code de prod avant ce soir), toujours AUS en prod
Trouvées en croisant TOUTES les fiches docs/schalter (316) avec la carte 886. Mêmes règles de R9.
- AFFICHAGE / outil : chat:teamchat_id_drossel · diag:neuladen · gf:kachel_nicht_gemessen · zeit:zf_mineurs (à lire : fiche)
- ÉCRITURE : dokumente:archiv_nachholen (HF13 : rattrapage d'archive, R9 écriture + relecture) · ln:pflicht_liste_typ (HF16 : geste confirmé, écrit par la porte) · planung:arbzg_nacht
- PAIE (R9 LOHN + OK écrit M5) : lohn:azk_kette_befund_1117 · lohn:buero_arbeit_vor_urlaub_1117 · lohn:fz_beginn_plantag_1117 · lohn:fz_ganze_schicht_okt_1117 · lohn:nz_ohne_pause_1117 · lohn:urlaub_arbeit_mit_ist_1117 · lohn:urlaub_kuerzung_entscheidung
- RESTE AUS (M5) : lohn:doppelzeile_einmal_1117
Limite : une clé SANS fiche n'est pas dans cette liste.

## G. CORRECTIONS (22:20Z, DECISIONS-PROPRIETAIRE relayées par M6)
- JAMAIS allumées : gf:kachel_nicht_gemessen (comme gf:profil_v2, gf:cockpit_periode) · planung:arbzg_nacht (ArbZG OFF) · auth:ma_sitzung_id · smart.kein_modell.
- netz:app_config_wache : en DERNIER et SEULE, après un staging où read_from reste écrivable.
- ma:heute_karte_lesung, ma:startpunkt_meldung_lesung : PAS bloquées pour écriture (0 écriture serveur, d'accord avec DIAG). Raison du soin : chacune n'est qu'une 2e clé ; comme ma:heute_karte (et la clé startpunkt) sont DÉJÀ « an » en prod (V5), l'allumer active À L'INSTANT un geste MA jamais essayé en prod (carte du jour posée sur le téléphone ; message de point de départ). R9 = compte MA au téléphone (390 px) : carte et message justes pour 1 jour connu ; aucune cloche en double.
- plan:schreiben_eine_lesung : ÉCRITURE du plan (la sauvegarde ne relit plus la copie KV). R9 = deux sauvegardes du même Wochenplan depuis 2 sessions, puis relire : aucune perte (fusion W2 intacte).

## H. RENVOI (22:28Z) — l'inventaire de M6 FAIT FOI : travail/M6/inventaire-1117/ (bus @8a1e63772e)
Ma liste ne voyait que les clés « a:b » avec une fiche. Manquaient notamment : notify.ohne_recht_nur_eigene · statistik.quartal_sprung ·
lohn:teamleiter_lesen · portes C15 e21_02 / e23 (scharf=false). ui:responsive_gesamt_fein : RESTE OFF (décision), retirée du groupe B.
Clés hf/1129 : cartes rendues au fil des lots, sur la carte prod réelle du moment.

## I. 00:38Z — fuhrpark:bedarf_glocke_nur_voll (correction CTRL)
« nur_voll » = seul un compte avec TOUS les droits Fuhrpark calcule et envoie les cloches fz-bedarf (fin du ping-pong). Ce n'est PAS « besoin plein ». Sans effet tant que fuhrpark:bedarf_glocke = aus. Pas en prod cette nuit. Futur lot bedarf_glocke, avec son R9 : 2 comptes aux droits différents, compte des cloches, 0 en double.
