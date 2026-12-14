# DOK · état réel du Zwilling en PROD (lecture seule, 14.12.2026 ~07:50Z) contre le concept (m3/zwilling-konzept-1213, docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md, lu en entier)

## Clés (app_config.read_from prod, 1580 clés)
- zwilling:* : 80 clés, TOUTES « an » (regler_1213, stufe5_1213, raccord_7_1213, raccord_36_1213, ein_zustand_1213, alle_sinne_1213, katalog_verteilung_1213, leitstand_voll_1213, regler_eine_seite_1213, …).
- netz:* : 51 ; motor_1201 an, echtbetrieb_freigabe an, testmodus_1201 aus, stufen_1201 an, kunde_stufe3_1204 an, geld_stufe1_1204 an.
- josan:* : 17 an (dont voll_handeln_1213, eine_skala_1213).
→ Les 8 étapes du concept (ch. 17) sont posées et allumées ; « une seule main » (ch. 7, raccord 5) existe : zwilling_eine_hand_netz →
  le Netz agit seul sur une ligne si zwilling_autonomie_darf(ligne, 4) (Regler an ET niveau de la ligne ≥ 4).

## Niveaux d'autonomie (ch. 14) — console Regler › « Selbstständigkeit » (zwilling_autonomie_setzen)
- Catalogue prod : 1535 lignes, 765 actions.
- Table zwilling_autonomie : VIDE — aucun niveau n'a jamais été réglé.
- Donc niveau effectif = défaut : 751 actions au niveau 2 (proposer), 14 au niveau 1 (paie/geld). Aucune au niveau 4.
- Plafonds serveur (zwilling_autonomie_grenze) : modul lohn = 1 ; règles de paie (lohn_ist_abweichung, monat_nicht_abschliessbar,
  lohn_abrechnung_ungesehen, abwesenheit_offen) = 2 ; domaine geld = 3 ; tout le reste = 4.

## Conclusion
« Tout läuft automatiquement » = régler les niveaux dans la console existante (4 = exécute seul dans les limites), PAS reprogrammer.
Le lot AUTO (fenêtres AUTO-*) a été lancé par Z1 sans cet état : plusieurs branches construisent leurs propres exécutants
(GELD pg_cron Lexoffice, RES ausfuehren.js, LN registre) en double de la « seule main ». RIEN du lot AUTO n'est posé ; comparaison
branche par branche à faire avant toute pose.
