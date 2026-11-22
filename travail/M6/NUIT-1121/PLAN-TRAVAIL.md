# PLAN DE TRAVAIL M6 (heures de Berlin)
STATUT|ÉTAPE|QUI|CONDITION / PREUVE|LIGNES
FAIT|Stratégie validée par vous (08:5x) : je suis débloqué et je suis ce plan pas à pas.|Vous|votre OK|973
FAIT|J1 08:35 : une décision pour chacun des 432 lots de l'audit. Paie signée par M3.|M6, M3, CTRL|une décision par ligne|Audit
FAIT|J1 : v8j EN PROD 07:52Z (08:52 Berlin), version 0751b8d4 ; cmp prod CTRL 140/140, +5 VERT, (b)+(c) M3, controle-prod M8 VERT. Puis sakra ×3, au_fehlt, n°81, n°452 (ordre CTRL/M3) (n°450, 454, 457). CTRL a déjà comparé le staging : identique 140/140. Staging refait si la porte a expiré.|M6, CTRL|retour = 3208db2310|450 454 457
FAIT|J1 : sakra ×3 EN PROD 08:11Z (09:11 Berlin), +5 VERT, cmp-paie après IDENTIQUE — recomptage 08:01Z : 0 case Sakra orpheline, 12 vieilles cases sans fiche (KW41-44, abgerechnet), 0 en cours ou à venir ; cmp-paie avec les 3 clés IDENTIQUE (08:04Z). Attend controle-prod M8 de v8j|M6, M8, M3|controle-prod M8 vert|503,507,509
EN COURS|HOTFIX J1 : Kontingent mois (M3.smart) — CTRL À REPRENDRE 08:32Z (2 rouges de forme) ; dès la nouvelle tête : revue CTRL, staging + inverse, cmp, prod + clé an, +5. Pendant l'attente : au_fehlt au staging (lecture et R9 silence), sans geste prod|M6|RENDU + CTRL + M3|981
À FAIRE|J1 +30 min : contrôle à +5 min de v8j. M3 relit la paie, M8 contrôle la prod.|M6, M3, M8|carte 1050|450
À FAIRE|J1 en parallèle : les 2 recomptes de clôture de novembre (lecture seule).|M6, CTRL, M3|0 + 0 = OUI M3|167
À FAIRE|J1 +1 h : les 3 clés sakra ensemble (votre « Oui allume »).|M6, CTRL, M3|0 case orpheline, +5|503 507 509
À FAIRE|J1 +1 h 30 : n°81, je vérifie la fuite Sakra sur la vraie base (staging, lecture seule).|M6, CTRL|vous êtes prévenu ici|585
À FAIRE|J1 +2 h : clé 1 de M3 (rappels d'absence).|M6, CTRL, M3|silence staging, +5|461
À FAIRE|J1 +3 h : n°452 homonymes (v8k) : staging de la migration, retour testé, puis prod (n°81 passe avant s'il est prêt).|M6, CTRL, M3|7/7 fonctions identiques (fait)|452
EN COURS|AUJOURD'HUI (ordre propriétaire 08:38Z) : 229 + w477 — mesure E2 avant 12:00Z (M8 part 1, M3 part 2, M8/M3.smart part 3), lots neufs codés aussitôt ; TRAINS de pose à 11:00Z, 13:00Z, 15:00Z, 17:00Z, 19:00Z (cmp-paie avant/après)|M8, M3, M6|liste M8 08:50Z|989
EN COURS|AUJOURD'HUI (« Corrige tt », M8) : k11, werksReset, LN-Dossier, toasts Rueckweg, n°559, G20, grundId — en code chez M8, pose par les trains|M8|RENDU par lot|988
PRÊT À CODER|J1 après hotfix + au_fehlt, AVANT n°81 : k11 (n°987) — 71 avis à ziel partiel mesurés en prod ; M8 code (clé AUS), CTRL revoit, OUI M3|M8, CTRL, M3|RENDU M8|987
EN COURS|J1 vers 13:00 : correctif n°81 (fuite Sakra) codé par M8, puis staging, contrôle, prod, allumage.|M8, CTRL, M3, M6|filtre serveur sous clé|585
À FAIRE|J1 13:00 à 18:00 : clés 2 à 7 de M3, une toutes les 40 minutes.|M6, CTRL, M3|cmp paie + +5 chacune|521-525 502
EN COURS|J1 avant 10:30 : CTRL lit les lignes absentes des 120 absorbés (M3 la paie : 19 sans ligne paie absente, 47 à relire). Toute la journée : M8 rejoue les bancs des 85 lots paie « à réécrire » et des 47 lots paie « à réécrire, code périmé », en commençant par les 17 à 19.11.|M8, M3|vert = en prod ; rouge = lot neuf|Audit
À FAIRE|J1 soir : vérification des 47 « couverts » ; bilan écrit pour vous.|M8, M6|une ligne par lot|Audit
À FAIRE|aujourd'hui lundi : les 92 lots hors paie à réécrire si défaut ; contrôle des 66 absorbés paie ; clés des niveaux 1 et 2 et les 16 à allumer ; train v8l (n°81 si pas fait, n°32 G20, lots neufs paie) ; réintégrations n°20, 100, 256, 600.|M8, CTRL, M3, M6|un geste à la fois|972
À FAIRE|aujourd'hui mardi : les 41 lots hors paie au code périmé ; sondage CTRL d'1 absorbé sur 10 ; clés du niveau 3 ; train v8m ; n°526 ; réintégration n°581.|M8, CTRL, M3, M6|—|526 581
À FAIRE|J4 mercredi : derniers lots neufs (v8n) ; contrôle final : 0 lot sans décision, 0 clé sans décision, 0 ligne périmée ; bilan final pour vous.|tous|audit = 0|—
