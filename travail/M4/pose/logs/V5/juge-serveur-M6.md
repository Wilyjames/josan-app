# V5.f — juges serveur au STAGING après la pose V5 (M6, 17:44Z), fichier DIAG travail/M6.diag/V5f-juge-serveur.sql
Lecture seule (select ; sessions dans begin … rollback). Comptes : rôle + 4 premiers caractères de l'id, aucun nom.
- J0 existence : 13/13 ok. VERT.
- J1 carte : 1 ligne, ln:postfach_tafel absente — VOULU (retirée de V5, DÉCIDÉ 17:31Z). Les 164 autres à leur valeur. VERT.
- J2 portes sans session : 12 × true. VERT.
- J3 valeur croisée : 0 ligne. VERT (joué d'un bloc ; mon premier découpage avait cassé la requête).
- J4 témoin : n = 9 (attendu ≥ 5, 9 au gel). VERT.
- J5 écriture de la pose : 10 lignes e7_432970_zusatz posées à 17:42:10Z, aufgehoben_am vide ; spec state:notation dispo/ohne/0/pfade = 14 (attendu : avant + 10). VERT sous réserve de la valeur d'avant (4 ?), à confirmer DIAG.
- J6 state:fileindex par profil : zeile_sichtbar = 0 et lesbar = false pour les 8 (material 081a, lnb 517b, einsatzleiter 86b0, teamleiter 2771, lohn 87a5, verwaltung 5a51, chefin 542d, master 31a7) ; part lue SANS erreur, mais de type OBJET (DIAG attendait un tableau) ; schreibbar = true pour 5, FALSE pour lnb, teamleiter, verwaltung (DIAG attendait true). À JUGER par DIAG : état du gel (droits de ces profils) ou effet de V5 ?
