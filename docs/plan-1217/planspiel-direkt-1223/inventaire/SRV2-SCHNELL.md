# SRV2-SCHNELL : tableau des lenteurs

Branches `c4/app-srv-schnell-1223` (1 à 17, en production) et `c4/app-srv-schnell2-1223` (18 à 26). Mesures sur PostgreSQL 17.6 local, monde inventé. « FAIT » = corrigé et égal au banc, à poser par COORD2.

| # | Lenteur | Correction | Preuve (ms) | État |
|---|---|---|---|---|
| 1 | La carte des clés est décompressée à chaque clé lue | Migration 620000 | 500 lectures : 79 → 4,5 | FAIT |
| 2 | La décision de lecture refait son plan à chaque ligne | 621000 | `app_state` 20 clés : 24 → 6 | FAIT |
| 3 | `kv_zeilen_lesen` lit tout deux fois | 622000 | 20 clés : 44 à 55 → 19 | FAIT |
| 4 | `zwilling_fakten_melden` écrit fait par fait | 623000 | 150 faits : 264 → 30 | FAIT |
| 5 | Journal et profils du Zwilling refont leur plan | 624000 | Journal, 1 000 lignes : 120 → 14 | FAIT |
| 6 | `plan_wochen_lesen` | Rien à gagner dans le calcul (7 à 25 ms) ; l'attente baisse avec 1 à 5 | sous charge, 95 % : 514 → 280 | FAIT |
| 7 | `netz_zwilling_verlauf` : chaque verdict gardé dans un réglage à lui, reparcouru à chaque sortie de fonction | 625000 : 256 cases. Le verdict (paie) n'est pas touché | 987 → 662 | FAIT ; encore lent |
| 8 | `netz_automatik_heute` refait le plan de petites fonctions 1 100 fois | 626000 | 151 → 87 | FAIT |
| 9 | `kv_zeilen_lesen` pour les documents | Part de 622000 faite | 202 → 119 | MANQUE |
| 10 | `zwilling_autonomie_lesen` | | 75 → 73 | MANQUE |
| 11 | `kv_tabellen_lesen` pour un Mitarbeiter | | environ 75 | MANQUE |
| 12 | `netz_eskalation_lesen`, `zwilling_regler_lesen` | Part de 1 et 2 faite | 81 → 62 et 62 → 43 | MANQUE |
| 13 | 95 % sous 300 ms pour tous les appels sous charge | | 2 114 → 430 (dernier essai) | MANQUE |
| 14 | `netz_dossier_profil_lesen` calcule chaque dossier deux fois | 628000 | 265 dossiers inventés : 1 407 → 347 | FAIT |
| 15 | `tagesbericht_netz_ereignisse_plan` : 15 000 appels de petites fonctions | Essayé (138 → 80), abandonné : il retirait le `search_path` vide que des bancs exigent | 138 | MANQUE |
| 16 | `planspiel_fassung_platz` relit les rôles à chaque ligne des droits (trouvé par Z5-SERVER) | 629000 | 330 → 2,5 | FAIT |
| 17 | `zwilling_regler_lesen` décode la liste des tâches 53 fois | 630000 | 216 → 43 | FAIT |
| 18 | La Lage lit le serveur 53 à 63 fois par ouverture (téléphone) | 632000 + clé `josan:oeffnung_buendel_1223` | 31 à 38 lectures ; première ligne 190 à 390 ms plus tôt | FAIT ; attend la branche de S5 |
| 19 | 403 de `netz_cockpit_teil` (QM, LN-Manager) | 631000 + clé `fix:403_cockpit_1223` | banc, 15 profils | FAIT |
| 20 | 403 de `tagesbericht_vertretungsplan` | Déjà corrigé par SRV1 | plus reproduit, 15 profils | FAIT (SRV1) |
| 21 | `verlauf_gezielt` ralentit quand le journal grossit | 633000 | 200 000 lignes : 318 à 766 → 39 à 100 | FAIT |
| 22 | Une photo de sauvegarde complète recopierait tous les fichiers | Clé `sicherung:ohne_dateien_1223`, précaution | en production, aucune photo complète aujourd'hui (M3) : **ce n'est pas la cause des 202 Mo** | PRÊT, peut rester éteint |
| 23 | Les droits sont relus par les moteurs d'arrière-plan | Clé `zwilling:rechte_geliehen_1223` ; patch de deux lignes pour le Planspiel | 3 lectures de moins par ouverture ; temps d'affichage pareil | FAIT pour le Zwilling ; patch à COORD2 |
| 24 | 40 personnes qui rouvrent sans arrêt : la lecture groupée n'aide pas | | 1 451 → 1 524 | MANQUE |
| 25 | `app_state` : 148 Mo sur 202 sont des fichiers, écrits aussi dans le stockage (`dateien_file` = « dual ») | Trois pas dans la fiche ; d'abord `SRV2-SCHNELL-magasin-2.sql` | environ 60 Mo de plus par mois | CAUSE TROUVÉE ; nombres de COORD2, puis décision du Chef |
| 26 | Purge des avis lus de plus de 90 jours, clé `notifications:purge_gelesen_1216` | Efface des données : décision du Chef | les avis ne ralentissent aucun appel mesuré | DÉCISION |
| 27 | « Zur Kenntnis genommen » refusé (403) pour neuf sortes d'alertes (R16) | 634000 | rouge puis vert, 16 comptes | FAIT, à poser |
| 28 | « Meine Signale » appelle une fonction absente (404, R22) | 635000, la migration oubliée de compte 3 | banc | FAIT, à poser |
| 29 | « Ich komme » retiré : la cloche reste chez le conducteur | Rien : l'auteur la retire déjà par la porte de production | banc `ich-komme-zurueck` | PAS UN DÉFAUT |
| 30 | QM-Übersicht : deux lignes pour un même Nachweis | Fait par A2-TERRAIN à l'affichage (f1ce18bfe12) | 14 → 12 cas | FAIT (A2) |
| 31 | Leitwerk : des lectures rapides attendent 2 s derrière le journal et trois grosses fonctions | Cause mesurée au banc ; journal : lot de K7 ; grosses fonctions : 32 et 33 | fiche `prets/SRV2-SCHNELL-3.md` | CAUSE TROUVÉE |
| 32 | `netz_zwilling_verlauf` rejuge 3 200 protections à chaque demande (suite de 7 et 12) | 636000 | 990 → 380 ; `netz_eskalation_lesen` 133 → 58 | FAIT ; tests voisins : aucun rouge neuf |
| 33 | `netz_dossier_profil_lesen` rejuge « étape Lohn » pour chaque dossier (suite de 14) | 638000 | 530 → environ 300 | FAIT ; tests voisins : aucun rouge neuf |
| 34 | `app_state` : les fichiers (suite de 25) | 637000 + clé `dateien:zeiger_1223` + script, avec retour | banc 6/6 | ÉCRIT ; d'abord compter, puis `dateien_file` = `storage` |
| 35 | `planbar_medizinisch` dépasse le délai (Einsatzleitung, Lohn) | 639000 + paquets de 500 dans l'app | 2 000 questions : 3 à 5 s → 0,1 s | FAIT |
| 36 | `verlauf_seite_brut` relit tout le journal à chaque page | 663000 | une page de la Chefin : environ 87 → 18 ms | FAIT ; droits du journal : au Chef (fiche `prets/SRV2-SCHNELL-3.md`, section 5) |
| 37 | `planspiel_fassung_platz` relit de nouveau les rôles à chaque ligne : 149000 a effacé 629000 (suite de 16) | 665000 | 345 → 3 | FAIT ; COORD2 vérifie d'abord la production |
| 38 | Lectures groupées du Mitarbeiter : 122 et 160 ms en moyenne | 640000 et 641000 (C2) déjà en production ; mesurer une heure | 331 → 226 au banc | ATTEND LA MESURE |
| 39 | Corrections effacées par une migration plus récente, tout le dépôt | 665000, 678000 (P1), ordre d'une base neuve | aucun droit, masque ou montant perdu | FAIT ; COORD2 : `prets/SRV2-SCHNELL-empreintes.sql` pour la production |
| 40 | `planspiel_fassung` et `netz_zwilling_verlauf` coupées après 8 s | 665000 ; 636000 déjà posée | lire à 16 : 2,1 → 0,2 s au pire | FAIT au banc ; 665000 à poser |
| 41 | Ville : catalogue et autonomie relus en entier à chaque ouverture | 667000 + `buendel.js`, `geraetTeile1224.js` | 1 190 ko → 4 ko dès la deuxième ouverture | FAIT au banc ; à poser |
| 42 | Ville : `planspiel_lese_sicht_1223` demandée deux fois | `vorrat.gen.js`, onze clés manquaient ; banc `sicht-einmal-1224` | 2 → 1 | FAIT au banc |
| 43 | `tagesbericht_vertretungsplan`, 476 appels | 668000 | 35 → 10 ms, même réponse au caractère | FAIT au banc ; à poser |
| 44 | `zwilling_autonomie_lesen`, 1 535 appels | 669000 | 95 → 78 ms | FAIT au banc ; à poser |
| 45 | 666000 et 678000, deux fois la même réparation | 666000 retirée | 678000 (P1) reste | FAIT |
| 46 | Première ouverture de la Ville : catalogue rapporté 1,19 Mo | 667000 et `teileVorab.js` | 1 190 → 4 ko quand l'appareil les a | 667000 en production ; l'écran chez Z1 |
| 47 | App du Mitarbeiter : 452 fois « qui es-tu ? » | 670000 | voir 48 | posée dans les deux bases (COORD4) |
| 48 | App du Mitarbeiter : chaque semaine calculée deux fois | 671000 | avec 670000 : 418 → 130 ms | posée dans les deux bases (COORD4) : 380 à 530 → 83 à 141 ms |
| 49 | Relais des mails : 8 Mo de fiches ouverts à chaque passage | 20261224001000 | 76 → 18 ms | FAIT, en production : 99 → 26 ms (COORD4) |
| 50 | Où passe le temps AUJOURD'HUI en production | `prets/SRV2-SCHNELL-jour.sql` | | FAIT, fiche sections 19 et 20 |
| 51 | 30 fonctions de la production absentes d'une base neuve | 13 fichiers, `c4/h98-prod-gleich-1224` | 4 811 empreintes égales, plus rien ne manque | FAIT au banc ; rien à poser en production |
| 52 | Colonnes, contraintes, index : pareils ? | `prets/SRV2-SCHNELL-empreintes-tables.sql` | | FAIT : écarts expliqués, 20261224001300 pour les index |
| 53 | Ouverture de la Ville : `planspiel_lese_sicht_1223` juge 2 001 lignes du Verlauf pour dire « offen » | 20261224001100, `c4/h98-schnell-3-1224` | environ 100 → 65 ms (Geschäftsführung), 15 profils × 634 tables : même réponse | FAIT, en production depuis 06:37 : 934 → 870 ms (COORD4) |
| 54 | Droits de la Ville : la valeur de 91 clés lue pour dire « offen » | 20261224001200, après 1100 | 65 → 48 ms | FAIT au banc ; voisins en attente |
| 55 | `tagesbericht_team` : le droit demandé pour chaque jour écrit | 20261224001400 | 68 → 10 ms | FAIT au banc ; voisins en attente |
| 56 | `planspiel_zeit_lesen_1223` : le droit demandé pour chaque demande de plein | 20261224001500 | environ 400 → 49 ms | FAIT au banc ; voisins en attente |
| 57 | `zwilling_stufe5_lesen` : seuil cherché pour tout le catalogue | 20261224001600 | environ 45 → 25 ms | FAIT au banc ; voisins en attente |
| 58 | `plan_wochen_lesen` demandé trois fois, semaines qui se recouvrent | côté app | 316 → 139 ms possibles | CHEZ Z1 |
| 59 | `zwilling_auftrag_ja` : état lu avant le droit (PT409 au lieu de 42501) | 20261224001700 | aucun gain de temps, une réponse plus juste | VERTE, DANS LA FILE |
| 60 | Prévision seulement après trois semaines | 20261224003000 (COORD2, posée) | l'app suit : c4/lot-prognose-3000-1224 | VOISINS EN COURS |
| 61 | `zwilling_entscheidung_phase_notieren` : première étape non vérifiée | 20261224001900 | une étape impossible est refusée | POSÉE 08:30 |
| 62 | Planspiel, Regler : « Rückgängig » efface un objectif standard | app seule | la valeur standard revient | VERTE, DANS LA FILE |
| 63 | `planspiel_lese_sicht_1223` : 3,4 s relevées par COORD2 | sonde de production | vraie liste de l'app : 148 ms direction, 525 ms Einsatzleiter | PAS UN DÉFAUT DE L'APP |
| 64 | Stockage de fichiers muet : 30 s d'attente puis une erreur, à la lecture et à l'enregistrement | app seule | la base prend le relais après 5 à 6 s ; l'enregistrement attend 10 s au plus | VERTE, DANS LA FILE |

**Vérifié, pas un défaut :** au banc, un Mitarbeiter recevait `state:dokumente` en entier. Cela vient du monde inventé, où les portes (`app_state_c15_schalter`) sont ouvertes. Portes fermées : aucun document. La lecture pour COORD2 demande maintenant l'état des portes en production.
