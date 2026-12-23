# Toutes les demandes du Chef (liste maîtresse) · tenue par C2-REGISTRE, commencée par COORD2 le 23.12., 13:20 ; vérifiée ligne par ligne par C2-REGISTRE le 23.12., 13:40

Le Chef, 23.12., 13:09 : « Rappelle-toi de tout ce que je t'ai demandé de faire. Je ne veux pas que tu oublies une de mes demandes. Toutes mes demandes doivent être traitées. »

États : **EN PROD** (vérifié en production) · **EN PROD ?** (posé, preuve à refaire) · **PRÊT** (à poser) · **EN TRAVAIL** · **À FAIRE** · **PERMANENT** (ordre qui vaut toujours).
La colonne « Preuve » se remplit par C2-REGISTRE : version, clé, fichier ou fiche. Une ligne sans preuve n'est pas finie.

**19:35, C2-REGISTRE :** tous les lots du compte 2 sont réunis dans h97b (`c2/rattrapage-1223` @ 52cabbff3fd). Ce qui est noté ici EN TRAVAIL pour une fenêtre du compte 2 est donc PRÊT, pas encore en production ; ni app montée ni téléphone joués sur cette version.

## A. Le Planspiel

| N° | Demande | État | Qui | Prochaine étape | Preuve |
|---|---|---|---|---|---|
| A1 | La ville reste, on la complète ; rien retiré, jamais recommencé à zéro | PERMANENT | tous |  | ordre permanent ; `../compte2/EXIGENCES-CHEF-1221.md` |
| A2 | Intérieurs = dessins d'un vrai bâtiment avec les vraies données, jamais des listes ; véhicules et matériel dedans | EN PROD ? | C2-PLAN-ABNAHME | contrôler les 15 maisons ; D10 à D16 chez C2-NICHT-GELESEN | 24 maisons, 144 pièces ouvertes sans erreur sur h96c (`prets/C4-ABNAHME-3.md`) ; pas rejoué sur h96g ; phrases fausses D10, D12, D15 encore là |
| A3 | Toutes les fonctionnalités de la V1 et de la V2 du concept | EN TRAVAIL | C2-REGISTRE | **L5, L6, L11, L12, L15, L17 : PERSONNE** ; les réglages essayés dans la panne, répondre aux propositions : PERSONNE | matrice relue : 21 lots, 9 en prod, 2 prêts (clés), 10 pas faits (détail A3-…) |
| A4 | Neuf moteurs complets : simulation inversée, faisabilité globale, propagation des conséquences, optimisation automatique, résilience, prévision dans le temps, jumeau économique, mémoire des décisions, autopilote | EN TRAVAIL | SEITE (COORD2), C2-PLAN-ABNAHME | mettre la page réunie dans la prochaine version | les 9 moteurs sont en prod avec leur écran (`planspiel:fassung_1223`) ; la correction de la revue 05 n'est ni en prod ni dans h96h (`public/` identique, vérifié) |
| A5 | Signaux et Abläufe : l'état d'aujourd'hui de l'app, pas l'ancien (53 Abläufe) | EN PROD | C2-REGISTRE | rien | les 53 modèles sont calculés depuis l'app en direct : `planspielFassung/direkt/teile/ablaeufe.js` (309f79cdf0e) ; catalogue 700 ou 705 : `ablaufBauen.js` |
| A6 | Les deux grands audits du Chef (389 et 887 lignes, 22 pages) : chaque point couvert, avec sa fenêtre | EN TRAVAIL | C2-REGISTRE | rejouer les épreuves sur la page réunie : C2-PLAN-ABNAHME ; audit de 887 lignes : **22 points avec un reste que PERSONNE ne fait** ; audit de 389 lignes : **54 points ont un reste que PERSONNE ne fait** | audit de 389 lignes : 140 points lus, 25 en prod, 75 en prod à revoir à l'écran, 12 prêts, 8 en travail, 20 à faire (détail AU-…). Audit de 887 lignes : texte sur le bus depuis 13:33 (`compte2/AUDIT-CHEF-887-1222.md`), tableau `AUDIT-887-TABLEAU-1223.md` : 109 points, 40 en prod, 46 en prod à revoir à l'écran, 10 à faire |
| A7 | L'animation comme dans sa maquette ; tous les bâtiments, 15 profils, toutes les Baustellen, tous les Mitarbeiter ; légende | EN PROD ? | C2-PLAN-ABNAHME | recette | animation, légende et 17 profils dans la page servie ; pas comparé à la maquette |
| A8 | Vraies données partout, rien de fictif, rien d'anonymisé | EN PROD | COORD2 |  | lecture directe depuis h96 (06:05) |
| A9 | Tout en allemand dans la page et l'app | EN TRAVAIL | C2-NICHT-GELESEN | mots techniques et une centaine de titres d'étapes maladroits : **PERSONNE** | aucun mot français trouvé dans la page ; restent « Live », « Cockpit » et des mots techniques (Rechenkern, Ausgangsplan, Datenstrom…) |
| A10 | Tout s'actualise en temps réel | EN PROD | C2-PLAN-BILD | mesurer après chaque pose | 4,7 à 5,7 s (h96d) |
| A11 | Audit V2 du 22.12. et deuxième revue : tout corrigé, plus rien de partiel | EN TRAVAIL | C2-PLAN-ABNAHME | rejouer ces lignes : **PERSONNE** (la recette d'aujourd'hui porte sur la revue 05) | 129 lignes de la recette du 22.12. encore sans verdict (`../compte2/ABNAHME-PLAN-1222.md`) |
| A12 | Audit V2 consolidé du 23.12. (revue 05) : tout corrigé ; puis la liste point par point avec la preuve au Chef | EN TRAVAIL | SEITE, A5-AUTO, C2-PLAN-ABNAHME | **poser la page réunie : elle n'est ni dans h96i ni dans h97** ; la jouer à l'écran ; puis la liste au Chef | `AUDIT-REVUE05-TABLEAU-1223.md` : 17 points, 1 en production, 15 prêts dans la page réunie (133ccfa2fe6), 1 à faire |
| A13 | Vollbild ; meilleure répartition de l'image dans l'écran | EN PROD | COORD2 |  | h96 |
| A14 | « Ça ne dit rien », « des chiffres dont on ne comprend aucun sens », « médiocre », « comme un jeu vidéo » : la page doit aider pour de vrai | EN TRAVAIL | C2-NICHT-GELESEN, SEITE | chaque nombre dit quoi, d'où, quand, ou part | mots et nombres : `prets/C2-NICHT-GELESEN.md` |
| A15 | Ouvrir la production avec le compte test, regarder comme lui | PERMANENT | COORD2, C2-PLAN-ABNAHME | après chaque pose | ordre permanent |
| A16 | Très lent, au téléphone et à l'ordinateur ; bugs et erreurs serveur en changeant d'onglet | EN TRAVAIL | C2-PLAN-BILD | h96f en prod (écran bloqué 22,1 → 0,9 s) ; la suite est dans h97 | h96f en prod à 12:13 ; reste mesuré au banc seulement |
| A17 | « Übernehmen » : ce qui est choisi dans la ville se fait vraiment dans l'app | PRÊT | COORD2 | allumer les deux premières ; le Stopp après 205000 à 213000 de Z5 | `planspiel:fassung_geste_1223`, `fassung_einstellen_1223`, `fassung_stopp_1223` absentes de la production (12:51) ; décidées oui (`ENTSCHIEDEN-C2-1223.md`) |
| A18 | Chaque profil son jumeau et son Regelkreis | EN TRAVAIL | C2-PROFILE13 | ouvrir aux 13 autres profils (fenêtre ouverte à 13:50) | la nouvelle page s'ouvre seulement pour chefin et master (`planspiel1215/host/schalter.js` l.12) ; essayée au banc pour 15 profils (`prets/K12.md`, 352/352) |
| A19 | « An 263 Stellen geht es nicht weiter, 1934 warten » : pourquoi, réparer, mieux brancher, trouver les trous, que ça ne revienne pas | EN TRAVAIL | C2-BLOCKADEN, STAU | `BLOCKADEN-263-1223.md` | `BLOCKADEN-263-1223.md`, version 2 |
| A20 | Images avant / après au Chef | À FAIRE | COORD2 | après la pose de la page réunie | aucun envoi trouvé |
| A21 | C'est lui qui valide, seulement s'il est satisfait | PERMANENT | tous |  | ordre permanent |
| A22 | « Trop moche » (le mur de dates du Verlauf) ; le CSS du Planspiel plus premium, tous les menus retravaillés (23.12., 13:42) | EN TRAVAIL | C2-PREMIUM-GRUND, -MENUES, -MODI, -TELEFON | quatre fenêtres, puis la page dans la version ; mêmes mesures dans l'app : compte 4 | `PREMIUM.md` ; premier lot cc654703e36 (14:13) ; rien en production |

## B. L'app

| N° | Demande | État | Qui | Prochaine étape | Preuve |
|---|---|---|---|---|---|
| B1 | Zwilling-Steuerung, Mein digitaler Zwilling, Entscheidungen, Abläufe : refaits à fond, écran, serveur, CSS, selon le nouveau Planspiel | EN TRAVAIL | compte 4 (Z0 à Z5) | dedans, sans fenêtre : écrans V2 du Zwilling pas relus, « Entscheidung anlegen » invisible, Abläufe pour les autres profils | tête `c4/zwilling-smart-tete-1223`, pas encore jugée BON ; `zwilling:nach_planspiel_1223` absente en prod |
| B2 | Smart et Josan-Assistent à 100 %, joints au jumeau | EN TRAVAIL | compte 4 (S1 à S7) | sans fenêtre : phrases libres, 8 profils incomplets, restes de S6 et S7 | 107 questions sur 107 derrière `josan:zwilling_eins_1223`, éteinte ; phrases libres 59/91, 71/100, 24/50 |
| B3 | Bandeau « Quelle fehlt » à l'ouverture | EN PROD ? | COORD2, K7 | regarder à froid avec le compte test ; environ 15 s de bandeau au retour du réseau : **PERSONNE** | cause corrigée (308135888ed), en prod depuis h96d ; jamais mesurée en production |
| B4 | Module Projekt : audit en profondeur, corrigé à 100 % | PRÊT | compte 4 (P1 à P3) | tête « app entière » BON, puis pose ; cinq restes de P1 sans fenêtre (détail B4) | P1 : 41 trouvés, 34 corrigés ; P2 : 75 sur 76 ; rien de P1 à P3 n'est encore en prod |
| B5 | Module Lohn : audit en profondeur, corrigé à 100 % | PRÊT | compte 4 (P7) | COORD2 : nombre de cas déjà payés, pose, clés ; vrais clics et 3 questions : **PERSONNE** | P7 : 30 trouvés, 29 corrigés ; aucune clé `lohn:…_1223` en prod |
| B6 | Automatisation des projets | PRÊT | compte 4 (P3) | migrations 205000, 421000, 422000, 423000 (jamais 420000), puis la clé | P3 : 18 sur 18 ; `c4/app-projekt-auto-1223` @ c4a45c68277 ; clé absente en prod |
| B7 | Leistungsnachweise automatiques | PRÊT | compte 4 (P4, S5) | pose avant lundi 28.12., 08:00 | P4 : 21 trouvés, 18 corrigés, 7ece663f0a6 ; migration 440000 absente, `ln-mail` du 12.12. |
| B8 | Serveur mail | PRÊT | compte 4 (P5, P6) | pose ; réglages chez l'hébergeur par le Chef (page P6) | P6 : 11 trouvés, 8 corrigés ; `admin-accounts` en prod du 18.12. |
| B9 | Audit complet de toute l'app, tous les rouges corrigés | EN TRAVAIL | compte 4 (A1 à A6), C2-ROUGES-SUITE | réunir A4 ; verdict des têtes ; suite entière | A1 32/33, A2 35/37, A3 43/44, A4 39/39 (dans aucune tête), A5 15/17, A6 35/38 |
| B10 | L'app côté Mitarbeiter : audit complet, erreurs, rouges, CSS | EN PROD (première tête) · EN TRAVAIL | compte 4 (MA-1 à MA-3, MA-TELEFON, MA-RECETTE) | lots suivants de MA-1 et MA-3 ; MA-2 doit écrire son tableau | `c4/ma-tete-1223b` @ 17775954119 en production avec h96i, 13:37, migration 560000 |
| B11 | Tout le serveur corrigé et optimisé | EN TRAVAIL | C2-VITESSE-SERVEUR, SRV2 | 630000 à refaire, 642000 ; 56 tables sans usage et 13 index en double : **PERSONNE** | 134000, 135000, 620000 à 624000 à 11:58 ; 625000, 626000, 628000, 629000, 650000, 651000 posées vers 13:15 (`prets/COORD2.md`) |
| B12 | Audit CSS en profondeur, téléphone et ordinateur | EN TRAVAIL | compte 4 (CSS-BUERO, CSS-TELEFON) | la page saute encore à 768 (Aufgaben, Koordination) : **PERSONNE**, CSS-SOCLE est fermée | lots 1 à 5 dans 309f79cdf0e ; lots 6 et 7 prêts @ 75500ebe531 |
| B13 | CSS au démarrage (« Profil wählen » sans styles) | EN PROD ? | COORD2 | revoir à froid avec le compte test (COORD2) ; poser le fichier de styles du départ, décidé oui | 6f46922b479 et de45199782f sont dans 309f79cdf0e ; pas revu à froid en production |
| B14 | Cartes à côté des boutons (Urlaub / Abwesenheit) | EN PROD (sa capture) · EN TRAVAIL (la même famille partout) | COORD2, CSS-BUERO | huit endroits nommés, garde-fou, scènes pleines : CSS-BUERO | h96g 12:49, 12 essais, image envoyée |
| B15 | Hotfix : plus de dessin dans « Mein digitaler Zwilling » du Mitarbeiter, le texte suffit | EN PROD | COORD2 | regarder sur un vrai téléphone | h96i, 13:37 (7bed6130f5b) |
| B16 | L'app est devenue lente | EN TRAVAIL | C2-VITESSE, Z4, Z5 | poser h97 (contient h96h ; h96i ne la contient pas), allumer la clé ; mesurer en vraie production : **PERSONNE** | au banc, Lage au téléphone 15,6 à 18,2 s → 7,8 à 8,2 s avec `perf:app_tempo_1223` (éteinte) |
| B17 | Lage = page d'accueil ; moins de 3 s | EN TRAVAIL | C2-VITESSE | 6 s, puis 3 s | page d'accueil : oui (`src/lib/roles.js`, `concept:v2_erstes_bild_1219` = aus) ; moins de 3 s : non, 7,8 s au banc |

## C. Réglages, clés, droits

| N° | Demande | État | Qui | Prochaine étape | Preuve |
|---|---|---|---|---|---|
| C1 | Tous les paramètres réglés avec des valeurs standard, pour que tout tourne seul | À FAIRE | C2-EINSTELLEN | liste, staging, production | aucune liste trouvée sur le bus |
| C2 | « Est-ce que tous les paramètres / droits sont bien réglés ? » | EN TRAVAIL | RECHTE, COORD2 | poser les corrections ; les autres points un par un | `RECHTE-EINSTELLUNGEN-1223.md` : non, pas tous ; 11 défauts certains (SQL prêts, pas joués), 10 choix |
| C3 | Toutes les clés allumées, sauf les 14 qu'il veut éteintes | EN TRAVAIL | COORD2 | gestes et réglages de la ville : à allumer ; les autres avec leur lot | 4 allumées après h96i (état de 14:19) ; détail dans `CLES-ETEINTES-1223.md` |
| C4 | Trancher soi-même selon le Vorschlag ; ne se donner aucune règle | PERMANENT | tous |  | `../compte4/DECISIONS-1223.md`, `ENTSCHIEDEN-C2-1223.md` |

## D. Le système de travail

| N° | Demande | État | Qui | Prochaine étape | Preuve |
|---|---|---|---|---|---|
| D1 | Rien d'oublié : une liste de tout ce qui est fait et à venir, tenue avec l'autre compte ; tout ce qui est programmé arrive en production | EN TRAVAIL | C2-REGISTRE, COORD2 | registre après chaque pose | registre 14:35 : aucune ligne sans verdict ; 3 vrais oublis repris depuis midi (Art des Auftrags, LN effacé sans message, lits sur tout le séjour) ; 1 à reprendre (Frist par client, C2-EINSTELLEN) |
| D2 | Ce qui change va directement en production (staging, puis production) | PERMANENT | COORD2 |  | ordre permanent ; `../PROD-SHA` |
| D3 | Aucune fenêtre sans travail ; finie : nouveau travail, ou archivée et une nouvelle ouverte | PERMANENT | COORD2, COORD4 | `SUITE-C2-1223.md`, `../compte4/SUITE-1223.md` | `SUITE-C2-1223.md`, `../compte4/SUITE-1223.md` |
| D4 | Se coordonner avec l'autre compte toutes les 10 minutes ; tout partager ; COORD2 coordonne d'abord | PERMANENT | COORD2, COORD4 | `prets/COORD2.md`, `prets/COORD4.md` | `prets/COORD2.md`, `prets/COORD4.md` |
| D5 | Pas de Fable 5.2 (Opus 5.6) | PERMANENT | tous |  | ordre permanent |
| D6 | Archiver les fenêtres qui ne servent plus, dans les deux comptes | PERMANENT | COORD2, COORD4 |  | ordre permanent |
| D7 | Images envoyées complètes ; réponses en français simple | PERMANENT | COORD2 |  | ordre permanent |
| D8 | Paralléliser, pas de limites inventées | PERMANENT | tous |  | ordre permanent |

## E. Demandes qui manquaient dans cette liste (retrouvées dans les ordres des deux comptes)

93 autres demandes trouvées depuis fin octobre. La plupart sont faites ou remplacées par un ordre plus récent (détail dans `DEMANDES-CHEF-PREUVES-1223.md`). Celles qui ne sont pas finies :

| N° | Demande | État | Qui | Prochaine étape | Preuve |
|---|---|---|---|---|---|
| E1 | (oui relayé, mots du Chef non cités : garder la saisie du plan pendant une coupure de réseau) (23.12.) | PRÊT | K11, COORD2 (pose et clés) |  | clé fix:plan_funkloch_1223 absente de stand-prod.json ; c4/fix-start-wiederholt-1223 @ a5b38332920, à allumer avec start_wiederholt_1223 |
| E2 | « Est-ce que toutes les simulations sont bonnes ? » (22.12.) | EN TRAVAIL | C2-PLAN-ABNAHME (réponse au Chef : PERSONNE) |  | pas de réponse au Chef trouvée ; recette de la page réunie en cours (SUITE-C2-1223.md) |
| E3 | « il ne doit plus rester de « nicht gelesen » [là où la donnée existe] » (21.12.) | EN TRAVAIL | C2-NICHT-GELESEN |  | plusieurs lots en production (n°186 à 191) ; restent « Kosten / Entfernung nicht gelesen » et trois données sans source (SUITE-C2-1223.md) |
| E4 | « Ça vient du contrat. » (la priorité d'un poste se lit dans le contrat, jamais tapée à la main) (20.12.) | EN TRAVAIL | C2-REGISTRE | lot repris dans `c2/rattrapage-1223`, tests en cours | l'écran est là (concept:v2_vertrag_prioritaet_1220 = an), mais aucune donnée : la table projekt_auftrag (migration 20261222126000) n'est pas dans stand-prod.json ; lot c2/ps-konzept-daten-stadt-1222 @ ab884546cf6 absent de REUNION-H97.md ; l'écran dit « keine Quelle » |
| E5 | « que tout fonctionne de façon automatique jusqu'au niveau 4, jusqu'au dernier niveau même » (21.12.) | À FAIRE | **PERSONNE** | choisir une fenêtre | niveaux et plafonds réglés (clé planspiel:eingestellt_real_1221, fix:autonomie_ohne_deckel_1221 = an (stand-prod.json, 23.12.)), mais relevé du 22.12. : 243 étapes n'ont pas de chemin d'écriture sans fenêtre ouverte, dont 69 du Wochenplan (REGLAGES-ETAT-1222.md, points 2 et E3). C1 règle les valeurs, pas ces étapes. Aucune fenêtre ne les a dans les listes du 23.12. |
| E6 | (il demande si tous les rouges sont corrigés ; les chiffres ; ses mots exacts non cités) (21.12.) | EN TRAVAIL | C2-ROUGES-SUITE |  | aucun total de la suite entière donné : parts 5 à 15 et Berlin pas joués à 10:45 (prets/C2-ROUGES-SUITE.md:4). B9 dit de corriger, pas de donner le chiffre |
| E7 | « par dimension, tout ou une sélection » (choisir ce qu'on voit dans la ville) (21.12.) | EN PROD ? | C2-PLAN-ABNAHME |  | cases « Auf der Karte » dans la nouvelle page (data-eb, public/planspiel-fassung/direkt-dc3a1785.js dans 309f79cdf0e) ; le choix par sorte de flux (Vorschläge, Signale…) n'y a pas été trouvé |
| E8 | « Ça doit être pareil pour tous les autres intérieurs. » (la réalité, pas de faux « In Ordnung ») (20.12.) | EN PROD ? | C2-PLAN-ABNAHME |  | clé fix:innen_real_1220 = an (stand-prod.json, 23.12.) ; dans la nouvelle page : à contrôler avec les 15 maisons (A2) |
| E9 | « dans la simulation, peut-on aller dans le passé ou dans le futur ? » (18.12.) | EN PROD ? | C2-PLAN-ABNAHME |  | clé planspiel:zeit_1218 = an (stand-prod.json, 23.12.) ; la nouvelle page a une ligne de temps (seite/vergangen.js, teile/b3-zeit.js) : à voir en production |
| E10 | « les Baustellen varient en fonction du Kalenderwoche … je ne veux pas quelque chose de figé » (18.12.) | EN PROD ? | C2-PLAN-ABNAHME |  | clé planspiel:baustellen_1218 = an (stand-prod.json, 23.12.) ; nouvelle page : lecture directe (A10), changement de semaine à voir en production |
| E11 | « Sur le Planspiel, on doit pouvoir régler tout le système, tout le moteur également. » (17.12.) | EN PROD ? | COORD2, avec A17 |  | clé planspiel:pupitre_motor_1217, planspiel:pupitre_regeln_1217 = an (stand-prod.json, 23.12.) dans l'ancienne ville ; dans la nouvelle page, planspiel:fassung_einstellen_1223 n'est pas allumée (voir A17) |
| E12 | « quand on paramètre, ça doit fonctionner, même la paie » (tous les Abläufe reliés) (17.12.) | À FAIRE | **PERSONNE** | choisir une fenêtre | neuf domaines allumés ; vernetzung:wirkung_projekte_1217 va être allumée (B6) ; vernetzung:wirkung_lohn_1217 absente de stand-prod.json et non tranchée dans DECISIONS-1223.md ni ENTSCHIEDEN-C2-1223.md. L'ordre 3 (COORD2) dit « rien sans le oui du Chef », alors que cet ordre inclut la paie |
| E13 | « 99+ c'est énorme… ils doivent recevoir ce qui est vraiment nécessaire » (cloche GF, Teamleiter, Admin) (08.12.) | EN PROD ? | C2-BLOCKADEN (avec A19) |  | clé glocke:noetig_1208 = an (stand-prod.json, 23.12.) ; mais 1 546 messages de la cloche encore ouverts le 23.12. (BLOCKADEN-263-1223.md) |
| E14 | « le Tagesbericht du jour doit être rapidement disponible… ne doit pas trop souffrir » (27.11.) | EN PROD ? | MA-2 |  | clé tagesbericht:design = an (stand-prod.json, 23.12.) ; la vitesse au téléphone est à mesurer (ORDRE-CHEF-MITARBEITER-1223.md) |
| E15 | « toute l'app doit pouvoir être utilisable sur un iPhone et Android » (11.2026) | EN TRAVAIL | MA-TELEFON (vrai iPhone : PERSONNE) |  | B10 et B12 mesurent des largeurs dans Chromium ; aucun essai sur un vrai iPhone (inventaire/TOTAL-APP-1223.md:133, « pas essayé ») ; MA-TELEFON a « installation et vieux téléphones » |
| E16 | « quand quelque chose est erledigt la cloche ne s update pas » (23.11.) | EN PROD ? | C2-BLOCKADEN |  | clé glocke:frisch_1123 = an (stand-prod.json, 23.12.) ; relevé du 23.12. : rien ne ferme un message quand la chose est réglée ailleurs (BLOCKADEN-263-1223.md) |
| E17 | « le compte approprié doit recevoir la notification » (18.11.) | EN PROD ? | C2-BLOCKADEN |  | clé fuhrpark:glocke_ohne_uebergabe_1124 = an (stand-prod.json, 23.12.) pour un cas ; 60 messages en retard adressés à des profils sans compte principal (BLOCKADEN-263-1223.md, point 4) |
| E18 | « Le LN vorbereitet par l'application, c'est uniquement sur commande » (12.11.) | EN TRAVAIL | P4-LN-AUTO, C2-NICHT-GELESEN |  | clé ln:vorbereitet_nur_auf_wunsch = an (stand-prod.json, 23.12.) ; mais 7 pièces nées seules depuis (COORD2-seite-h96.md). Attention : B7 demande maintenant des LN automatiques, la limite entre les deux est à écrire |
| E19 | « Garder le +25 % > 8 h/jour » ; « Lohn seul + master » (cloches de paie) (07.11.) | EN PROD ? | P7-LOHN (contrôle) |  | clause 560 ; aucune clé trouvée pour la prouver, code de paie non contrôlé ici |
| E20 | « Agréable, qu'on ait envie d'y rester. Vraiment haut de gamme, dans chaque module, chaque écran. » (03.11.) | EN TRAVAIL | CSS-BUERO, CSS-TELEFON |  | un concept existe ; aucune preuve écran par écran ; B12 mesure les défauts, pas la beauté |
| E21 | « Le Josan Denkt mit. […] Ça ne doit jamais être en début de page. Jamais. » (01.11.) | EN PROD ? | S5 (contrôle) |  | JOSAN_IN_DER_REIHE = false (src/lib/planung/dispoReihenfolge.js:102, 309f79cdf0e). À surveiller : DECISIONS-1223.md:43 met « Heute zuerst » en haut de la Lage |
| E22 | « L'accueil dans l'application doit être chaleureux […] une page très belle » (01.11.) | EN PROD ? | S5, CSS-BUERO |  | clé hotfix:guten_tag_1215 = an (stand-prod.json, 23.12.) et src/modules/smart/components/Lage.jsx ; la Lage a été réordonnée depuis (21.12.), pas revue sous cet angle |
| E23 | « tout doit avoir leur ligne..plus rien ds les block » (données en tables) (01.11.) | À FAIRE | **PERSONNE** | choisir une fenêtre | presque fait : plus de 40 magasins kvs:* = tables dans stand-prod.json ; restent 14 valeurs « kv » (certaines peuvent être voulues, par ex. sicherung), les projets et une partie de la paie (kvs:monatsabschluss absente, kvs:lohnsaetze verrouillée ; REGISTRE.md, fiche f1e ; ORDRE-CHEF-APP-ENTIERE-1223.md, P1 et P7). Aucune fenêtre n'a ce reste dans les listes du 23.12. |

## F. Deux demandes du Chef qui se contredisent avec une décision d'aujourd'hui (à regarder avant la pose)

1. « Heute zuerst » en haut de la Lage est décidé oui (`../compte4/DECISIONS-1223.md`). Le Chef avait dit : « Toutes les informations données par toutes les clés allumées doivent être en bas de page » (21.12.) et, pour « Josan denkt mit », « Ça ne doit jamais être en début de page » (01.11.). Proposition : la Lage commence comme avant ; « Heute zuerst » vient dessous.
2. Leistungsnachweise automatiques (B7). Le Chef avait dit le 12.11. : « Le LN vorbereitet par l'application, c'est uniquement sur commande ». L'ordre du 23.12. est plus récent et vaut. Proposition : l'app prépare, une personne dit toujours oui avant l'envoi.
3. « Quand on paramètre, ça doit fonctionner, même la paie » et « l'autonomie la plus élevée, sauf la paie » (tous deux du 17.12.). `vernetzung:wirkung_lohn_1217` n'est tranchée nulle part. Proposition : la laisser éteinte ; la paie suit ses réglages, mais rien n'y est fait sans une personne.

## G. Ce que personne ne fait (23.12., 13:40)

« Personne » : aucune ligne dans `SUITE-C2-1223.md` ni `../compte4/SUITE-1223.md`. Le détail et les preuves sont dans `DEMANDES-CHEF-PREUVES-1223.md`, sous le numéro cité.

| Ordre | Travail | Vient de |
|---|---|---|
| 1 | (pris : C2-PROFILE13, les 13 profils PRÊTS) Ouvrir la nouvelle page aux 13 autres profils | A18 |
| 2 | (fait : fa177711a1f, prouvé par C2-SIM-FREI, test-32 39/39 en 1440, 390, 360) La fiche d'une Schicht se ferme quand son heure change (3 fois sur 3) | A11b |
| 3 | (fait : C2-SIM-FREI, app 51ccf826cdd ; pas encore vu dans la vraie app) « Quelle fehlt » reste environ 15 s après le retour du réseau | B3.2 |
| 4 | (pris : C2-STUFE4) Compter les étapes d'Abläufe qui n'écrivent rien sans fenêtre ouverte (243 au relevé du 22.12.), puis les relier : « automatique jusqu'au niveau 4 ». **PRIS : C2-STUFE4** (compté : 360 étapes aux niveaux 2 à 4, 322 sans déclencheur ; 2 lots prêts, `prets/C2-STUFE4.md` ; la suite en cours) | E5 |
| 5 | (fait : C2-SIM-FREI) Simulation libre : Baustelle, délai, Nachweis, nouveau chantier ; puis en faire un vrai projet | A3 L5, L6 |
| 6 | (pris : C2-ANTWORTEN) Répondre Ja, Nein ou Einspruch aux propositions depuis la page | A3 L3b |
| 7 | (fait : C2-SIM-FREI) Les réglages essayés comptent dans la panne simulée | A3 L1b |
| 8 | (fait : C2-SIM-FREI) La crise jusqu'au Storno et au paiement | A3 L11 |
| 9 | (fait : C2-SIM-FREI) Comparer deux choix à 30 et 90 jours | A3 L17 |
| 10 | (fait : C2-SIM-FREI, tests 33-handy, 34-fahrt, 37-vorlieben ; app 65deb3c9173 ; pas encore vu dans la vraie app) Préférences du bureau, vue du téléphone du Mitarbeiter, trajets communs encore bons ? | A3 L12, L15 |
| 11 | (calcul : C2-ANTWORTEN, affichage : C2-UEBERBLICK ; joué pour 7 profils par C2-PROFILE13 : l'écart trop petit de cinq profils est corrigé, app e1fcbfc6184 ; l'exercice sur un chantier d'essai, AU 11.6, reste à PERSONNE) Les indicateurs de la tête de la ville : écart net, blocage principal, urgences uniques ; prévu contre réel ; exercice sur un chantier d'essai | AU 3.2 à 3.4, 9.3, 11.6 |
| 12 | (fait sur la page : C2-SIM-FREI, `RECETTE-129-1223.md` : 64 oui, 42 en partie, 5 non ; 18 ne se jugent que dans la vraie app : reste à PERSONNE) Rejouer les 129 lignes sans verdict de la recette du 22.12. | A11 |
| 13 | (fait : C2-EINSTELLEN, app e07480bd478 : 168 titres ; page : `prets/C2-EINSTELLEN-g13-seite.diff`, à appliquer et à jouer) Mots techniques de la page, titres maladroits d'Abläufe | A9 |
| 14 | (premier point fait : C2-EINSTELLEN, app d7770c644bc ; Abläufe hors direction : à Z4, son écran n'est pas encore dans la base ; écrans V2 du Zwilling : PERSONNE) « Entscheidung anlegen » invisible pour tous ; Abläufe pour les profils hors direction ; écrans V2 du Zwilling pas relus | B1.3, B1.5, B1.7 |
| 15 | (C2-ANTWORTEN : ville faite @ cc471c2d37a, clé planspiel:josan_antwort_1223 éteinte ; réponse sous 1 s au banc. Restent : profils incomplets et phrases de l'assistant, compte 4) Josan : phrases libres pas comprises, 8 profils incomplets, réponse sur la ville en 6 à 11 s | B2.2, B2.5, B2.13 |
| 16 | (construit : K11, `c4/info-projekte-1223` a474adbd96f, trois clés AUS, migration 20261222181100 avant ; pas encore dans h97c ; cloche LV inchangée, elle est à décider) Projekte : « 0 » au lieu de « nicht gemessen », cloche LV, bouton « als einen Nachtrag erfassen » (décidé oui) | B4.2, B4.3, B4.5 |
| 17 | (semaine entière : prise par A5-MITTEILUNGEN d'après COORD2 ; les trois questions attendent la réponse du Chef) Lohn : une semaine entière avec de vrais clics ; trois questions pas tranchées | B5.4, B5.5 |
| 18 | (construit : `c4/ln-zwei-zahlen-1223` 1e01aaf80ea et `c4/ln-mail-einzeln-1223` 5d4a3dfc49e, clé `ln:mail_einzeln_1223` AUS ; pas encore dans h97c) LN dans l'ordre même si un autre manque ; « 3 fehlen · 13 kommen noch » (décidés oui) | B7.6 |
| 19 | (en partie : C2-VITESSE-SERVEUR, lot 4 index en double, lots 5 à 7 documents, prêts pour la préproduction ; les 56 tables sans usage : lecture SQL de SRV3 pas encore jouée, à PERSONNE) Serveur : 1,1 s par écriture dans les documents ; 56 tables sans usage, 13 index en double | B11.8, B11.10 |
| 20 | (fait en grande partie : CSS-BUERO, `prets/CSS-BUERO.md`, Wochenplan plus haut ; reste Mein digitaler Zwilling à 768 et une question au Chef sur les cartes sous le tableau) La page saute à 768 dans Aufgaben et Koordination ; Wochenplan à l'ordinateur | B12.7, B12.8 |
| 21 | Vitesse mesurée en vraie production, sur un vrai téléphone ; essai sur un vrai iPhone | B16.4, E15 |
| 22 | (fait : C2-MOTOREN-VORNE, `seite/drehen.js`, test-47-drehen 41/41 ; la carte ne retenait pas le doigt ; reste à essayer sur un vrai téléphone) Page au téléphone : la carte retient peut-être le doigt et empêche de faire défiler ; tourner l'appareil sans perdre le sujet | 887, C3.3, B3.5 |
| 23 | (tailles et zoom 200 % faits : C2-MOTOREN-VORNE, test-39 152/152 ; test-30 clavier 8/8 en 1440 et 390 ; reste le texte seul agrandi, sur un vrai téléphone) Tailles 320, 504, 768, 950, 951 et texte à 200 % ; parcours complet au clavier | 887, L1.2, C3.2 |
| 24 | (fait : C2-UEBERBLICK, `seite/haus-takt.js`, test-35 12/12 en 1440 et 390 ; pas encore vu dans la vraie app) Pause et vitesse : les mouvements dans les maisons continuent | 887, I4.2 |
| 25 | (fait : C2-MOTOREN-VORNE, page test-40-korrektur 9/9 + app `c2/korrektur-1223` 45b991c601e, à poser ensemble ; pas encore vu dans la vraie app) Correction tardive : l'ancienne valeur est écrasée | 887, I3.1 |
| 26 | (pris : C2-UEBERBLICK, cent événements : fait, `test-41-hundert` 9/9 en 1440 et 390 ; maisons aux neuf instants : fait, `test-50-neun-uhrzeiten` 18/18 en 1440 et 390, 127 bâtiments × 9 instants × 2 issues, données inventées `muster-bew/` ; comparaison avec la maquette : première vue faite, écarts dans `prets/C2-UEBERBLICK.md` ; restent les autres vues) Chaque maison à chacun des neuf instants ; cent événements d'un coup ; comparaison côte à côte avec la maquette du Chef | 887, L2.1, L2.2, L1.1 |
