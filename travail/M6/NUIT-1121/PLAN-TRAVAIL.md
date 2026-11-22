# PLAN DE TRAVAIL M6 — dimanche 22.11 (heures de Berlin)
STATUT|ÉTAPE|QUI|CONDITION / PREUVE|LIGNES
BLOQUÉ|M6 arrêté à 08:09-08:11 par CTRL, M8 et M3 (ordre du propriétaire : plan à jour avant tout geste)|CTRL, M3 et M8 lèvent par écrit|« STATUT À JOUR » + sha envoyés aux trois ; règle M8 : chaque événement écrit dans FILE.md AVANT le geste suivant, 5 min de retard = nouveau blocage|584
SUSPENDU|1. Pose v8j 1b24a72e31 en prod (n°450, 454, 457)|M6 pose, CTRL juge|GO PROD CTRL 08:04 ; OUI paie M3 ; préavis M3 08:06 ; staging refait 08:07 (index-_979IhsV.js, porte ouverte jusqu'à 08:37) ; cmp CTRL 140/140 ; pose dès la levée du blocage (si la porte expire à 08:37 : staging refait + cmp) ; retour = 3208db2310|450 454 457
À FAIRE|2. +5 de v8j : carte 1050 relue sans écriture, 0 clé josan:*, clés neuves triées ; puis M3 (b)+(c), M8 controle-prod|M6, M3, M8|journal T46-PROD|450
À FAIRE|3. Recomptes n°167 (clôture de novembre), lecture seule, avant 10:00|M6 lance, CTRL relit et juge|requêtes M8 publiées (n167/), confirmées M3 ; 0 + 0 + 2e cmp n°184 IDENTIQUE = OUI M3|167 184
À FAIRE|4. Sakra ×3 ensemble (OUI du propriétaire 08:03)|M6, CTRL GO|recomptage 0 case orpheline, carte 1050+3, cmp-paie IDENTIQUE, +5 sans 42501|503 507 509
EN COURS|5. Clé 1 au_fehlt (waechter_nicht_beim_lesen) : volet silence r9-buero au STAGING pendant la fenêtre v8j, puis prod|M6, CTRL GO, OUI M3 d'avance|cmp-paie, carte 1050+1, R9 0 appel, +5 ; compte +24 h des rappels AU|461
À FAIRE|6. n°452 homonym (v8k) : cond 1 VERTE 08:04 (7/7 fonctions identiques) ; staging migration + inverse jouée/rejouée ; cmp-paie v4 staging ; GO CTRL ; prod|M6, CTRL, OUI M3 d'avance|n452-cond1-prosrc-0704Z.tsv|452
À FAIRE|7. Clés M3 2/7 à 7/7, puis niveaux 1, 2, 3 (OUI M3 d'avance ou délégué), une à la fois|M6, CTRL|cmp + carte + R9 + +5 chacune|461-525
À FAIRE|8. Les 16 clés « à allumer » (dont 14 de M8), une à la fois ; n°498 et n°515 à trancher par CTRL|M6, CTRL|procédure l.1390|462-519
EN COURS|9. n°81 w1b-ma-projektion PRIORITÉ 1 (données des autres reçues par un MA ?)|M8 mesure PGlite ; M6 confirme au staging si exposition|vous prévenu dès votre arrivée si confirmé|585
EN COURS|10. 44 lots M3 hors prod + 24 anciens P2 : mesure E2 par M8 (vert = absorbé, rouge = lot neuf v8l)|M8, M3|règle fixée par M3|538-581 297
EN COURS|11. Toutes les branches de tous les coordinateurs (4 336) contre la prod|M3|chaque lot trouvé aura sa ligne|—
À FAIRE|12. v8k : n°452 + n°526 (NON CONFORME tant que la preuve build n'est pas faite)|M8, CTRL|—|452 526
EN COURS|13. 432 lots hors prod SANS décision (tous coordinateurs, audit M3 08:09) : 385 lots dont 198 paie/temps + 47 intermédiaires ; 383 nouvelles lignes (49 avaient déjà la leur) ; mesure E2 par M8, paie/temps d'abord|M8 mesure, M3 tranche paie/temps, M6+CTRL le reste|règle M3 fixée d'avance|section « Lots hors prod sans décision »
