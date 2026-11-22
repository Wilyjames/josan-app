# Allumage des 52 clés prévues — plan M6 (11:11Z, ordre propriétaire n°1018 « vérifie que tu as allumé les clés », n°1017 « tout finit aujourd'hui »)
Constat M6 11:11Z : sur les 53 clés PLANIFIÉES du contrôle M8 (CONTROLE-PROD-hotfixB-6fbf1afa6a-1042Z.txt), **1 seule allumée** (au_fehlt), **52 absentes** de la carte prod 1058.

## Vagues (prod : M6 seule, un geste à la fois ; un PAQUET = un geste = une carte cible CTRL + OUI carte M3 + cmp-paie + +5)
- **P1 — 25 clés « À ALLUMER » de la stratégie 3/3** (déjà validées CTRL+M3+M8) : 5 paquets de 5. Proposition : paquet = un UPDATE de 5 clés, carte cible CTRL, +5 et cmp-paie par paquet.

  - paquet 1 : anschlaege:version_signiert_1121, chat:bearbeitung_glocke_1121, datum:klartext_gespeicherte_texte_1121, dispoteam:glocke_hintergrund_1121, fahrgemeinschaft:handfahrten_glocken_1121
  - paquet 2 : fahrgemeinschaft:retraits_1121, fuhrpark:anfrage_glocke_weg_1121, fuhrpark:glocke_gegenteil_zurueck_1121, fuhrpark:schaden_handfahrt_zaehlt_1121, fuhrpark:schaden_monat_zu_warnung_1121
  - paquet 3 : glocke:retrait_attend_envoi_1121, ketten:spaete_lesung_verworfen_1121, kraftstoff:anfrage_glocke_weg_1121, kraftstoff:beleg_verlust_warnung_1121, kraftstoff:offline_vorbehalt_1121
  - paquet 4 : ln:abgelehnt_schliesst_1121, ln:entfernen_reihenfolge_1121, ma:plan_pastille_n1_1121, notifications:ma_ziel_unterkunft_anker_1121, notifications:rueckzug_warteschlange_1121
  - paquet 5 : planung:ersetzt_hinweis_1121, planung:kasten_fluss_1121, schulung:zuweisung_glocke_1121, team:tausch_403_text_1121, unterkunft:bett_glocke_ein_traeger_1121
- **P2 — 6 clés ORDRE M3 (G3, paie)**, une par une dans l'ordre 2/7 → 7/7 : cmp-paie avant/après IDENTIQUE à chaque clé.
  - lohn:abrechnung_loeschen_glocke_1121
  - zeit:checkin_korrektur_glocke_1121
  - zeit:ist_bestreiten_1121
  - zeitbefund:anwesen_folgt_person_1121
  - zeitbefund:ist_abweichung_glocke_1121
  - zeitbefund:ist_abweichung_ok_refus_1121
- **P3 — 5 clés niveau 1 SANS R9** (bancs + compte de cloches au +5, baisse seulement) : 1 paquet.
  - ma:lohn_neu_marke_1121
  - bestaetigung:gehalten_glocke_erledigt_1121
  - fuhrpark:abzug_glocke_zurueck_1121
  - team:machat_glocke_gelesen_1121
  - verwaltung:einsatzfreigabe_glocke_1121
- **P4 — 11 clés AVEC R9 au staging** (en PARALLÈLE par agents M6 au staging, comptes r9-*@example.invalid) puis prod une par une (niveau 3 : G3 + OUI carte M3) :
  - N1 bestaetigung:erinnern_glocke_1121
  - N1 bestaetigung:gehalten_woche_glocke_1121
  - N2 bestaetigung:gehalten_chatzeile_1121
  - N2 einreichen:krank_datum_de_1121
  - N2 ma:refus_glocke_msgs_1121
  - N3 ma:stunden_nach_fiche_1121
  - N3 bestaetigung:kollision_gehalten_1121
  - N3 bestaetigung:plan_tor_1121
  - N3 bestaetigung:zuruecknehmen_refus_bleibt_1121
  - N3 durchfuehrung:plan_tor_1121
  - N3 einsatzsteuerung:entfernt_wieder_senden_1121
  - N3 team:gesendet_zurueckziehen_1121
- **À TRANCHER (CTRL + M3, maintenant)** : 4 clés de la stratégie
  - assistent:handbuch_deutsch_titel_1121
  - bestaetigung:zellname_fiche_1121
  - kraftstoff:chat_zuruecknehmen_knopf_1121
  - storage:mem_version_geparkt_1121
- **Clés des lots du jour** (k11 notifications:schicht_ziel_teil_1122, 678 lohn:freigabe_sperre_401_1122, G10, G15, etc.) : à la pose de chaque lot, avec son OUI M3.

## En parallèle (agents M6, hors prod)
- R9 staging des clés P4 ; R9 LNW (n°723, éteint) ; compte des Menge négatives (G24, lecture seule) ; détail des 6 écarts (n°167, lecture seule).
