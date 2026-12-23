# Toutes les demandes du Chef (liste maîtresse) · tenue par C2-REGISTRE, commencée par COORD2 le 23.12., 13:20

Le Chef, 23.12., 13:09 : « Rappelle-toi de tout ce que je t'ai demandé de faire. Je ne veux pas que tu oublies une de mes demandes. Toutes mes demandes doivent être traitées. »

États : **EN PROD** (vérifié en production) · **EN PROD ?** (posé, preuve à refaire) · **PRÊT** (à poser) · **EN TRAVAIL** · **À FAIRE** · **PERMANENT** (ordre qui vaut toujours).
La colonne « Preuve » se remplit par C2-REGISTRE : version, clé, fichier ou fiche. Une ligne sans preuve n'est pas finie.

## A. Le Planspiel

| N° | Demande | État | Qui | Prochaine étape | Preuve |
|---|---|---|---|---|---|
| A1 | La ville reste, on la complète ; rien retiré, jamais recommencé à zéro | PERMANENT | tous | | |
| A2 | Intérieurs = dessins d'un vrai bâtiment avec les vraies données, jamais des listes ; véhicules et matériel dedans | EN PROD ? | C2-PLAN-ABNAHME | contrôler les 15 maisons | |
| A3 | Toutes les fonctionnalités de la V1 et de la V2 du concept | EN PROD ? | C2-REGISTRE | matrice `prets/C2-PLANSPIEL-KONZEPT-ABDECKUNG.md`, ligne par ligne | |
| A4 | Neuf moteurs complets : simulation inversée, faisabilité globale, propagation des conséquences, optimisation automatique, résilience, prévision dans le temps, jumeau économique, mémoire des décisions, autopilote | EN TRAVAIL | SEITE (COORD2), C2-PLAN-ABNAHME | page réunie h96h, audit revue 05 | |
| A5 | Signaux et Abläufe : l'état d'aujourd'hui de l'app, pas l'ancien (53 Abläufe) | EN PROD ? | C2-REGISTRE | compter dans l'app et dans la page | |
| A6 | Les deux grands audits du Chef (389 et 887 lignes, 22 pages) : chaque point couvert, avec sa fenêtre | EN TRAVAIL | C2-REGISTRE | relire point par point contre la production | |
| A7 | L'animation comme dans sa maquette ; tous les bâtiments, 15 profils, toutes les Baustellen, tous les Mitarbeiter ; légende | EN PROD ? | C2-PLAN-ABNAHME | recette | |
| A8 | Vraies données partout, rien de fictif, rien d'anonymisé | EN PROD | COORD2 | | lecture directe depuis h96 (06:05) |
| A9 | Tout en allemand dans la page et l'app | EN PROD ? | C2-NICHT-GELESEN | textes restants | |
| A10 | Tout s'actualise en temps réel | EN PROD | C2-PLAN-BILD | mesurer après chaque pose | 4,7 à 5,7 s (h96d) |
| A11 | Audit V2 du 22.12. et deuxième revue : tout corrigé, plus rien de partiel | EN PROD ? | C2-PLAN-ABNAHME | rejouer sur h96h | |
| A12 | Audit V2 consolidé du 23.12. (revue 05) : tout corrigé ; puis la liste point par point avec la preuve au Chef | EN TRAVAIL | SEITE, A5-AUTO, C2-PLAN-ABNAHME | page réunie, essais, pose, liste | |
| A13 | Vollbild ; meilleure répartition de l'image dans l'écran | EN PROD | COORD2 | | h96 |
| A14 | « Ça ne dit rien », « des chiffres dont on ne comprend aucun sens », « médiocre », « comme un jeu vidéo » : la page doit aider pour de vrai | EN TRAVAIL | C2-NICHT-GELESEN, SEITE | chaque nombre dit quoi, d'où, quand, ou part | |
| A15 | Ouvrir la production avec le compte test, regarder comme lui | PERMANENT | COORD2, C2-PLAN-ABNAHME | après chaque pose | |
| A16 | Très lent, au téléphone et à l'ordinateur ; bugs et erreurs serveur en changeant d'onglet | EN TRAVAIL | C2-PLAN-BILD | h96f en prod (écran bloqué 22,1 → 0,9 s) ; h96h | |
| A17 | « Übernehmen » : ce qui est choisi dans la ville se fait vraiment dans l'app | PRÊT | COORD2 | allumer `fassung_geste`, `fassung_einstellen`, puis `fassung_stopp` | |
| A18 | Chaque profil son jumeau et son Regelkreis | EN PROD ? | C2-PLAN-ABNAHME | 15 profils | |
| A19 | « An 263 Stellen geht es nicht weiter, 1934 warten » : pourquoi, réparer, mieux brancher, trouver les trous, que ça ne revienne pas | EN TRAVAIL | C2-BLOCKADEN, STAU | `BLOCKADEN-263-1223.md` | |
| A20 | Images avant / après au Chef | À FAIRE | COORD2 | après h96h | |
| A21 | C'est lui qui valide, seulement s'il est satisfait | PERMANENT | tous | | |

## B. L'app

| N° | Demande | État | Qui | Prochaine étape | Preuve |
|---|---|---|---|---|---|
| B1 | Zwilling-Steuerung, Mein digitaler Zwilling, Entscheidungen, Abläufe : refaits à fond, écran, serveur, CSS, selon le nouveau Planspiel | EN TRAVAIL | compte 4 (Z0 à Z5) | tête `c4/zwilling-smart-tete-1223` BON, puis pose | |
| B2 | Smart et Josan-Assistent à 100 %, joints au jumeau | EN TRAVAIL | compte 4 (S1 à S7) | même tête | |
| B3 | Bandeau « Quelle fehlt » à l'ouverture | EN TRAVAIL | COORD2, K7 | cause corrigée ? à prouver en production | |
| B4 | Module Projekt : audit en profondeur, corrigé à 100 % | EN TRAVAIL | compte 4 (P1 à P3) | P2, P3 finis ; pose | |
| B5 | Module Lohn : audit en profondeur, corrigé à 100 % | PRÊT | compte 4 (P7) | nombres (cas déjà payés), pose, clés décidées | |
| B6 | Automatisation des projets | PRÊT | compte 4 (P3) | pose, clé `vernetzung:wirkung_projekte_1217` | |
| B7 | Leistungsnachweise automatiques | PRÊT | compte 4 (P4, S5) | pose avant lundi 28.12., 08:00 | |
| B8 | Serveur mail | PRÊT | compte 4 (P5, P6) | pose ; réglages chez l'hébergeur par le Chef (page P6) | |
| B9 | Audit complet de toute l'app, tous les rouges corrigés | EN TRAVAIL | compte 4 (A1 à A6), C2-ROUGES-SUITE | h97 | |
| B10 | L'app côté Mitarbeiter : audit complet, erreurs, rouges, CSS | EN TRAVAIL | compte 4 (MA-1 à MA-3, MA-TELEFON, MA-RECETTE) | tête `c4/ma-tete-1223b` BON, puis pose | |
| B11 | Tout le serveur corrigé et optimisé | EN TRAVAIL | C2-VITESSE-SERVEUR, SRV2 | 7 migrations en prod (11:58) ; 625000 à 629000, 642000 | |
| B12 | Audit CSS en profondeur, téléphone et ordinateur | EN TRAVAIL | compte 4 (CSS-BUERO, CSS-TELEFON) | lots 1 à 5 en prod (12:49), suite en cours | |
| B13 | CSS au démarrage (« Profil wählen » sans styles) | EN PROD ? | C2-REGISTRE | revérifier à froid | |
| B14 | Cartes à côté des boutons (Urlaub / Abwesenheit) | EN PROD | COORD2, CSS-BUERO | | h96g 12:49, 12 essais, image envoyée |
| B15 | Hotfix : plus de dessin dans « Mein digitaler Zwilling » du Mitarbeiter, le texte suffit | EN TRAVAIL | HOTFIX-MA | `c2/ma-zwilling-text-1223`, pose dans l'heure | |
| B16 | L'app est devenue lente | EN TRAVAIL | C2-VITESSE, Z4, Z5 | Lage 8,3 s → 3 s | |
| B17 | Lage = page d'accueil ; moins de 3 s | EN TRAVAIL | C2-VITESSE | | |

## C. Réglages, clés, droits

| N° | Demande | État | Qui | Prochaine étape | Preuve |
|---|---|---|---|---|---|
| C1 | Tous les paramètres réglés avec des valeurs standard, pour que tout tourne seul | À FAIRE | C2-EINSTELLEN | liste, staging, production | |
| C2 | « Est-ce que tous les paramètres / droits sont bien réglés ? » | EN TRAVAIL | RECHTE (COORD2) | `RECHTE-EINSTELLUNGEN-1223.md`, réponse au Chef | |
| C3 | Toutes les clés allumées, sauf les 14 qu'il veut éteintes | EN TRAVAIL | C2-REGISTRE, COORD2 | expliquer les clés éteintes, allumer selon `DECISIONS` | |
| C4 | Trancher soi-même selon le Vorschlag ; ne se donner aucune règle | PERMANENT | tous | | |

## D. Le système de travail

| N° | Demande | État | Qui | Prochaine étape | Preuve |
|---|---|---|---|---|---|
| D1 | Rien d'oublié : une liste de tout ce qui est fait et à venir, tenue avec l'autre compte ; tout ce qui est programmé arrive en production | EN TRAVAIL | C2-REGISTRE, COORD2 | registre après chaque pose | |
| D2 | Ce qui change va directement en production (staging, puis production) | PERMANENT | COORD2 | | |
| D3 | Aucune fenêtre sans travail ; finie : nouveau travail, ou archivée et une nouvelle ouverte | PERMANENT | COORD2, COORD4 | `SUITE-C2-1223.md`, `../compte4/SUITE-1223.md` | |
| D4 | Se coordonner avec l'autre compte toutes les 10 minutes ; tout partager ; COORD2 coordonne d'abord | PERMANENT | COORD2, COORD4 | `prets/COORD2.md`, `prets/COORD4.md` | |
| D5 | Pas de Fable 5.2 (Opus 5.6) | PERMANENT | tous | | |
| D6 | Archiver les fenêtres qui ne servent plus, dans les deux comptes | PERMANENT | COORD2, COORD4 | | |
| D7 | Images envoyées complètes ; réponses en français simple | PERMANENT | COORD2 | | |
| D8 | Paralléliser, pas de limites inventées | PERMANENT | tous | | |
