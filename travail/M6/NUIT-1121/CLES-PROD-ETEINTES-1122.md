# Clés en prod et non allumées — relevé M6 15:15Z (ordre du propriétaire, 15:06Z)
Méthode : chaînes « domaine:nom_1xxx » lues par le code servi (bc4cd2320d, hors bancs), comparées à read_from (carte 1084, avant GF). 165 clés : 111 allumées, 54 non allumées. Depuis : gf:abteilung_steuerung_1119 ALLUMÉE à 15:11:33Z → **53 restent**.

## A. À allumer AUJOURD'HUI, une à la fois (carte CTRL + OUI M3 + cmp-paie + +5)
- lohn:freigabe_sperre_401_1122 (678) — OUI carte M3 écrit (78mx) → PROCHAIN geste
- assistent:handbuch_deutsch_titel_1121 — 2/3 acquis, correctif en prod
- bestaetigung:plan_tor_1121 (P4B-1), bestaetigung:kollision_gehalten_1121 (P4B-2), einsatzsteuerung:entfernt_wieder_senden_1121 (P4B-3), bestaetigung:erinnern_glocke_1121 (P4-C) — R9 OUI, cartes CTRL publiées
- kraftstoff:chat_zuruecknehmen_knopf_1121 (+ eigen_eintrag.chats_autor, même geste, P4-D) — R9 HTTP OUI
- einreichen:krank_datum_de_1121 — R9 OUI, carte à publier
- P2 paie, une par une avec cmp-paie : lohn:abrechnung_loeschen_glocke_1121, zeitbefund:ist_abweichung_glocke_1121, zeitbefund:ist_abweichung_ok_refus_1121, zeit:checkin_korrektur_glocke_1121, zeitbefund:anwesen_folgt_person_1121, zeit:ist_bestreiten_1121
- P3 sans R9 : bestaetigung:gehalten_glocke_erledigt_1121, fuhrpark:abzug_glocke_zurueck_1121, team:machat_glocke_gelesen_1121, verwaltung:einsatzfreigabe_glocke_1121
- Pile 1500 posée à 15:04Z, clés à allumer selon leurs cartes : sakra:grund_neutral_1122, demo:werksreset_uk_probleme_1122, rechte:matrix_sicher_1122 (743), ln:anmahnen_bestaetigen_1122 (609), projekte:nachtrag_g24_1122 (G24), unterkunft:melden_nur_mit_haus_1122 (606), lies_zeile:zeile_fehlt_1122 (ZEILE), planung:schreiben_eine_in_flug_1122 (862), fahrgemeinschaft:keine_schreibung_ohne_lesung_1122 (H3), statistik:teil_ablage_ehrlich_1122 (G15, demande G3)
- antraege:ma_antrag_maid_1122 (1019) — condition M3 : R9 staging d'un dépôt MA réel avant l'allumage
- ics:alt_uid_bereinigung_1122 (753) — après l'essai iPhone/Android

## B. Assistant Josan (Smart n°438, « allumages plus tard, une à une ») — 8 clés
josan:buero_auftraege_1121, josan:frage_lesbar_1121, josan:nachricht_vorab_1121, josan:ort_teilname_1121, josan:plan_vorab_1121, josan:wochentag_frage_1121, josan:zeit_wort_1121, josan:ziel_antrag_1121 → **M3.smart : R9 de chacune et ordre proposé**, allumage après le train de 17:00Z si verts.

## C. Restent ÉTEINTES, avec leur raison (au bilan)
- bestaetigung:zellname_fiche_1121, storage:mem_version_geparkt_1121 — refus votés 2/3
- bestaetigung:zuruecknehmen_refus_bleibt_1121, durchfuehrung:plan_tor_1121, bestaetigung:gehalten_woche_glocke_1121, bestaetigung:gehalten_chatzeile_1121, ma:refus_glocke_msgs_1121 — R9 impossible (cas de course, geste de masse, Plansperre sur fiches R9)
- ma:stunden_nach_fiche_1121, ma:lohn_neu_marke_1121 — non prouvées (aucune donnée de test)
- team:gesendet_zurueckziehen_1121 — attend n°1019 (Antrag sans maId)
- bestaetigung:gehalten_verlauf_1121 — « OUI M3 requis », verlauf:ganz à vérifier → **M3**

## D. Réglages humains, laissés en place
- planung:vertrag_kontingent_basis_1122 = woche (réglage d'un administrateur)
- planung:vertrag_kontingent_sperre_1119 — retirée par un administrateur

## E. Sans trace de décision → M3 et CTRL disent : allumer, laisser, ou retirer
- lohn:ist_schritte_schreiben_1117 (paie, lue par le code, absente de la carte)
- planung:vertrag_kontingent_toleranz_1120 (absente de la carte)
