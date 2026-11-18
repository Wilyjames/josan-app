# Groupe 3 paie — cartes attendues CTRL (00:56Z, base prod 900 25598922b5c7)
Chaque carte est bâtie sur la précédente. Si une AUTRE clé bouge entre-temps, les cartes suivantes sont fausses : CTRL les refait.
Pas d'allumage sans : phrase du propriétaire dite à M6 ; z-sa désactivée par l'app ; relevé ÜZ (10 h → 2 h) ; puis OK écrit CTRL pour CHAQUE étape.
B1 = urlaub_arbeit_mit_ist, B1e = buero_arbeit_vor_urlaub : même étape (04), même minute.
Code des lecteurs : identique entre 1a67 (prod) et 1b38, sauf istSchritte.js (porte josan-v2-001, clé ist_schritte_schreiben, hors groupe 3).

| étape | clé(s) | n | sha256[:12] | fichier |
|---|---|---|---|---|
| 01 | lohn:nz_ohne_pause_1117 | 901 | 4d56bbcd1676 | prod-attendu-g3-01-CTRL.json |
| 02 | lohn:fz_ganze_schicht_okt_1117 | 902 | dd776f38f131 | prod-attendu-g3-02-CTRL.json |
| 03 | lohn:fz_beginn_plantag_1117 | 903 | 7239941e0dc7 | prod-attendu-g3-03-CTRL.json |
| 04 | lohn:urlaub_arbeit_mit_ist_1117 + lohn:buero_arbeit_vor_urlaub_1117 | 905 | a6ad6c392e08 | prod-attendu-g3-04-CTRL.json |
| 05 | lohn:feiertag_im_urlaub_1117 | 906 | f5e905c7cc03 | prod-attendu-g3-05-CTRL.json |
| 06 | lohn:abrechnung_gilt_bestaetigt_1117 | 907 | 8ca06e0393bd | prod-attendu-g3-06-CTRL.json |
| 07 | lohn:abrechnung_fenster_nur_ok_1117 | 908 | 264b726e79d1 | prod-attendu-g3-07-CTRL.json |
| 08 | lohn:azk_kette_befund_1117 | 909 | 38be39cfcdb9 | prod-attendu-g3-08-CTRL.json |
| 09 | lohn:ist_gilt_bestaetigt_1117 | 910 | 089b44680e53 | prod-attendu-g3-09-CTRL.json |
| 10 | lohn:doppelzeile_einmal_1117 (seule, relevé bulletin = Lohn-Monat) | 911 | 91ee3a64aeb4 | prod-attendu-g3-10-CTRL.json |
