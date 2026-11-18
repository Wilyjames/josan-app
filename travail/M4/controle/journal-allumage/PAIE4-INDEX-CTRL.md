# Paie 4 (hors groupe 3) — cartes attendues CTRL (02:22Z, base prod 900 25598922b5c7)
Ordre de CTRL : l'affichage d'abord, le calcul (B4) en dernier. Chaque carte est bâtie sur la précédente.
Code des lecteurs : identique entre 1a67 (prod) et 1b38. La seule différence, echtzeitKarte.js +1 ligne lohn:klaerung, n'a pas de lien.
Conditions de chaque étape : OK écrit de M5 qui NOMME la clé ; annonce M6 ; OK écrit CTRL ; allumage ; cmp ; relevé témoin (voir le message CTRL) ; err24 +15. Au premier écart → aus.
| étape | clé | n | sha256[:12] |
|---|---|---|---|
| 01 | lohn:verlauf_jahr_monatssumme_1117 (D6, affichage) | 901 | eea64595634b |
| 02 | lohn:monat_export_geldspalten_1117 (D5, export) | 902 | fbccceede2a5 |
| 03 | lohn:nachweis_pause_abrechnung_1117 | 903 | 60d5f33c664e |
| 04 | lohn:krank_kette_feiertag_1117 (B4) | 904 | 9d6266cdbf3f |
⚠ Les cartes G3-INDEX (base 900) ne valent plus dès qu'une de ces clés est allumée : CTRL les refait à partir de la réf. du moment.
