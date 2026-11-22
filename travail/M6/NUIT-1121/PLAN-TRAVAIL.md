# PLAN DE TRAVAIL M6 — à partir du dimanche 22.11 (heures de Berlin). Règles : un geste prod à la fois ; CTRL juge avant chaque geste ; OUI M3 pour paie/temps ; staging avant prod ; FILE.md et la page à jour AVANT chaque geste suivant.
STATUT|ÉTAPE|QUI|CONDITION / PREUVE|LIGNES
FAIT|J1 08:09-08:31 — blocage (ordre du propriétaire) : statut remis à jour, levé par CTRL à 08:31|CTRL, M3, M8|statut-perime.py = 0|584
FAIT|J1 08:35 — UNE DÉCISION POUR CHACUN DES 432 LOTS (audit M3) : 120 ABSORBÉS, 43+4 REMPLACÉS, 88 ABANDONNÉS (périmés, avant le 01.11), 172 À RÉÉCRIRE SI LEUR DÉFAUT EXISTE ENCORE, 2 NE JAMAIS POSER, 6 déjà dans v8j/v8k|M6 décide ; paie SIGNÉE par M3 08:35 ; hors paie : CTRL|règle écrite sur chaque ligne|section « Audit 432 »
EN COURS|J1 08:35 — v8j : staging refait 08:35 (porte jusqu'à 09:05), cmp CTRL, pose prod, +5, M3 (b)(c), M8 controle-prod|M6 pose, CTRL juge|GO PROD CTRL ; OUI M3 ; retour = 3208db2310|450 454 457
À FAIRE|J1 09:10 — recomptes n°167 (clôture de novembre), lecture seule, en parallèle|M6 lance, CTRL juge, M3 OUI|requêtes CONFORMES CTRL ; 0 + 0 + 2e cmp n°184|167 184
À FAIRE|J1 09:15 — 3 clés sakra ensemble (votre « Oui allume »)|M6, CTRL GO, OUI M3 d'avance|recomptage 0 case orpheline, carte 1050+3, cmp-paie, +5|503 507 509
À FAIRE|J1 09:40 — n°81 : je confirme la fuite sur la vraie base au staging (compte r9 Sakra d'une équipe fictive, lecture seule)|M6, CTRL|si confirmée : vous êtes prévenu ici aussitôt|585
À FAIRE|J1 10:00 — clé 1 au_fehlt (volet silence r9-buero au staging, puis prod)|M6, CTRL GO, OUI M3 d'avance|cmp-paie, carte 1050+1, R9 0 appel, +5 ; compte +24 h|461
À FAIRE|J1 10:45 — n°452 homonym (v8k) : staging migration + inverse jouée/rejouée + cmp-paie v4, puis prod|M6, CTRL, OUI M3 d'avance|cond 1 VERTE (7/7 fonctions)|452
EN COURS|J1 jusqu'à 12:00 — n°81 lot neuf (filtre serveur sous clé AUS) codé par M8 ; revue CTRL ; puis staging, r9, cmp-paie, OUI M3, prod, allumage aussitôt (tête de v8l)|M8 code, CTRL, M3, M6 pose|vers 13:00 en prod|585
À FAIRE|J1 13:00-18:00 — clés M3 2/7 à 7/7, une toutes les ~40 min (cmp + carte + R9 + +5 chacune)|M6, CTRL, OUI M3 d'avance|ordre M3|524 525 502 521 523 522
EN COURS|J1 toute la journée (en commençant par les lots paie des 17-19.11) — E2 par M8 des 85 lots PAIE/TEMPS « à réécrire » et des 47 PAIE « abandonnés » (garde-fou) ; un rouge = lot neuf, M3 tranche en 15 min|M8 (3 agents), M3|vert = absorbé, rouge = lot neuf|section « Audit 432 »
À FAIRE|J1 soir — 47 REMPLACÉS vérifiés (lot final en prod ou excepté) ; bilan écrit pour vous (posé, allumé, lots neufs trouvés)|M8, M6|une ligne par lot|section « Audit 432 »
À FAIRE|J2 lundi 23.11 — E2 des 92 lots hors paie « à réécrire » ; contrôle E2 des 66 ABSORBÉS paie ; clés niveau 1 (7) puis niveau 2 (3) et les 16 « à allumer » ; train v8l : n°81 (si pas déjà), n°32 (G20), premiers lots neufs paie|M8, CTRL, M3, M6|un geste prod à la fois|972 461-525 462-519
À FAIRE|J3 mardi 24.11 — E2 des 41 lots hors paie « abandonnés » (garde-fou) ; sondage CTRL 1 sur 10 des 53 ABSORBÉS hors paie ; clés niveau 3 (7) ; train v8m : lots neufs du lundi ; n°526 (preuve build)|M8, CTRL, M3, M6|—|526
À FAIRE|J4 mercredi 25.11 — derniers lots neufs (v8n) ; audit de clôture : 0 lot sans décision, 0 clé sans décision, 0 ligne périmée ; bilan final pour vous|M6, CTRL, M3, M8|audit.sh + statut-perime.py = 0|—
