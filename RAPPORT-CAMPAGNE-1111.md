# RAPPORT DE CAMPAGNE 1111 — fautes trouvées / corrigées / prouvées / restantes (poste n°50, M2.rapport)

**Mise à jour : 11.11 19:20Z (UTC)** — version 15 : prod = 32c @145305cc56 (32b en prod ~18:40Z) ; rouges en prod 37 (TOTAL M2 v5) ; aucun compteur d'A ; PRÊTE-AUS 8 [DIT] ; inventaire d'A 4/4 (40 fichiers).
**Prod : train 32c @145305cc56 (~19:00Z, 423230) sur le code 32b @59df7dbdb8 (~18:40Z, index-C0Nsq0XK.js) [REGISTRE]** — avant : express 31q @ce9a01c266.
Sources de cette version : coord/bus-1111 @c95f85610f (etat/A.md 08:44Z, etat/M1.md 09:04Z, etat/M2.md 04:16Z, registre/jetons.md) · coord/uebergabe @57158a0f6 (groupe-1..7.md, REPRISE, SAUVEGARDE) · m2/chef-preuves-1111 @408018d990 (compte des parcours, point d'arrêt 04:16Z) · m2/v01-1111 @0a7254fa5c · RAPPORT de m2/s-paie @e75cc620c1, s-komm @32b85295b7, s-index @5ded590119, s-realtime @72cd72b635, s-edge @94bffee3b4, s-chantier @07360ea59f · RAPPORT des 21 branches m2/p-* (têtes au §4.4).

## 1. LE TABLEAU DES COMPTEURS

| domaine | trouvées | corrigées (commit) | prouvées (banc rejoué / fondu) | pas dans ce train | en prod (train ≥ 30) | restantes | bloquantes ouvertes |
|---|---|---|---|---|---|---|---|
| paie (lohn, zeitbefund, abwesenheit, antraege, bestaetigung) | 44 | 25 | — | — | [INCONNU] | 18 | 0 |
| chantier (ln, projekte, dokumentation, dateien, unterkunft) | 47 | 20 | — | — | [INCONNU] | 27 | 0 |
| flotte (kraftstoff, fuhrpark, material, fahrgemeinschaft) | 58 | 28 | — | — | [INCONNU] | 29 | 0 |
| komm (team, chat, notifications, push) | 69 | 44 | — | — | [INCONNU] | 25 | 1 |
| droits (RLS) | 5 | 4 | — | — | [INCONNU] | 1 | 0 |
| index / lenteur | 27 | 4 | — | — | [INCONNU] | 21 | 0 |
| temps réel / collisions | 10 | 3 | — | — | [INCONNU] | 5 | 0 |
| edge | 20 | 17 | — | — | [INCONNU] | 3 | 0 |
| fichiers partagés (App.jsx, styles.js, roles.js, src/lib) | 165 | 66 | — | — | [INCONNU] | 96 | 3 |
| CSS | 7 | 1 | — | — | [INCONNU] | 6 | 0 |
| hors ligne / PWA | 6 | 1 | — | — | [INCONNU] | 5 | 0 |
| autres modules | 178 | 86 | — | — | [INCONNU] | 81 | 0 |
| profils M2 F/L/C (domaine pas encore trié) | 106 | [INCONNU] | 29 [DIT M2 16:40Z] | — | 29 [DIT] | [INCONNU] | 1 (PR-dispo-c-08) |
| PREUVES parcours 001–100, COMPTE DE L'EXPRESS 31n | 551 | 420 dites | 216 | 193 | **216 (31n)** | 108 ouvertes + **3 ROUVERTES** + 17 non tranchables par banc | — |
| **total (lignes de relevé + fautes M2)** | **742** | **299** (+ profils [INCONNU]) | **216** (100 parcours, 31n) + 29 profils [DIT] | **193** | **216** (unité : faute des parcours) + 29 profils [DIT] ; lignes de relevé : [INCONNU] | **317** (+ 3 ROUVERTES, + profils [INCONNU]) | **8** |

Comment lire (une source par colonne) :
- **Deux unités.** Lignes de domaine : (a) LIGNES des tableaux « Fautes » de groupe-1..7.md (522 lignes ; une ligne peut porter plusieurs fautes), plus (b) les fautes NEUVES de M2, une par numéro : S-PAIE (5), S-KOMM (29), S-INDEX (25), S-RT (9), S-EDGE (19), 4 du hotfix Team (CSS), 55 des profils. Lignes PREUVES : une FAUTE par ligne de docs/PARCOURS (compte des fenêtres v01–v17). Les deux unités ne s'additionnent pas l'une à l'autre : le total « trouvées » (668) ne compte PAS les 419 fautes des preuves, qui sont pour la plupart les mêmes que les lignes de relevé.
- **corrigées (commit)** = titre de commit (relevés : la case « état » commence par CORRIGÉE / DÉJÀ CORRIGÉE / LIVRÉE ; M2 : « corrigée » ou « AUS » dans le tableau de fautes de la fenêtre, migration 42xxxx sur sa branche, PAS fondue). Paie : + S-PAIE-01 (migration 420000) + S-PAIE-04/05 (« déjà écrites » par le lot L, 111700/111300/111950/111960). Komm : + S-KOMM-02 à -16 (15, migrations 423000–423210, dont 6 derrière AUS). Index : S-INDEX-01, -03, -04 (425000/425100/425200). Temps réel : 3 (426000). Edge : S-EDGE-01 à -15 (dont 2 derrière AUS).
- **prouvées** (v12) = **216** : P040-04 PROUVÉE par banc neuf p040-04-verlauf-grund-deutsch.rouge (code 1 à @1889ca312, code 0 à @fe43e3832) — 216 / 3 / 193 / 17 / 108 / 16 (RAPPORT-m2-chef-preuves-1111.md, m2/chef-preuves-1111 @76e338532f). Profils [DIT M2 16:40Z] : 21 profils rejoués avec les 37 clés EIN, 0 régression ; +1 vert PR-tl-l-01 → 29 PR-* prouvées en prod. Nav 31n [DIT] : entrées 44–52 px, QM ne défile plus à 1920×1330. Note : M2 compte 37 CLÉS EIN, le registre 27 INTERRUPTEURS EIN (un interrupteur peut porter plusieurs clés, ex. #14 eigen_zeile 9 clés) — pas de contradiction établie.
- **prouvées** (v11) = **215 sur @fe43e3832f** (express 31n) : RAPPORT-m2-chef-preuves-1111.md § « EXPRESS 31m + 31n », m2/chef-preuves-1111 @9e4909b723 — 215 PROUVÉES (+1 : P059-6, paie, codes 0 et 0) / 3 ROUVERTES / 193 pas dans ce train / 17 non tranchables / 109 ouvertes / 16 décisions. P040-04 : pas de banc nommé, non jugée.
- **prouvées** (v8) = **154 au train 31**, 100 parcours, tête jugée d39850566 (prod 40295b704 ; 31b/31c = CSS tablettes) : RAPPORT-m2-chef-preuves-1111.md § « COMPTE TRAIN 31 … 12:20Z, FINI », m2/chef-preuves-1111 @1b3bec4113. ROUVERTES 3 (P073-F4 → A.chef-qualite ; P100-10 ; part chunkFehler de P100-06 ; P100-09 LEVÉE). Pas dans ce train 253 · non tranchables par banc 17 · ouvertes 110 · décisions 16 (P030-3 = interrupteur AUS). Aucune régression. Le partiel de 12:10Z (6 rouvertes) était FAUX (même source). Profils : 6 PR-* prouvées corrigées au 31 [DIT M2 12:20Z, d'après chef-profils 12:18Z] : PR-gf-c-01, PR-gf-c-02, PR-gf-f-01 = PR-verw-f-01, PR-off-f-02, PR-ma-f-02, PR-ma-c-01 (BLOQUANTE, verte au 31). Toujours rouges : PR-dispo-c-08 (bloquante, au 32), PR-ma-f-01, PR-tl-f-01, gf-c 20 bancs, verw-c 10.
- **prouvées** (v5) = **54 sur 100 parcours**, verdicts rejoués sur la tête de prod fddbebab1e sans changement (RAPPORT-m2-chef-preuves-1111.md, compte de 10:20Z, m2/chef-preuves-1111 @251a313b9b ; 086–100 : m2/v18-1111 @29477782b6). **ROUVERTES = 5** depuis 11:41Z (088-1 retirée : « faux rouge de mon côté, dist en cache », M2.v18 bus …-m1jg, confirmé par M2 11:40Z ; le compte du chef des preuves n'est pas refait) ; avant : 6 : la correction dite faite ne tient pas sur l'arbre fondu — elles comptent dans « restantes ». Avant v5 : **48 sur 85 parcours** (001–085 ; RELEVE-M2.chef-preuves.md et RAPPORT-m2-chef-preuves-1111.md, point d'arrêt 09:15Z, m2/chef-preuves-1111 @fb213a044 ; 001–005 = m2/v01-1111, 19).
- **en prod** : la candidate 2a8b95bc09 est ancêtre de la tête prod b8f4157fed (git merge-base) → les **48 fautes prouvées sont en prod au train 30**. Pour les lignes de relevé et les fautes M2, ce qui est dans le train 30, par domaine : [INCONNU] (aucune source ne le compte). Aucune migration M2 (42xxxx) en prod. Les corrections propres de M2 (serveur) ont leurs bancs sur leurs branches, pas sur un arbre fondu : elles sont « corrigées », PAS « prouvées ».
- **pas dans ce train** = correction dite faite mais sur une branche non fondue, banc rouge sur la candidate : **312** (85 parcours). Elles ne sont PAS dans « restantes ».
- **restantes** = trouvées − corrigées (commit) − lignes closes sans correction (refusée, décision, doublon, levée ; M2 : « retirée », « fausse alerte », « classée saine »). Index : 2 retirées (S-INDEX-02, -25). Temps réel : 1 retirée (S-RT-04).
- **Doublons fondus** (comptés une fois) : PR-tl-f-01 = PR-gf-f-01 = PR-verw-f-01 ; PR-tl-f-02 = PR-gf-f-03 ; PR-gf-l-03 = S-INDEX-01 (etat/M2.md 04:16Z, RAPPORT s-index) → profils : 81 numéros, 75 comptés (+ PR-dispo-f-01 = PR-tl-f-01, PR-dispo-f-03 = PR-tl-f-02, RELEVE-M2.chef-profils-a.md). Doublons NON fondus : voir §4.0.

## 2. BLOQUANTES OUVERTES (REPRISE §6, et leur état lu depuis)

| n° | objet | état | source de l'état |
|---|---|---|---|
| P047-F1 (= P027-6) | Schwarzes Brett Dispo injoignable (KommTeam.jsx:933/444) | ENCORE PRÉSENTE sur la candidate du train 30 (banc code 1). Correctifs f453399977 + 010502ae8d sur a/u-app1-1111 (Lot C) : ① ② verts, ③ (F3) rouge | m2/chef-preuves-1111 @408018d990 §Bloquantes ; etat/M2.md 04:16Z |
| P100-06 = P070-01 | `src/lib/hartNeuLaden.js:26-38`, « Neu laden » hors ligne vide les caches | P070-01 telle qu'écrite au parcours 070 : **PROUVÉE au train 30** (ebcdcf4465 dans la candidate, banc code 0, écran vert, v14). Élargissement P100-06 (7d72ceb85a) : PAS DANS CE TRAIN, wagon a/l-horsligne-1111 @854eb12723 (« à fondre » au train 31). Part `public/boot-wache.js` (« P100-06 bis ») : chez M1.c-divers2, visée train 33 au plus tard | chef-preuves @408018d990 ; etat/A.md 08:44Z (file du train 31) ; etat/M1.md 09:04Z |
| 046-1 | supabase.js + kvEigen.js | ENCORE PRÉSENTE sur la candidate. Correctif 31d2471302 sur a/l-supakv-1111 (banc code 0 là) ; pas de wagon rendu | chef-preuves @408018d990 ; etat/M2.md 04:16Z |
| PR-ma-c-01 (profil MA collisions) | `src/lib/echtzeitAbgleich.js:295` | **LEVÉE : verte au train 31** [DIT M2 12:20Z, chef-profils 12:18Z] | RELEVE-M2.chef-profils-a.md (m2/chef-profils-a-1111 @bfddd9d2f) |
| PR-dispo-c-08 (profil Dispo collisions) | `storage.js` | OUVERTE, rouge au 31 ; correctif au train 32 [DIT] | même source |
| P010-1 = P020-F4 (startWache) | src/lib (startWache) | PAS DANS CE TRAIN : wagon a/l-horsligne-1111 @854eb12723 (train 31) | RELEVE-M2.chef-preuves.md ; M2 09:25Z |
| P027-7 | (correctif b8291863dc) | PAS DANS CE TRAIN : b8291863dc sur a/rev-lib-1111, SANS WAGON (vu par v06) | RELEVE-M2.chef-preuves.md ; M2 09:25Z |
| P096-04 | supabase.js / kvEigen.js | TOUJOURS EN PROD au train 31 (chef-preuves 12:20Z) ; correctif a/l-supakv-1111 @8310ecf95, wagon visé train 32 | RAPPORT-m2-chef-preuves-1111.md @251a313b9b |
| P029-3 | dite couverte par le Lot C 477154e540 [DIT] | EN ATTENTE de preuve (M2.v06, parcours 026–030, pas de compte à 04:16Z) | chef-preuves @408018d990 |

Également nommées « bloquant » dans les sources :
- FUITE S-KOMM-01 (policy `sakra_kanal_nachrichten_select`, message adressé à un Mitarbeiter lu par tous) : « correctif attendu de M2 (plage 42xxxx, AUS) ; part au premier train dès qu'il est rendu » (etat/A.md 08:44Z) ; RAPPORT s-komm : « ROUTÉE → M2.s-chantier ». Pas de correctif sur origin vu à cette heure.
- P096-04 : NON JUGÉE ; confiée à la fenêtre neuve M2.v18 (RELEVE-M2.chef-preuves.md).

## 3. TRAINS (etat/A.md 08:44Z, registre/jetons.md, bus @c95f85610f)

| train | tête | heure | wagons fondus | migrations (staging / prod) | interrupteurs basculés | fonctions edge |
|---|---|---|---|---|---|---|
| 30 (EN PROD) | b8f4157fed (push 7e8b6d789 09:05Z « rouges du banc entier levés, matrice state:warueck, registre des sources » ; manifeste b8f4157fed 09:15Z) | EN PROD 09:06Z (INFO de A …-vkla) ; interrupteurs des lots A, B, F restent AUS | candidate 2a8b95bc09 + corrections de A | PROD posées 11.11 09:08Z, code 0 : 20261111101000, 102000, 106000, 106100, 106300, 400000 (400000 en staging 09:07Z). **106200 PAS POSÉE** : « relit toutes les pièces file:% → ce soir hors heures de travail (rappel 19:00Z) » (registre/jetons.md) | aucun inscrit au registre | aucune inscrite au registre |
| 30b express (EN PROD) | fddbebab1e | 09:26Z (etat/A.md 09:43Z) | hotfix Team CSS a/u-styles-hotfix-1111 @1ec0d6070a | aucune | aucun | aucune |
| 29 | ac82d59cc9 | déployé le 11.11 vers 00:40Z (REPRISE §1) | [INCONNU] | prod : manifeste à 735 (REPRISE §3) | aucun, tous AUS (REPRISE §7) | admin-accounts v14, notify v10 en staging seulement (REPRISE §7) |
| 31 (EN PROD ~11:35Z, INFO …-yt5b) | 9c454eceb (rapport @40295b7045, commit 11:25Z), poussée sur origin/coord/train-ecrans-5 | « ~11:20Z » ; aucune INFO « TRAIN 31 en prod » sur le bus ; etat/A.md (battement 09:43Z) : prod = fddbebab1e | 55 fontes + 1 cherry-pick. RETIRÉS (revert -m 1, repartent au 32) : lot-h, rev-fuhrpark, l-woche, rev-unterkunft (r28), s-realtime, c-antraege, rev-rechte, s-komm, s-index, u-app2, rev-notifications, rev-todo, rev-verlauf, rev-ln, lot-d, rev-ma-design. Jamais fondus : lot-g, rev-dispoteam, rev-mateam | POSÉES staging puis prod 11:3xZ, code 0 (registre/jetons.md) : 309000, 310000, 400200 (AUS stammdaten.schreiben_ohne_plan ; bascule = décision de Wilfrid), 410000, 421000 (S-KOMM-01, AUS sakra:empfaenger_nur). + **106200 posée en prod 11:35Z** (URGENT …-a8dg). Hors prod : 030100 seule (règle permanente) | aucun basculé (« Poser n'est pas basculer ») | — |
| 31b express (EN PROD [DIT]) | 05b3aff10f (commit 11:45Z) | — | HOTFIX écrans/tablettes/iPad (a/hotfix-ecrans-ma-1111 @f35e295b81, a/hotfix-ecrans-bureau-1111) | 106200 déjà posée 11:35Z | — | — |
| 31c express (EN PROD [DIT]) | e7cd763130 (commit 11:58Z) | — | HOTFIX écrans Mitarbeiter, RENDU 4 (a/hotfix-ecrans-ma-1111 @ab73f2b419) | — | — | — |
| 31d express (sur la branche ; prod [INCONNU]) | eadc4e6a19 (commit 12:22Z) | — | a/fix31-1111 @4208ae1b58 (Papierkorb, namenUmhaengen, banc Tank) + hotfix Team Dispo 2d7f16bb16 (KommTeam.jsx, kommRahmen.css) | — | — | — |
| 32a = TRAIN DES MIGRATIONS (EN PROD ~14:12Z [REGISTRE]) | @c18767b15b + manifeste @3ec56f5625 (commit c18767b15 14:03Z « migrations du train 32 (40 sur 46 ; sans 109000, 421500, 420400, 423210 ; 424000 et 424100 ce soir … » ; manifeste 14:11Z) | 14:03–14:11Z | voir §3 ter | **40 posées, 40/40 inscrites et relues [REGISTRE]**, dont 109100, 301000, 302000, **305000**, 306000, 306100, 400100, 400300, 419120, 419500, 420000–420300, … ; restent hors prod (ausstehend, M2 14:22Z) : 030100, 109000, 420400, 421500, 423210, 424000, 424100 | ordre de Wilfrid 14:05Z « tous les interrupteurs activés » : bascule par A (§3 sexies) | — |
| express 31g  | d9e9e62d4a | commit 14:28Z | HOTFIX-FLOTTE (m2/express-flotte-1111 @8c96cb0d3a : Fuhrpark F-BEDARF, K-PROGNOSE + Buchhaltung Kraftstoff, Unterkunft, Material récap, Treffpunkt der | — | — | — |
| express 31g  | 90577fdbdc | commit 14:29Z | manifeste relu en production après 308000 et 400500 ; vergleich 0, m02 vert | — | — | — |
| express 31h  | 5f5420910f | commit 14:56Z | HOTFIX barre de navigation par profil (a/hotfix-nav-1111 @6a33b609f2 : entrées 44-64 px selon la place, défilement au-delà, Admin/GF identiques ; sond | — | — | — |
| express 31i  | 50b269f5a7 | commit 15:27Z | HOTFIX Leitstand Kraftstoff (m1/hotfix-kraft-ordnen-1111 @ea58076f7f) — Freigabe, Neu von Mitarbeitern et Ausgabe/Rückgabe classés par Tag / KW / Mona | — | — | — |
| express 31j  | 53678ab554 | commit 15:44Z | HOTFIX Team Dispo menu caché par défaut quelle que soit l'entrée (a/hotfix-dispo-standard-1111 @68e57ef210, téléphone inchangé) + u-styles n°5 (a/u-st | — | — | — |
| express 31k  | 430312740c | commit 15:54Z | HOTFIX-NAV-2 juste milieu (a/hotfix-nav-2-1111 @326e064897 : liste groupée en haut, lignes 44-52 px, petit écart régulier, place libre sous la liste ; | — | — | — |
| express 31l  | 1889ca312d | commit 16:01Z | wagon u-app1b n°1, majeurs d'App.jsx (a/u-app1b-1111 @f367267cd2 : PR-dispo-c-07, P055-F1/P025-F4, P060-F4/F5, PR-dispo-c-14, R29A-6, PR-tl-l-01…) ; A | — | — | — |
| express 31m  | dcf2597a06 | commit 16:17Z | wagon u-app1c n°2 d'App.jsx (a/u-app1c-1111 @9c6c419294 : P025-F3, P040-04, P059-6, P025-F7/PR-gf-c-15) ; App.jsx 7 remplacements, 22520/21440/1901 ;  | — | — | — |
| express 31n  | fe43e3832f | commit 16:24Z | HOTFIX-NAV-3 (a/hotfix-nav-3-1111 @55ffdc5cad : écart 0 dès 13 entrées, aucun défilement nouveau par rapport au 31h ; listes courtes gardent leur écar | — | — | — |
| express 31q (EN PROD ~18:00Z [REGISTRE]) | ce9a01c266 | commit 17:58Z | HOTFIX-KRAFT-CSS : « Neu von Mitarbeitern » au téléphone | aucune | — | — |
| train 31p ([REGISTRE] ~16:55Z, sans déploiement) | c074bf6fbd | commit 16:57Z | HOTFIX-MSGS-MATRIX : state:msgs jugée par la branche S1 ; rouge connu restant r355 « PGlite is closed » | — | — | **6 fonctions edge déployées ~17:03Z depuis @c074bf6fbd** (voir §3 septies) |
| express 31o (EN PROD ~16:35Z [REGISTRE]) | c600df34a1 | commit 16:31Z | u-app1c n°3 : P032-4 (Bilanz 07 → lnTagGedeckt avec dokumente/sid) | — | — | — |
| 31e, 31f express | 341b2c658d ; 391e5d4592 | 13:41Z ; 13:57Z | HOTFIX Tank (pied « Nachrichten zum Tankbeleg ») ; HOTFIX Tankbeleg (belegEinreichbar) — captures de Wilfrid | — | — | — |
| (ancienne ligne) 32 candidat MIG de M2 : m2/mig32-pret-1111 @24fe7be6a5 (+ 424010 ; s-index-04 sans effet prouvé) [DIT M2 13:36Z] | visé 13:30Z ; **à 13:35Z, aucune pose de plus au registre/jetons.md (12 lignes, trains 30 et 31)** | voir §3 ter | — | — | — |
| 33 | — | — | garde serveur paie 420900 (m2/s-lohn-freigabe-1111) [DIT] | — | — | — |
| 32 | — | — | J, L, C ; lot L : migrations 111000–111400 « réduisent un accès sans interrupteur → pas de prod en l'état » ; lot J 109100 : banc d'écriture AUS exigé | — | — | — |

Wagons rendus par M1 à A avant l'arrêt (10) : etat/M1.md 09:04Z §« Wagons rendus ». INFO « TRAIN 30 en prod @b8f4157fed » : A 09:16Z, relayée par M2.chef-serveur 09:23Z.
Wagons serveur M2 rendus à A (M2.chef-serveur 09:23Z ; bus …-4sf4, …-0qkx vus dans suivi) : 5 — s-realtime (426000) · s-index (425000, 425100, 425200) · s-paie (420000, tête 12a74a9a2a) · s-edge wagons 1+2 (427000) · s-edge wagon 3 @6deb662096 (427100, remplace la tête). 426100 (s-realtime) écartée, doublon de 427100. s-komm : wagon 1 tête 7e3a266ba1 (INFO au chef, bus …-lev1). Depuis : s-paie wagon 2 (420100, tête 8ff5cb9761, bus …-djep) et wagon 3 (420200 derrière AUS, tête 0b8e3675b4, bus …-yd5i). Aucun wagon M2 en prod.
VERDICT de A sur le train 31 : 3 wagons M2 ROUGES (s-realtime, s-index, s-komm) — le VERDICT lui-même n'est pas lu ici ; corrigés et rendus de nouveau à A par M2.chef-serveur 10:34Z (bus …-fdmp, …-pbcu) : s-realtime 426200 · s-index banc sim5 ② réécrit @73b251375 · s-komm 423220 @e0ea2b1c4, S-KOMM-16 retirée du wagon et remise en file [DIT, attend le prochain VERDICT].
À 10:14Z, M2.chef-serveur annonce **12 wagons serveur chez A** (ids bus …-nyle, …-b4om, …-zp8r, …-cefg, …-0qkx, …-v657 URGENT S-KOMM-01, …-8kj7, …-poso, …-lqiv, …-bogm, …-kgwt, …-2hh8) [DIT, ids non relus un à un].

## 3 ter. TRAIN DES MIGRATIONS (train 32) — ordre de Wilfrid 11:36Z « Fais poser toutes les migrations… vous avez mon autorisation »
Source de l'ordre : URGENT de A 20261111T113635Z-A-M2-a8dg. Règle : chaque wagon à migration PROPRE sur coord/train-ecrans-5 @d39850566f (merge, merge-tree propre, bancs PGlite verts, entrée « ausstehend » au manifeste) et RENDU à A avec sa tête finale **avant 12:30Z** ; train visé **13:30Z au plus tard** (32a/32b si besoin) ; A seul pose, staging puis prod ; tous les interrupteurs restent AUS.
État par wagon : « propre » = dit propre par une source sur @d39850566f ou plus récent ; « rouge » = VERDICT rouge ou retiré d'un train ; « rendu » = RENDU vu sur le bus ou dit par une source ; sinon [INCONNU]. Mis à jour à chaque relevé.

| wagon | migrations | état | source |
|---|---|---|---|
| lot D (a/lot-d-feld-merge-1111) | 104000, 104100, 104200 | ROUGE : retiré du 31 (wache1 ①, kv_feld_merge_* sans classe) | RAPPORT train 31 @40295b7045 |
| lot G (a/lot-g-offline-nummern-1111, porté par M1.lot-k) | 107000, 107100 | jamais fondu (conflit de code) ; G @d6d52f3e08 | RAPPORT train 31 ; etat/M1.md 11:27Z |
| lot J (a/lot-j-geld-sicht-1111) | 109000, 109100 | banc AUS de 109100 VERT 62/62 ; RENDU [INCONNU] | etat/M1.md 10:56Z |
| lot L (a/lot-l-sicherheit-1111) | 111000…111970 (17) | 111000–111400 derrière 5 AUS @728d0339ff, bancs 36/36 ; RENDU 17/17 à venir | etat/M1.md 10:31Z, 11:27Z |
| F-L2-2 (m1/lot-l-f-l2-2-1111) | 419500 (AUS) | RENDU 10:01Z ; banc entier en cours (tranche 4/6 code 1, 2 rouges dits hors wagon) | etat/M1.md 11:27Z |
| lot H (a/lot-h-banc-rapide-1111) | 301000 | ROUGE : retiré du 31 (décision A) | RAPPORT train 31 |
| rev-dispoteam (chat) | 208000 | jamais fondu (conflit de code) | RAPPORT train 31 |
| rev-papierkorb (r27) | 302000 | hors du hash vert ; wagon r27 @5095b4489b | RAPPORT train 31 l.118 ; annuaire/M1.md |
| rev-rechte | 303000 | ROUGE : retiré du 31 (rollen-inventar-wache ①) | RAPPORT train 31 |
| rev-verlauf | 304000, 304100, 304200, 304300 | ROUGE : retiré du 31 (heritage ⑤) | RAPPORT train 31 |
| rev-unterkunft (r28, repris par A) | 305000 | ROUGE : retiré du 31 (stornieren#CLOSED MONTH) | RAPPORT train 31 |
| rev-ln | 306000, 306100 | ROUGE : retiré du 31 (heritage ⑤, sceaux ohne-r2) | RAPPORT train 31 |
| corr-g3-divers | 307000 (307100 annoncée, non écrite) | hors du hash vert 17aab2113b | RAPPORT train 31 ; REPRISE §3 |
| rev-fuhrpark | 308000 | ROUGE : retiré du 31 (fuehrerschein-setzen ⑥) | RAPPORT train 31 |
| A.q-waechter | 400100 | [INCONNU] | etat/A.md 09:43Z (numéro pris) |
| s-paie (M2) | 420000 ; 420100 ; 420200 (AUS) | RENDUS (…-zp8r / wagon 1 ; …-djep ; …-yd5i) | bus suivi ; etat/M2.md |
| s-chantier (M2) | 421300 (AUS), 421400, 421500 (AUS) | [INCONNU] | RAPPORT-m2-s-chantier-1111.md |
| s-flotte (M2) | 422000, 422100, 422200 (AUS) | [INCONNU] | RAPPORT-m2-s-flotte-1111.md |
| s-komm (M2) | 423000…423300 (12, 6 AUS) + 423220 | ROUGE au dossier A.mig (423210 : S-KOMM-16 sans interrupteur), retiré du 31 ; corrigé (423220, S-KOMM-16 retirée) et RENDU 10:34Z [DIT] | URGENT …-a8dg ; M2.chef-serveur 10:35Z |
| s-droits (M2) | 424000, 424100, 424200, 424300 (AUS) | [INCONNU] | RAPPORT-m2-s-droits-1111.md |
| s-index (M2) | 425000, 425100, 425200 ; 425300 | ROUGE au dossier A.mig (banc sim5 ② pour 425100), retiré du 31 ; banc réécrit @73b251375, RENDU 10:34Z [DIT] | URGENT …-a8dg ; M2.chef-serveur 10:35Z |
| s-realtime (M2) | 426000 ; 426200 (426100 écartée) | ROUGE au dossier A.mig (426000 : bloc sonde dokumente_wache_probe), retiré du 31 ; corrigé 426200, RENDU 10:34Z [DIT] | URGENT …-a8dg ; M2.chef-serveur 10:35Z |
| s-edge (M2) | 427000 ; 427100 | RENDUS (wagons 1+2, wagon 3 @6deb662096) | bus …-0qkx ; etat/M2.md |
| c-lohn1, c-zeit, lot C | aucune migration à eux | — | M2 11:52Z, 12:02Z [DIT] |
| t-serveur, autres modules M1 (410000–418999) | 410000 POSÉE (31) ; autres [INCONNU] | — | registre/jetons.md |

Mise à jour [DIT par M2, 11:52Z et 12:02Z, non relue sur le bus] : RENDUS EN MIG — lot L @853be110cd (…-qr2g, 111000–111400, merge 31, PGlite 315 verts) · lot J @4ef01c3a88 (…-d7bd, 109000 + 109100, PGlite 3824 verts, hors ordre signalé) · lot G (107000 + 107100) · F-L2-2 · serveur M2 : 7 wagons MIG rendus par M2.chef-serveur (…-yurr), s-chantier vers 12:15Z. ROUVERTES selon chef-preuves à 11:52Z : 4 (P100-09, P100-10, P100-06 en partie, P095-F4 ; P100-05 corrigée hors train, rev-verlauf reverté du 31).

**Liste consolidée de M2 envoyée à A (bus …-7rqe, 12:15Z environ) [DIT M2 12:20Z]** : 8 wagons serveur M2 + 6 wagons M1 RENDUS en MIG. À RISQUE : 420400 ; banc c-eventlog ⑤ (72 → 74) ; lot G (lecteurs de storage.js) ; 308000. Porteur du lot G : M1.lot-k (rouvert). La liste exacte par wagon n'est pas relue ici : les états de la table ci-dessus restent ceux relus à 11:44Z, à remplacer par le registre des poses au train 32.

Déjà posées en prod : 101000, 102000, 106000, 106100, 106300, 400000 (train 30, 09:08Z) · 106200 (11:35Z) · 309000, 310000, 400200, 410000, 421000 (train 31, 11:3xZ). Hors prod par règle : 030100.

## 3 quater. HOTFIX TEAM et HOTFIX-FLOTTE
**HOTFIX TEAM** (ordre de Wilfrid ~03:50Z) [DIT M2 12:20Z] : en prod, points 1 et 2 réglés ; point 3 aux trois quarts ; point 4 au quart. Le reste est sur m2/team-express-1111 @2d7f16bb16, rendu à A (17 rouges → verts).
**HOTFIX-FLOTTE** (nouvel ordre de Wilfrid 12:05Z ; bus …-f520, …-eeih, …-o6ki) [DIT M2 12:20Z, messages non relus] :
| part | porteur | état |
|---|---|---|
| Wochenplan Auto → besoin Fuhrpark, cloches, voitures libres, permis | M1.c-flotte | [INCONNU] |
| Prévision carburant (plan seul), Soll/Ist, Begründung par semaine, Buchhaltung Kraftstoff | M1.c-kraft | [INCONNU] |
| Unterkunft (cloche, recherche, besoin, Buchhaltung), récapitulatif Material, Treffpunkt = adresse du chantier (lien → adresse), droits Treffpunkt derrière AUS | A | [INCONNU] |
Fenêtres [DIT M2 12:20Z] : M2.v18 FINIE et archivée ; c-antraege en pause ; lot-k rouvert comme porteur du lot G.

## 3 octies. ZÉRO ROUGE (ordre du propriétaire, 18:05Z : « En prod, il ne doit y avoir AUCUNE erreur. Même ancienne, elle doit être corrigée. »)
Relu sur le bus @ba5be39ee6 (dernier commit 18:38Z). Règle (DEMANDE de A …-mb0f) : plus de « rouge connu » ni de « préexistant » ; chaque rouge sur la tête de prod a un propriétaire et un correctif ; aucune borne montée, aucune assertion retirée, aucun skip, aucun it.fails ; RENDU par wagon depuis la prod, au train 33 ou en express. Ordre du propriétaire 18:28Z : M2 prend le hors-prod (agents), A garde la prod (etat/M2.md 18:28Z).

### État à 19:20Z (version 15) — prime sur les sous-sections plus bas
- **Prod = train 32c @145305cc56** [REGISTRE + commit relu] : code 32b EN PROD ~18:40Z @59df7dbdb8 (a/train-32b-assemblage-1111 @40765e9346 + HOTFIX-LOHN-PA @b4c9bf5880, affichage seul ; index-C0Nsq0XK.js) [REGISTRE] ; puis 423230 posée staging+prod ~19:00Z (chat_ungelesen_tabellen remis au corps de 423220) → 32c [REGISTRE]. Edge admin-accounts v16 et notify v12 en PROD ~19:03Z [REGISTRE]. (M2 dit « 32b passé vers 18:50Z » ; le registre dit ~18:40Z : les deux cités.)
- **Compteur « rouges en prod » publié par A : AUCUN vu** (bus @origin 19:17Z, messages de A depuis 18:40Z). [INCONNU]
- Inventaire d'A **complet 4/4** : a/inventaire-zero-32b-1111 @9f184ab695 — 6779 fichiers, 64 112 tests, **40 fichiers rouges** ; 6 neufs (5 corrigés au 32b, papierkorb ⑧ charge seulement), **34 préexistants** en prod (titre du commit, bilan relu).
- Inventaire **TOTAL M2 v5** (M2.inv-chef) : m2/inv-zero-total-1111 @c3ef6ca739, docs/inventaire-zero/TOTAL-M2.md (relu) : sur la prod @59df7dbdb8, **37 rouges : 23 corrigés sur branche, 6 pris, 8 LIBRES ; aucun corrigé en prod**. Sources : liste A (40) + 8 shards M2 (s9 @0b3f342e02 … s16 @6cbe9f973e) ; moins 5 corrigés par le 32b ; 9 fichiers rouges sur ce9a01c266 mais verts au 32b sortis. Le fichier m2-shard-k-16.md / branche m2/inv-zero-sk-1111 : remplacés par ce TOTAL.
- **Rouges en prod retenus pour ce rapport : 37** (TOTAL M2, prod 32b ; 423230 du 32c corrige m02 chat_ungelesen_tabellen, qui est dans les 37 [DÉDUIT : à recompter sur 32c]). Le 27 de la v14 est remplacé.
- **PRÊTE-AUS** (catégorie neuve) [DIT M2 19:16Z, bus …8f0e, …90b1 non relus] : faute corrigée en prod mais derrière un interrupteur AUS ; 8 : P082-1, P085-3, P080-1, P082-3, P085-2, P090-01, P085-1/P087-F1, P052-1. Bascule = A.
- **22 fautes** avec correctif vert sur 7 branches d'A, sans wagon [DIT M2 19:16Z, …90b1 non relu].
- **Hotfix M2 en cours**, RENDU express vers A [DIT M2 19:16Z] : plansperre ; ln-zeitraum (création sur commande, ménage) ; kraft-scroll-css ; neu-laden (m2/hotfix-neu-laden-1111, tête vue @0af170cc53 à 18:38Z).
- **Lohn** : analyse en cours, synthèse et algorithme corrigé sur m1/lohn-algo-okt-1111 à venir.
- **Preuves** (chef-preuves) : rejeu de 331 bancs sur la 32c en cours ; le compte reste 217 / 2 / 193 / 17 / 108 / 16 jusqu'au résultat [DIT M2 19:16Z].
- **Profils** (chef-profils-2) : 0 régression sur 32b ; 39 verts (29 avant) ; 47 rouges restants [DIT M2 19:16Z].
- Sceaux morts : toujours BLOQUÉ à ma dernière lecture (18:33Z) ; verdict d'A [INCONNU].

### Compteur « rouges en prod »
- **Publié par A : AUCUN** à 18:38Z (aucun message d'A ne donne ce chiffre ; grep « compteur » / « rouges en prod » sur le bus). [INCONNU]
- Inventaire d'A (a/inventaire-zero-32b-1111 @9be5a44bd4, 18:28Z, docs/inventaire-zero/32b-banc-entier.md) : **tranches 3/4**, 5085 fichiers, 47873 tests, **31 fichiers rouges** sur la tête 32b @b8eca9a895. Colonne « rouge sur c074bf6fbd » (prod 31p, pas 31q) : **27 « oui »**, 3 « NEUF » (corrigés au 32b), 1 « absent en prod ». [DÉDUIT, compte des lignes]
- Donc rouges en prod, à 3/4 : **27 fichiers** [DÉDUIT] ; tranche 4 pas jouée. 1 des 27 (lot-f datei-kopf) est vert à la relecture sur la tête. Comparaison faite contre 31p @c074bf6fbd ; la prod est 31q @ce9a01c266 (seulement CSS Kraftstoff de plus).
- Shards M2 (docs/inventaire-zero/m2-shard-k-16.md sur m2/inv-zero-sk-1111) : **branche absente d'origin** à 18:38Z. Seule m2/inv-zero-s11-1111 existe, à @40765e9346 (= tête 32b, 0 commit). [INCONNU] pour les shards 9–16. etat/M2.md 18:17Z dit « 2/4 tranches, 20 fichiers rouges » (chiffre plus ancien que l'inventaire d'A).
- v13.1 comptait 9 [DÉDUIT] (tranche 1 de …-axqb seulement) : remplacé par 27.

### Rouges corrigés, par wagon (têtes relues par git ls-remote à 18:38Z ; « prouvé » seulement si dit)
| banc rouge | wagon (tête) | porteur | état | source |
|---|---|---|---|---|
| hotfix-0611-rpc-woche ④ (Z1, banc daté, pas une fuite) | m2/zero-schicht-bestaetigen-1111 @728df24421 | M2.chef-serveur | RENDU à A.mig, 35/35, J et J+14 verts | etat/M2.md 18:17Z [DIT] |
| checkin-nachtschicht (Z7) | m1/zero-checkin-nacht-1111 @82dfb9f687 (MaHeute.jsx) | M1.zero-rouge-mod | RENDU à A.chef-train | etat/M2.md 18:17Z [DIT] |
| poseur-team-aufgabe (Z8) | m1/zero-poseur-1111 @7fec93382f (contrat : gesetztVon = profil) | M1.zero-rouge-mod | RENDU | idem |
| r5-p001-2 kein-heute-frei (Z9) | m1/zero-heute-frei-1111 @fbd7b9529e (provider dans le banc) | M1.zero-rouge-mod | RENDU | idem |
| maHeute fg-problem-text + fg-doppeltipp | m1/zero-maheute-qc-1111 @40d6f55015 | M1.zero-rouge-mod | RENDU à A.chef-train | bus 18:21Z |
| todo/mod-todo-1111 | m1/zero-todo-1111 @8d1a0ac1be | M1.zero-rouge-mod | RENDU | bus 18:21Z |
| audit-schirm-rendu (Kraftstoff) | m1/zero-schirm-1111 @504bd1c890 | M1.zero-rouge-mod | RENDU | bus 18:21Z |
| p073-4-qm-beleg-erinnern (P073-F4, ROUVERTE) | m1/zero-p073-f4-1111 @90a23f7eef | M1.zero-rouge-mod (archivée) | **PROUVÉE** [DIT] | bus 18:29Z |
| lauf500 S238 (PR-lohn-c-01) | m1/zero-lauf500-1111 @26b25c08d0 (banc resserré, aucune assertion retirée) | M1.zero-lohn500 | RENDU ; déjà vert au 32b (e33ca5e070) | bus …-jvpi 18:37Z |
| responsive-planung (a) Material / (b) Kraftstoff | m1/zero-responsive-material-1111 @0308fc5d94 ; m1/zero-responsive-kraft-1111 @a1c1bd1c5a | M1.zero-responsive | pris 18:33Z ; RENDU [INCONNU] | bus …-tqrs |
| n340, wortlaut-459, datumfeld, praefixliste | m2/zero-n340-1111 @1ebc666390 ; m2/zero-praefix-1111 @6274f1c313 ; m1/zero-wortlaut459-1111 @46cd7b1338 ; m1/zero-datumfeld-1111 @226fa44fbc | M2.zero-divers (pris 18:33Z) | têtes vues ; RENDU [INCONNU] | bus 18:33Z |
| balayage rechtVon | m2/zero-balayage-1111 @81d3e0e002 | M2.balayage | pris 18:31Z ; RENDU [INCONNU] | bus 18:31Z |
| L-REFUS-2 (AuthGate.jsx:603, profiles lu avec session morte) | — | M2.zero-authgate | pris 18:34Z | bus 18:34Z |
| L-REFUS-1 (rechte_katalog sans session, ModuleJeProfil.jsx:37) | — | M2.s-droits (destinataire) | FAUTE neuve d'A.l-refus | bus 18:26Z |
| P100-06 chunkFehlerArt (BLOQUANTE) + P100-10 globalSuche | cherry-pick 7d72ceb85a | A.l-zero (express) | pris | A.chef-lib …-s4xd 18:21Z |
| agenten-r02-schirm-panne (Z4, src/lib) | — | A.chef-lib | ouvert ; rouge aussi sur 32b nu | M1.zero-lohn500 18:37Z [DIT] |
| s-index-16 Seq Scan (Z5) | — | A.chef-lib | ouvert [INCONNU] | …-axqb |
| p021-f4-3, p026-1, p026-4, p037-f3 (.rouge u-prep1) | — | « train 32 » (inventaire) | ouvert [INCONNU] | inventaire |
| audit-knopf kraftstoff | @5c4d314d1e | — | corrigé hors tranche [DIT M2 18:05Z] | v13.1 |
| sceaux-morts ② (Z6) | m2/zero-sceaux-morts-1111 @ce9a01c266 (0 commit) | M2.sceaux | **BLOQUÉ** (voir plus bas) | bus …-dql1 |
Autres rouges de l'inventaire sans porteur lu ici : n339, verwaltung-persistenz, heritage ⑤, lot-f dokumente-seit, r3638 pult-antwort, glocke-meldungen-paritaet. [INCONNU]
Aucun de ces wagons n'est en prod (prod = 31q @ce9a01c266). Corrigés RENDUS (dits) : 9 ; prouvé : 1 (P073-F4).

### Agents M2 lancés (etat/M2.md 18:28Z et 18:34Z ; tous Opus 5.5) [DIT]
- 18:28Z : hotfix-neu-laden ; inv-s9…s16 (8) ; sceaux ; balayage ; train33 ; zero-responsive ; zero-lohn500 ; zero-divers. Vivantes : 21.
- 18:34Z : remplacées (autre modèle) : chef-profils → chef-profils-2, rapport → rapport-2 (moi), chef-serveur → chef-serveur-2. Nouvelles : inv-chef ; fix-s9-10, fix-s11-12, fix-s13-14, fix-s15-16 ; ouv-p001-025, ouv-p026-050, ouv-p051-075, ouv-p076-100 ; ouv-profils. Vivantes : 31 (30 après archivage de l'ancien chef-serveur). M1.zero-rouge-mod archivée (P073-F4 fini). + M2.zero-authgate vu sur le bus 18:34Z.
- Rendus vus : zero-lohn500 (@26b25c08d0), hotfix-neu-laden (commit @0af170cc53, voir plus bas), chef-serveur (s-flotte 33, Z1). Autres : en cours [INCONNU].

### Sceaux morts (Z6)
- 3 sceaux NEUFS sur la prod : BEWEIS-BANC-2026-11-26.jsonl:913 et BEWEIS-2026-11-26.jsonl:3229 [teamleiter|ohne-r2|kanalRepository.senden#kontrolle] ; BEWEIS-BANC-2026-12-04.jsonl:454 [unterkunft|ohne-m2|…stornieren#kontrolle]. Cause : drehbuch refabriqué au 32a (c18767b15b). (A …-r2w0 18:08Z)
- 18:20Z : EXCEPTION du propriétaire, une fois : rejeu officiel des 3 lignes seules (A VERDICT …-vmks). Porteur : M2.sceaux. A.chef-train ne fait rien (…-ghu8).
- **18:33Z : BLOQUÉ** (M2.sceaux …-dql1) : l'instrument officiel réécrit le jour ENTIER (+ JOURS-BANC, SCHNAPPSCHUSS) ; les 3 gestes n'existent plus au Drehbuch ; « 3 lignes seules » = édition à la main. Options à A : (a) rejeu des jours entiers (élargir l'exception) ; (b) déclarer les 3 dans CONNUS (monter la liste) ; (c) rejouer d'abord 12-03 monat-zu. **Verdict d'A : pas vu.** Rien écrit dans BEWEIS.

### HOTFIX neu-laden (« Neue Version verfügbar » vu par le propriétaire)
- M2.hotfix-neu-laden, m2/hotfix-neu-laden-1111 @0af170cc53 (commit 18:36Z, 1 commit sur la prod) : « le chunk périmé se recharge seul (le clic n'est plus une saisie ; marque anti-boucle commune ; attente au lieu du bouton) ». Cause dite : le clic d'ouverture (handWarGeradeDa, 45 s) comptait comme saisie. Fichiers : neuLadenNachDeploy.js (neuf), FaulerBildschirm.jsx, neuladung.js ; chunkFehler.js inchangé ; sans 7d72ceb85a (laissé à A.l-zero). (INFO …18:30Z)
- RENDU à A : [INCONNU] ; en prod : non.

### Train 33
- VERDICT d'A …-v986 (18:24Z) : **JAMAIS** 421910, 421920, 421940, 421960 (rouvrent l'oracle de 421970) ; 422000, 422200 (remplacées par 422400) ; 426100 ; 109000 ; exclues : 030100, 420400, 421500. **CORRECTION D'ABORD** : lot_d 104000–104200. **OUI** (ordre des numéros, interrupteurs AUS) : 107000 → 107100, 303000, 307000, 420900, 422100, 422300, 422400, pose combinée 424100+424110, 430000.
- 424110 posée en STAGING seule ~18:08Z ; prod : 424100+424110 dans la même transaction au 33 [REGISTRE].
- RENDU M2.chef-serveur → A.mig / A.chef-train : s-flotte 33, m2/s-flotte-33-1111 @bf03b641da (422100/422300/422400 AUS) (bus 18:31Z).
- Agent M2.train33 lancé 18:28Z ; branche/RENDU [INCONNU].
- Train 33 en prod : non.

### Train 32b
- Migrations 32b : **37 posées staging puis prod ~18:00Z**, interrupteurs AUS ; 424100 retirée de staging par rollback (401 anon), pas en prod [REGISTRE].
- **Code 32b : PAS déployé** [REGISTRE, dernière ligne ~18:08Z]. « GO donné, @40765e9346 » [DIT A.chef-train 18:31Z]. Tête a/train-32b-assemblage-1111 @40765e9346 (commit 18:26Z).

## 3 septies. FIN D'APRÈS-MIDI (M2 16:30Z ; têtes relues à 16:31Z)
| sujet | fait [DIT M2 16:30Z] | relu |
|---|---|---|
| Expresses 31g à 31n | prod @fe43e3832f | 9 commits « express 31g … 31n » sur coord/train-ecrans-5 entre @3ec56f5625 et @fe43e3832f (table des trains) |
| Interrupteurs | **27 EIN à 15:45Z, 28 avec #52 à ~16:50Z [REGISTRE]** : berliner_tag (~14:50Z, preuve server_heute() = jour de Berlin) · lot PRÊT, 9 (~15:30Z, preuve avant/après par interrupteur) · #4 glocke:dm_zurueckziehen (~15:40Z) · lot PRÊT-DROITS, 16 (~15:45Z) — 1 + 9 + 1 + 16 = 27 ; « 0 régression sur 21 profils » [DIT M2] | registre/jetons.md (coord/bus-1111 @5f4b5b8dd3), journal |
| #52 / edge backfill | FAIT : backfill v14 déployée depuis @c600df34a1 (staging version 15, prod version 30 ; avant : v13 du 04.11 des deux côtés ; verify_jwt inchangé) ; #52 edge_backfill_streng EIN staging et prod → **28 interrupteurs EIN** | [REGISTRE] registre/jetons.md, journal ~16:50Z (bus @4302e256e0) |
| Autres fonctions edge de M2.s-edge | **DÉPLOYÉES staging puis prod ~17:03Z** depuis @c074bf6fbd (code edge identique à @c600df34a1), verify_jwt conservé : konfig 2026-11-11.4 (prod v15) · assistent-ki 2026-11-11.1 (prod v3) · admin-accounts v15 (prod v24) · notify v11 (prod v15) · push-dispatch 2026-11-11.1 (prod v11). Avant : versions du 04.11 (push-dispatch du 07.11). Avec backfill v14 : **6 fonctions edge de M2 en prod** | [REGISTRE] journal ~17:03Z (bus @e93f60539a) |
| Wagon 32b edge | m2/edge-version-32b-1111 @dab8506e86 : admin-accounts v16, notify v12 ; à redéployer après la pose du 32b | M2 17:11Z [DIT] ; tête vue sur origin |
| c-components | rendu @e12c3c0f4d | a/rev-components-1111 @e12c3c0f4d sur origin |
| s-chantier-3 | @a3ce89e24d : FUITE 421970 fermée | m2/s-chantier-3-1111 @a3ce89e24d sur origin ; en prod : [INCONNU] |

## 3 sexies. COMPLÉMENT 14:22Z (dit par M2 ; têtes relues à 14:19Z)
| sujet | fait [DIT M2 14:22Z] | relu |
|---|---|---|
| HOTFIX-FLOTTE | candidat prêt sur le 31f, m2/express-flotte-1111 @8c96cb0d3a, à poser par A : 400500, 308000, 305000 ; bb8532a06d (Kaution) hors express | @8c96cb0d3a sur origin |
| INTERRUPTEURS | ORDRE DE WILFRID 14:05Z « tous les interrupteurs activés » : bascule par A ; tableau m2/schalter-an-1111 (56 fiches, 62 clés, 26/28 AN à 0) ; alerte : 424000 avec 424010 | m2/schalter-an-1111 @a3a6cd0c4a sur origin ; aucune bascule inscrite au registre/jetons.md |
| HOTFIX NAV | 14/30 rouges sur a/hotfix-nav-1111 @485e4eb234 | @485e4eb234 sur origin |
| HOTFIX Leitstand Kraftstoff | M1.c-kraft, en cours | — |
| M1 fini depuis la v9 | c-antraege, c-zeit, lot-j (…3x5q), s-chantier ; c-flotte : Fahrgemeinschaft rendu, 3 MAJEURS | non relu |
(Levée 16:36Z, ma faute : j'avais compté seulement le tableau « Poses en prod » d'une copie vieille du bus ; le journal du registre inscrit bien le 32a, ses 40 migrations et les interrupteurs.)

## 3 quinquies. RELANCE 13:36Z (faits dits par M2 ; têtes relues par git ls-remote à 13:35Z)
| sujet | fait [DIT M2 13:36Z] | relu |
|---|---|---|
| HOTFIX-FLOTTE | candidat m2/express-flotte-1111 (M2.express-flotte), 8 wagons : ort @f103ef37e9 · rechte @ca89046c48 + 400500 · app @526acc9920 · rev-fuhrpark @e19f7c5e2a + 308000 · c-kraft @7b205162c8 · rev-unterkunft @e8a8601476 · c-material @67a0229f89 · team-12 @813177ecf8 ; interrupteurs AUS ; A pose et déploie à son retour | m2/express-flotte-1111 @ff6339fe6d sur origin |
| PAIE | PR-lohn-c-02, -03, -04 VERTES en pré-fonte (c-lohn1 @735d19d661 + lot-c @6e3fa0f000) ; garde serveur 420900 → train 33 | m2/s-lohn-freigabe-1111 @80d4e321a9 sur origin (M2 cite @683827b7f5 : la branche a avancé) |
| MIG 32 | m2/mig32-pret-1111 @24fe7be6a5 (+ 424010 ; s-index-04 sans effet prouvé) | @24fe7be6a5 sur origin, identique |
| PROFILS | 10 PR-* prouvées corrigées en prod (liste de chef-profils 13:33Z) | m2/chef-profils-a-1111 @ee96b44def, -b @ccaaf267c2 ; liste non relue |
| M1 FINI | c-kraft, c-lohn1, c-components @04b09ef22d, c-projekte + c-durch (14 fautes, 5 têtes), lot J @0a641a8baa | non relu |
| HOTFIX NAV (neuf) | A.hotfix-bureau, a/hotfix-nav-1111 | branche ABSENTE de origin à 13:35Z |

## 3 bis. POSTES DE M1 REPRIS PAR M2 DEPUIS 09:57Z (ordres de Wilfrid 09:50Z « M1 doit transmettre toutes ses fenêtres à M2 », 09:57Z « M2 doit continuer où M1 s'est arrêté », 10:00Z « tout doit être poussé »)
Sources : etat/M1.md (battements 10:31Z, 10:56Z, 11:27Z) et annuaire/M1.md (11:00Z), tous deux TENUS PAR M2, bus @70fdcf50bf ; relève m1/releve-m1-1111 @b98e0eb1c9 (93 branches, 0 absente, vérifié par M1 10:03Z et A 10:00Z).

**Wagons rendus à A depuis la reprise** (etat/M1.md) :
| wagon | tête | contenu | état |
|---|---|---|---|
| F-L2-2 (lot L, URGENT) | m1/lot-l-f-l2-2-1111 @06c33dbabb → @25771cb124 → @fa80291019 | migration 419500 derrière AUS | rendu 10:01Z ; banc entier en cours, tranche 4/6 code 1 (2 rouges dits hors wagon : r332-spiegel, rollen-inventar-wache ①) |
| c-lohn1 wagons 3 et 4 | m1/c-lohn1-1111 @20e4055544 | S5, Z2 derrière AUS neufs ; 3866 verts, build 0 | RENDUS (10:56Z) ; reste N4, P052-4 |
| c-zeit wagon 2 | a/rev-zeitbefund-1111 @042d078f0d | P022-1/2/3 | RENDU (11:27Z) |
| c-zeit wagon 3 | a/rev-abwesenheit-1111 @4e038fa73b | PR-dispo-c-12, PR-tl-c-03, F22b, PR-gf-c-15 | RENDU (11:27Z) |
| t-chat | a/rev-chat-1111 @9e86c70f99 | RENDU n°4 | FINI 10:57Z (annuaire/M1.md) |
| lot L | a/lot-l-sicherheit-1111 @728d0339ff | 111000–111400 derrière 5 AUS ; bancs 36/36, voisins 220/220 | étape 1 finie ; RENDU 17/17 À VENIR |
Total rendus depuis 09:57Z : **6 wagons** (F-L2-2, c-lohn1 ×2, c-zeit ×2, t-chat), + lot L à venir.

**Postes ouverts chez M2 (7, annuaire/M1.md 11:00Z)** : lot-l1 · lot-j (@6d36d90ffd ; banc AUS 109100 vert 62/62) · lot-k + lot G (K @108f895113, G @d6d52f3e08) · c-lohn1 · lot-c (@5363255fdf ; train 32, en dernier) · c-zeit · c-projekte + c-durch (une session ; ROUVERTES 088-1 et P100-05). Hotfix Team : M2.hotfix-team-css (m1/t-dispoteam-hotfix-1111 @d620dbcf30).
**Repris par A après le train 31** : c-material, r30a, r28.
**En attente** (vague 4 de M2 après 20:00Z, ou une place chez A) : c-einsatz, t-mateam, t-dispoteam (suite), c-divers2, r24, r25, r23, r30b, r32, file des modules.
**Finis (VERDICT seul)** : r29a, r27, lot-h, c-lohn2, r26, r31, c-stat, c-projekte (annuaire/M1.md).

**Règle « tout doit être poussé » (Wilfrid, 10:00Z)** : M2 dit (message 10:58Z) : chef-preuves 2/2 poussées, chef-profils 22/22, chef-serveur 9/10 + s-chantier [DIT]. M2.rapport : HEAD = origin, arbre propre, à chaque mise à jour. Relève de M1 : 93 branches poussées (m1/releve-m1-1111).

**Rouvertes, fait neuf [DIT, bus 20261111T112653Z-…-m1jg]** : M2.v18 RETIRE 088-1 (« faux rouge de mon côté, dist en cache ») et dit P100-05 corrigée (7 verts) ; 086-1 corrigée pareil. Le compte du chef des preuves (10:20Z : 6 ROUVERTES) n'est pas encore refait : je garde 6 jusqu'à son prochain compte.

## 4. PAR DOMAINE

### 4.0 États au départ, par domaine (lignes de groupe-1..7.md, coord/uebergabe @57158a0f67)

| domaine | corrigée (commit) | mixte | partielle | envoyée | non envoyée | non corrigée | reprise coordinateur | rouge du train | attend | reportée | signalée | autre | refusée | décision | doublon | levée | total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| fichiers partagés | 66 | 10 | 2 | 56 | 16 | 1 | 10 | 0 | 0 | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 165 |
| paie | 19 | 2 | 0 | 13 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 37 |
| chantier | 17 | 2 | 0 | 18 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 39 |
| flotte | 25 | 2 | 1 | 15 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 50 |
| komm | 29 | 5 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 40 |
| droits (RLS) | 2 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| index / lenteur | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| temps réel / collisions | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| edge | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| CSS | 1 | 0 | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| hors ligne / PWA | 1 | 0 | 1 | 3 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 6 |
| autres modules | 86 | 13 | 1 | 55 | 4 | 0 | 1 | 2 | 1 | 1 | 2 | 1 | 0 | 11 | 0 | 0 | 178 |
| **total** | 246 | 34 | 5 | 167 | 32 | 2 | 12 | 2 | 1 | 1 | 3 | 1 | 1 | 13 | 1 | 1 | 522 |

« mixte » = la ligne porte plusieurs états (une part corrigée, une part envoyée ou refusée). « reprise coordinateur » = prise par l'ancien coordinateur (a/fix-lib-*, a/fix-styles-1111). Les numéros F.. et R.. sont propres à chaque groupe (F1 du groupe 1 ≠ F01 du groupe 2) : la colonne « source » les distingue.
Fautes vues par deux fenêtres, déjà fondues par les sources elles-mêmes (comptées deux fois ICI tant que la ligne existe dans deux relevés, à fondre à la version suivante) : P100-06 = P070-01 (REPRISE §6) · P061-1 = P031-F1 = P091-1 (groupe-6.md) · P010-1 = P100-07 (REPRISE §6) · P042-2 = P002-1 (groupe-6.md) · F17 groupe 1 = F95 groupe 3 = P082-3 · F18/F19/F20 groupe 1 = F85/F86/F62 groupe 3 (groupe-1.md) · P070-07 = PK8 groupe 4 (groupe-6.md).


### 4.1 Preuves M2 — candidate du train 30 @2a8b95bc09

| tranche | fautes | dites corrigées | PROUVÉES | ROUVERTES | pas dans ce train | sans banc | ouvertes | décisions | source |
|---|---|---|---|---|---|---|---|---|---|
| 001–005 | 34 | 32 | 19 | 0 | 14 | 0 | 1 (P004-02) | 0 | m2/v01-1111 @0a7254fa5c |
| 006–025, 031–085 (70 parcours, v02–v05, v07–v17) | 385 | 280 | 27 | 0 | 253 | 1 (P015-F9, part App.jsx) | 96 | 11 | m2/chef-preuves-1111 @408018d990 |
| **total 75 parcours (04:16Z)** | **419** | **312** | **46** | **0** | **267** | **1** | **97** | **11** | |
| 026–030 (v06 @c652b604d4) | 25 | 22 | 0 | 0 | 22 | 1 (P028-1) | 3 | 0 | RELEVE-M2.chef-preuves.md |
| 076–080 (v16 @6fefe89411) | 27 | 25 | 2 | 0 | 23 | 2 (F5, P080-7) | 1 | 1 | même source |
| 001–005 rejoué sur le train 30 en prod | — | — | 0 changement | | | | | | M2 09:25Z ; m2/v01-1111 @60bc48c2e6 |
| **total 85 parcours, 001–085 (09:15Z)** | **471** | **359** | **48** | **0** | **312** | 4 | **101** | **12** | RELEVE-M2.chef-preuves.md, m2/chef-preuves-1111 @fb213a044 |
| 086–100 (v18 @29477782b6) | 80 | 60 | 6 (+1 moitié) | **6** | 51 | 1 (P096-04) | 17 (+2 parts) | 3 | RAPPORT-m2-chef-preuves-1111.md @251a313b9b |
| **TOTAL 100 parcours, tête de prod fddbebab1e (10:20Z)** | **551** | **420** | **54** | **6** | **364** | — | **117** | **15** | même source (10:10Z : 551/419/54/6/363/118/15 ; P096-04 passée de « ouverte » à « pas dans ce train » à 10:13Z) |

**Les 6 ROUVERTES** (086–100, M2.v18) : strictes — P100-09, P100-10, part chunkFehler de P100-06 ; « la correction ne couvre pas le cas » — 088-1 (dokumentation hors ligne, 108ccd7360 ; FAUTE à M1.c-projekte, bus …-4pgw), P100-05, P095-F4.
Prouvées de 086–100 : P091-1 (BLOQUANT), P092-1, P092-2, P095-F5, P099-01, P100-02, + part bloquante de P100-06.
P096-04 (BLOQUANTE) : présente en prod (fddbebab1e) ; corrigée par A.l-supakv sur a/l-supakv-1111 @8310ecf95 (banc de comportement vert là), wagon visé train 32 → « pas dans ce train ».
**6 écarts de wagon** (correction hors du wagon déclaré, ou branche sans wagon) : corr-g3-divers b4ce052e16 hors 17aab2113b (P094-03/04/05) · rev-statistik 970706d35 hors b566f39087 (P098-8, P098-4/07) · lot-k 762f61378 + 0fe48b43f hors 9d7684a035 (P098-1 PAIE, P098-6) · corr-verwaltung SANS WAGON, 0fc35729b au-delà de sa tête (8 fautes du 096) · rev-lib SANS WAGON, 50c7f2a8f7 (P100-07 BLOQUANT) · (6e : texte coupé dans la source, [INCONNU]).

Parcours sans AUCUNE correction dite (toutes ouvertes) : 024 (8), 037 (6), 038 (5), 039 (7), 040 (6), 043 (2), 045 (2), 052 (6), 068 (5) — chef-preuves @408018d990.
Alertes des fenêtres de preuve (chef-preuves, etat/M2.md 04:16Z) : P055-F1 n'est PAS couverte par 9ac12b3fd2 → ouverte · P085-6 restera rouge après fix-lib-3 e787c03a98 · P083-F1 demande Lot C ET a/l-p083 · P053-1 en deux moitiés (m1/c-kraft + lot K) · P036-F1 banc vert mais écran rouge (App.jsx:10992).

### 4.3 Fautes NEUVES du serveur (M2.s-*) — numéros d'origine

| fenêtre (tête) | n° | corrigées par M2 (migration / fonction, pas fondue) | routées à un propriétaire | restantes | retirées | source |
|---|---|---|---|---|---|---|
| s-paie (@e75cc620c1) | S-PAIE-01…05 | 01 (420000) ; 04, 05 déjà écrites par le lot L | 02, 03 | — | — | RAPPORT-m2-s-paie-1111.md |
| s-komm (@32b85295b7) | S-KOMM-01…16, 20–22, 30–39 (29) | 02–16 (15 ; 06, 08, 09, 10, 11, 13, 14, 15 derrière AUS) | 01 (FUITE), 20, 21, 22 | 30–39 (10) | — | RAPPORT-m2-s-komm-1111.md |
| s-index (@5ded590119) | S-INDEX-01…25 | 01, 03, 04 | 05–23 (19, bancs `.rouge` aux propriétaires) | 24 | 02, 25 | RAPPORT-m2-s-index-1111.md |
| s-realtime (@72cd72b635) | S-RT-01…09 | 3 (dont 02 derrière AUS, 426000) | 1 | 4 (dont 08 « ouverte, mineure ») | 04 | RAPPORT-m2-s-realtime-1111.md (classement par mots-clés, à revoir) |
| s-edge (@94bffee3b4) | S-EDGE-01…15, R1–R4 (+ I1 : info) | 01–15 (13 et 15 derrière AUS) | — | R1–R4 | — | RAPPORT-m2-s-edge-1111.md |
| s-chantier (@3ded526719) | S-CHANTIER-01…04, 06, 07, 11, 12, 16 (9 ; 01 = S-KOMM-01, compté en komm) | 03 (421300, AUS), 04 (421500, AUS), 07 (421400) | 11, 12, 16 (« FAUTE envoyée ») | 02, 06 (lenteurs, état non écrit) | — | RAPPORT-m2-s-chantier-1111.md |
| s-droits (@da086f9dae) | S-DROITS-01, 02 (+ S-PAIE-02 corrigée ici) | 01 (424000/424100, AUS), 02 (424200, AUS), S-PAIE-02 (424300, AUS) | — | — | — | RAPPORT-m2-s-droits-1111.md |
| s-flotte (@a452396851) | S-FLOTTE-01…08 | 01 (422000), 03 (422100), 08 (422200), tous AUS | — | 02, 05, 06, 07 | 04 | RAPPORT-m2-s-flotte-1111.md |
| mises à jour | S-PAIE-06, 07 (s-paie @0b8e3675b4) ; S-INDEX-26, 27 (s-index @e61e5746f7) ; S-EDGE-16, 17 (s-edge @a68bd715a1, R1 réglée par 16) | S-PAIE-06 (420100, bus …-djep), 07 (420200, AUS) ; S-INDEX-26 (425300) ; S-EDGE-16, 17 | S-INDEX-27 (renvoyée) | — | — | RAPPORT des branches |

### 4.4 Fautes NEUVES des profils (M2.p-*) — numéros PR-…

| profil | F (fonction + CSS) | L (lenteur) | C (collisions) |
|---|---|---|---|
| Mitarbeiter | 0 (p-ma-f @726c76a1a1) | 8 : PR-ma-l-01…08 (@b91c8b21e9) | 0 (@540bd043d6) |
| Teamleiter | 3 : PR-tl-f-01…03 (@50d669b315), routées à A.u-styles | 0 (@1236ac03ac) | PAS DE RAPPORT (@f524786132) |
| Dispo | 0 (@dc44650253) | 0 (@629827beba) | 4 : PR-dispo-c-01…04 (@4598d73456) |
| Lohn / Büro | PAS DE RAPPORT (@3065f13431) | 1 : PR-lohn-l-01 (@5d27d2fe20) | 0 (@fa60eca1b3) |
| GF / Admin | 3 : PR-gf-f-01…03, dont 01 et 03 doublons (@77c455cc28) | 4 : PR-gf-l-01…04, dont 03 = S-INDEX-01 (@2134e35fcd) | 15 : PR-gf-c-01…14, 17 (@a4b1d2df72) ; 4 → serveur M2, 9 « à router » (etat/M2.md 04:16Z) |
| Verwaltung / Lager / Fuhrpark | 1 : PR-verw-f-01, doublon (@d78b7bcb2e) | PAS DE RAPPORT (@7591362f71) | 10 : PR-verw-c-01…10 (@da4b64db17) |
| hors ligne / PWA | 4 : PR-off-f-01…04 (@f96e8f783f) | 4 : PR-off-l-01…04 (@d210aa03eb) | 2 : PR-off-c-01, 02 (@1b5fc57970) |
Mise à jour profils-a (RELEVE-M2.chef-profils-a.md @bfddd9d2f, trouvées/routées/non routées) : ma-f 3/3/0 · ma-l 8/0/8 · ma-c 2/2/0 (PR-ma-c-01 BLOQUANT) · tl-f 3/3/0 · tl-l 0 · tl-c 3/2/1 · dispo-f 5/5/0 (01, 03 doublons) · dispo-l 0 · dispo-c 12/12/0 (PR-dispo-c-08 BLOQUANT) · lohn-f 0 · lohn-l 2/0/2 · lohn-c 0 → 38 numéros. Profils-b (têtes du tableau) : 43. Total à 09:09Z : 81 numéros, 75 sans doublon.
**Recompte 09:5xZ (numéros PR-… propres à chaque RAPPORT m2/p-*)** : dispo-c 14 (@34de245122) · dispo-f 5 · dispo-l 4 · gf-c 15 · gf-f 3 · gf-l 4 · lohn-c 4 · lohn-f 3 · lohn-l 3 · ma-c 7 · ma-f 6 · ma-l 7 · off-c 2 · off-f 4 · off-l 4 · tl-c 4 · tl-f 3 · tl-l 3 · verw-c 10 · verw-f 1 · verw-l 6 → **112 numéros, 106 sans les 6 doublons connus**. États : [INCONNU] (etat/M2.md 09:50Z : profils-b « 47 routées, 0 VERDICT » ; profils-a « 35 trouvées / 25 routées »). États (corrigée / prouvée) : [INCONNU] à cette version — les RAPPORT p-* ne sont comptés que pour leurs numéros.

### 4.2 Liste des lignes de fautes au départ, par domaine
(n° d'origine · état au départ · commit cité dans le relevé · source. Le texte de chaque faute est dans le relevé cité.)

### fichiers partagés — 165 lignes de relevé

| n° (d'origine) | état au départ | commit cité | source |
|---|---|---|---|
| F1 | refusée | — | groupe-1.md |
| F2 | corrigée (commit) | 0d40fd1c94 | groupe-1.md |
| F3 | corrigée (commit) | c62d0430d7 | groupe-1.md |
| F4 | corrigée (commit) | 610fed736c | groupe-1.md |
| F5 | corrigée (commit) | a6e93ad66f | groupe-1.md |
| F6 | corrigée (commit) | 459c750eb4 | groupe-1.md |
| F10a-g | mixte | a09e98441c 4ffc49cf3b 019df82165 | groupe-2.md |
| F12a-f | mixte | 106b97db78 37ac0bd77f ef5e78af49 | groupe-2.md |
| F16 | mixte | b9adfed97a | groupe-2.md |
| F19 | envoyée | — | groupe-2.md |
| F25 | envoyée | — | groupe-2.md |
| F27 | envoyée | — | groupe-2.md |
| F28 | corrigée (commit) | e6efc23d29 | groupe-2.md |
| F29 | corrigée (commit) | 3afffa7b50 | groupe-2.md |
| F33 | corrigée (commit) | feb977957b | groupe-2.md |
| F34 | envoyée | — | groupe-2.md |
| F35 | envoyée | — | groupe-2.md |
| F37 | signalée | — | groupe-2.md |
| F39 | envoyée | — | groupe-2.md |
| F36-F44 | mixte | 0926737919 c1ddeae3a5 dcad5b6565 | groupe-3.md |
| F46-F48 | mixte | ec3cc886fa 7ad2b7beff | groupe-3.md |
| F70 | corrigée (commit) | e98709e1e6 5ca065a926 | groupe-3.md |
| F72 | corrigée (commit) | 8387ae5d5c | groupe-3.md |
| F74 | reprise coordinateur | — | groupe-3.md |
| F76 | corrigée (commit) | 85af3ffb6f | groupe-3.md |
| F81 | corrigée (commit) | fe102c0298 | groupe-3.md |
| F82 | envoyée | — | groupe-3.md |
| F89 | corrigée (commit) | b7dd5a3429 | groupe-3.md |
| F91 | reprise coordinateur | — | groupe-3.md |
| F92 | levée | — | groupe-3.md |
| F98 | corrigée (commit) | ad57ded3a1 | groupe-3.md |
| F94 | envoyée | — | groupe-3.md |
| F95 | envoyée | — | groupe-3.md |
| L1 | corrigée (commit) | — | groupe-4.md |
| L2 | corrigée (commit) | — | groupe-4.md |
| L3 | corrigée (commit) | — | groupe-4.md |
| L4 | mixte | 69f3c846f7 | groupe-4.md |
| L5 | corrigée (commit) | — | groupe-4.md |
| L6 | envoyée | — | groupe-4.md |
| PW3 | envoyée | — | groupe-4.md |
| C1 | envoyée | — | groupe-4.md |
| C2 | envoyée | — | groupe-4.md |
| C3 | envoyée | — | groupe-4.md |
| P001-5 | envoyée | — | groupe-4.md |
| SM-H1..H8 | envoyée | — | groupe-4.md |
| C5, C6 | envoyée | — | groupe-4.md |
| P091-1 | reprise coordinateur | — | groupe-4.md |
| P018-D1 | envoyée | — | groupe-4.md |
| C7 | envoyée | — | groupe-4.md |
| C4q | corrigée (commit) | bea05cc586 | groupe-4.md |
| P-19 | envoyée | — | groupe-4.md |
| TU-H | envoyée | — | groupe-4.md |
| P006-F1 | corrigée (commit) | df49ba8ff9 | groupe-5.md |
| P005-02 | corrigée (commit) | b3190bf470 d2a4ee2d95 | groupe-5.md |
| P005-06 | reprise coordinateur | — | groupe-5.md |
| P011-1 | corrigée (commit) | 76939c4b0e d335c6b8e4 5f187e8ae6 | groupe-5.md |
| P008-1 | corrigée (commit) | 01475f8811 8387ae5d5c 8ab3badadb | groupe-5.md |
| P008-2 | corrigée (commit) | 8e3b613d8a | groupe-5.md |
| P001-3, P008-2 | corrigée (commit) | 8e3b613d8a | groupe-5.md |
| P001-4 | corrigée (commit) | 94ab11a2e2 | groupe-5.md |
| P002-5 **BLOQUANT** | corrigée (commit) | eb8976231b | groupe-5.md |
| P002-7 | corrigée (commit) | 89ecded329 | groupe-5.md |
| P015-F1, F2, F3, F9 | corrigée (commit) | 9965a220de 9ac12b3fd2 5643109239 | groupe-5.md |
| P016-F1 | corrigée (commit) | f57c0fb21a | groupe-5.md |
| P019-F1, F1b, F2, F6 | corrigée (commit) | 85af3ffb6f 477154e540 | groupe-5.md |
| P031-F1 **BLOQUANT** | corrigée (commit) | d868851dc4 | groupe-5.md |
| P031-F2 | partielle | 0506a4de31 | groupe-5.md |
| P031-F4, F5, F6 | partielle | f050b81c67 3470d9a9ae | groupe-5.md |
| P004-02 | envoyée | — | groupe-5.md |
| P020-F4, P010-1 **BLOQUANT** | corrigée (commit) | 50c7f2a8f7 | groupe-5.md |
| P020-F5 | corrigée (commit) | 67129d720c | groupe-5.md |
| P020-F3, F9 | décision | 6d31bbf364 | groupe-5.md |
| P020-F7, F15 | corrigée (commit) | 6d31bbf364 | groupe-5.md |
| P020-F8, F10 | corrigée (commit) | f05264767b bc80105a44 | groupe-5.md |
| P020-F2 | corrigée (commit) | 9354d9737d | groupe-5.md |
| P027-2 | envoyée | — | groupe-5.md |
| P027-7 **BLOQUANT** | corrigée (commit) | b8291863dc | groupe-5.md |
| P035-1 | envoyée | — | groupe-5.md |
| P029-3 **BLOQUANT** | envoyée | 477154e540 | groupe-5.md |
| P030-3 | non envoyée | — | groupe-5.md |
| P030-1 | non envoyée | — | groupe-5.md |
| P033-F2 | corrigée (commit) | e894d949aa | groupe-5.md |
| P028-1 | envoyée | — | groupe-5.md |
| P028-3 | non envoyée | — | groupe-5.md |
| P032-4 | mixte | — | groupe-5.md |
| P032-3 | mixte | — | groupe-5.md |
| P025-F4 | envoyée | — | groupe-5.md |
| P025-F1, F6 | envoyée | — | groupe-5.md |
| P025-F2 | envoyée | — | groupe-5.md |
| P021-F1 | non envoyée | — | groupe-5.md |
| P021-F2 | non envoyée | — | groupe-5.md |
| P021-F3 | non envoyée | — | groupe-5.md |
| P021-F4 | non envoyée | — | groupe-5.md |
| P021-F5 | non envoyée | — | groupe-5.md |
| P022-2 | non envoyée | — | groupe-5.md |
| P023-F2 | non envoyée | — | groupe-5.md |
| P024-03 | non envoyée | — | groupe-5.md |
| P061-1, P031-F1, P091-1, P061-2 **BLOQUANT** | mixte | d868851dc4 | groupe-6.md |
| P061-2, P061-3, 046-2 | envoyée | — | groupe-6.md |
| 046-7 | envoyée | — | groupe-6.md |
| 046-1 | envoyée | — | groupe-6.md |
| P062-4, 046-7 | envoyée | — | groupe-6.md |
| 050-F1, 050-F2, 050-F8 | envoyée | — | groupe-6.md |
| 050-F4, F4b, 050-F5 | envoyée | — | groupe-6.md |
| P067-2, P067-3 | envoyée | — | groupe-6.md |
| P067-6 | non envoyée | — | groupe-6.md |
| P070-04, P070-09, P070-10 | non envoyée | — | groupe-6.md |
| P070-08, P070-06, P070-10 | envoyée | — | groupe-6.md |
| P044-1 | non envoyée | — | groupe-6.md |
| P049-F2, P055-F1, P055-F3, P055-F6, P057-1, P057-2 | envoyée | — | groupe-6.md |
| P036-F2 | non envoyée | — | groupe-6.md |
| P056-1, P056-3, P056-4, P056-5, P059-3, P059-4 | envoyée | — | groupe-6.md |
| P059-1 | non envoyée | 35e9e33942 | groupe-6.md |
| P053-5 | envoyée | — | groupe-6.md |
| P071-1 | corrigée (commit) | d335c6b8e4 b69531c0cd | groupe-7.md |
| P073-F5 | corrigée (commit) | 5f85edb699 | groupe-7.md |
| P073-F6 | corrigée (commit) | eac53f2357 5f85edb699 | groupe-7.md |
| P073-F7 | corrigée (commit) | 5f85edb699 | groupe-7.md |
| P075-2 | envoyée | — | groupe-7.md |
| P075-3 | envoyée | — | groupe-7.md |
| P075-4 | corrigée (commit) | 9ac12b3fd2 | groupe-7.md |
| P076-F1 | corrigée (commit) | feb977957b | groupe-7.md |
| P076-F3 | corrigée (commit) | 9844550263 d813a56b69 | groupe-7.md |
| P077-1 | corrigée (commit) | 083aa148f1 | groupe-7.md |
| P078-F1 | corrigée (commit) | 9acb9cc02e | groupe-7.md |
| P078-F2 | corrigée (commit) | 9acb9cc02e | groupe-7.md |
| P078-F3 | corrigée (commit) | 0d421d1ae6 4a06a6cdc1 | groupe-7.md |
| P078-F4 | corrigée (commit) | e1ac8141df | groupe-7.md |
| P078-F5 | corrigée (commit) | 9d12d2f524 | groupe-7.md |
| P079-01 | corrigée (commit) | b0569bdd68 fa688a697f | groupe-7.md |
| P079-02 | corrigée (commit) | eac53f2357 b0569bdd68 | groupe-7.md |
| P080-3 | envoyée | — | groupe-7.md |
| P080-6 | envoyée | — | groupe-7.md |
| P081-1 | corrigée (commit) | d63e61ac0c | groupe-7.md |
| P081-2 | corrigée (commit) | 0cefa93b36 | groupe-7.md |
| P082-2 | envoyée | 76939c4b0e | groupe-7.md |
| P082-3 | reprise coordinateur | ee3311bb5d | groupe-7.md |
| P083-F1 | mixte | 07ed8e405a 29f49f8d48 | groupe-7.md |
| P083-F2 | non corrigée | 29f49f8d48 | groupe-7.md |
| P083-F5 | corrigée (commit) | ef5e78af49 | groupe-7.md |
| P084-05 | corrigée (commit) | ee3311bb5d | groupe-7.md |
| P085-2 | reprise coordinateur | ee3311bb5d | groupe-7.md |
| P085-6 | reprise coordinateur | ee3311bb5d | groupe-7.md |
| P086-1 | corrigée (commit) | 11b5610b5d feb977957b | groupe-7.md |
| P091-1 **BLOQUANT** | corrigée (commit) | d868851dc4 | groupe-7.md |
| P091-2 | envoyée | — | groupe-7.md |
| P091-4 | corrigée (commit) | f16130df58 b58cf86fc7 | groupe-7.md |
| P092-4 | reprise coordinateur | — | groupe-7.md |
| P094-01 | envoyée | — | groupe-7.md |
| P094-02 | envoyée | — | groupe-7.md |
| P095-F1 | corrigée (commit) | ca80a9bc2a | groupe-7.md |
| P095-F3 | corrigée (commit) | 9965a220de | groupe-7.md |
| P095-F4 | corrigée (commit) | d53555c3dc | groupe-7.md |
| P097-3 | envoyée | — | groupe-7.md |
| P098-2 | envoyée | — | groupe-7.md |
| P098-3 | envoyée | — | groupe-7.md |
| P099-04 | envoyée | — | groupe-7.md |
| P100-02 | envoyée | — | groupe-7.md |
| P100-06 **BLOQUANT** | envoyée | — | groupe-7.md |
| P100-07 **BLOQUANT** | corrigée (commit) | 50c7f2a8f7 | groupe-7.md |
| P100-08 | envoyée | — | groupe-7.md |
| P100-09 | reprise coordinateur | ee3311bb5d | groupe-7.md |
| P100-10 | reprise coordinateur | ee3311bb5d | groupe-7.md |
| P100-11 | envoyée | — | groupe-7.md |
| R076-2 | corrigée (commit) | 40056ecd37 | groupe-7.md |

### paie — 37 lignes de relevé

| n° (d'origine) | état au départ | commit cité | source |
|---|---|---|---|
| F01 | corrigée (commit) | 6fa0b7f6d8 49f3b13fee 1787ee08e7 | groupe-2.md |
| F11a-b | envoyée | — | groupe-2.md |
| F15 | envoyée | — | groupe-2.md |
| F62 | corrigée (commit) | 3f130d7a51 | groupe-3.md |
| F71 | corrigée (commit) | 7a7de5daf2 | groupe-3.md |
| F73 | corrigée (commit) | 07e08f0fcd | groupe-3.md |
| Z1-3, P002-3, P062-2, P012-2, P092-1, P015-F4, F9, F10, F11 | corrigée (commit) | 57b0ae46c0 | groupe-4.md |
| ZB-ext1 | envoyée | — | groupe-4.md |
| P005-01 | corrigée (commit) | 59739bb88f 898b2c4d21 7620a12836 | groupe-5.md |
| P005-07 | envoyée | — | groupe-5.md |
| P002-1 | corrigée (commit) | d70da21af5 | groupe-5.md |
| P002-3 | mixte | d63917e2f7 | groupe-5.md |
| P012-2 | corrigée (commit) | 9754e51a7a | groupe-5.md |
| P015-F1, F5, F6 | mixte | d3bc660756 7aff8b7675 6e960fad36 | groupe-5.md |
| P015-F4, F9, F10 | corrigée (commit) | 9754e51a7a 459e54ebfb | groupe-5.md |
| P015-F7, F8, F10 | corrigée (commit) | 22fa743fd8 | groupe-5.md |
| P032-6 | envoyée | — | groupe-5.md |
| P025-F7 | envoyée | — | groupe-5.md |
| P025-F5 | envoyée | — | groupe-5.md |
| P022-1 | non envoyée | — | groupe-5.md |
| P022-3 | non envoyée | — | groupe-5.md |
| P062-2, P062-3 | corrigée (commit) | 57b0ae46c0 | groupe-6.md |
| P042-2, P002-1 | doublon | d70da21af5 | groupe-6.md |
| P055-F4, P055-F5 | envoyée | — | groupe-6.md |
| P059-2, P059-5, P059-6 | envoyée | — | groupe-6.md |
| P053-5, P053-1 | envoyée | — | groupe-6.md |
| P075-5 | corrigée (commit) | 7aff8b7675 2d42bec139 | groupe-7.md |
| P080-8 | envoyée | — | groupe-7.md |
| P085-3 | corrigée (commit) | 5cfd300766 | groupe-7.md |
| P092-1 | corrigée (commit) | 57b0ae46c0 | groupe-7.md |
| P092-2 | corrigée (commit) | f18b5f769e | groupe-7.md |
| P095-F2 | corrigée (commit) | dfebfe9223 5643109239 | groupe-7.md |
| P095-F5 | corrigée (commit) | 7f257be113 | groupe-7.md |
| P095-Q1 | corrigée (commit) | 189766bac2 | groupe-7.md |
| P095-Q2 | corrigée (commit) | fbc7b9f6bc | groupe-7.md |
| P098-1 | envoyée | — | groupe-7.md |
| P098-6 | envoyée | — | groupe-7.md |

### chantier — 39 lignes de relevé

| n° (d'origine) | état au départ | commit cité | source |
|---|---|---|---|
| F14a-c | envoyée | — | groupe-2.md |
| F18 | corrigée (commit) | 99ed01ca01 | groupe-2.md |
| F26 | corrigée (commit) | 78a8e01ea3 47a0441166 | groupe-2.md |
| F32 | envoyée | — | groupe-2.md |
| F38 | envoyée | — | groupe-2.md |
| F09-F13 | envoyée | — | groupe-3.md |
| F45 | envoyée | — | groupe-3.md |
| F100 | envoyée | — | groupe-3.md |
| PJ1 | envoyée | — | groupe-4.md |
| PJ2 | envoyée | — | groupe-4.md |
| P018-1 | mixte | 88ef852704 | groupe-5.md |
| P002-4 **BLOQUANT** | corrigée (commit) | 698633e8dc | groupe-5.md |
| P012-1 | corrigée (commit) | 4dc56eb90b | groupe-5.md |
| P016-F3, F5 | envoyée | 694cbb5db1 | groupe-5.md |
| P019-F3, F4 | corrigée (commit) | 415dd8af30 948f75ba94 | groupe-5.md |
| P019-F5 | corrigée (commit) | dbdd7e9cf9 | groupe-5.md |
| P027-2 | corrigée (commit) | fa1c5e3c86 | groupe-5.md |
| P029-1 | envoyée | — | groupe-5.md |
| P028-2 | envoyée | — | groupe-5.md |
| P032-2 | envoyée | — | groupe-5.md |
| P032-5 | envoyée | — | groupe-5.md |
| P032-1 | envoyée | — | groupe-5.md |
| P023-F4 | non envoyée | — | groupe-5.md |
| P062-1, P062-4, P062-6, P062-7, P062-8 | envoyée | — | groupe-6.md |
| P069-03, P069-10 | envoyée | — | groupe-6.md |
| P069-06, P069-07 | envoyée | — | groupe-6.md |
| P049-F1, P049-F3 | envoyée | — | groupe-6.md |
| P072-1 | corrigée (commit) | b9b46dad1c 5aeb54cb3d | groupe-7.md |
| P072-D2 | mixte | 5aeb54cb3d | groupe-7.md |
| P079-03 | corrigée (commit) | 415dd8af30 69b4c2be37 | groupe-7.md |
| P079-04 | corrigée (commit) | 948f75ba94 69b4c2be37 | groupe-7.md |
| P079-05 | corrigée (commit) | 69b4c2be37 | groupe-7.md |
| P079-06 | corrigée (commit) | ce326cedcb 68f206803d | groupe-7.md |
| P083-F4 | corrigée (commit) | 694cbb5db1 | groupe-7.md |
| P083-F7 | corrigée (commit) | 694cbb5db1 | groupe-7.md |
| P088-1 | corrigée (commit) | 108ccd7360 | groupe-7.md |
| P092-3 | corrigée (commit) | b9b46dad1c 5aeb54cb3d | groupe-7.md |
| P099-06 | corrigée (commit) | a808de09f1 | groupe-7.md |
| R076-1 | reprise coordinateur | — | groupe-7.md |

### flotte — 50 lignes de relevé

| n° (d'origine) | état au départ | commit cité | source |
|---|---|---|---|
| F7 | corrigée (commit) | b41c851b51 | groupe-1.md |
| F06 | corrigée (commit) | ed3652d85e | groupe-2.md |
| F13 | envoyée | — | groupe-2.md |
| F01-F03 | envoyée | — | groupe-3.md |
| F63-F69 | mixte | 065b8dee1a 43c485e9bf faebad0f6e | groupe-3.md |
| F79-F80 | mixte | 0a708b8559 0a708b8559 | groupe-3.md |
| P014-1 | corrigée (commit) | b40b304cdf | groupe-5.md |
| P009-07 | corrigée (commit) | 815197314a | groupe-5.md |
| P013-F1, F5 | corrigée (commit) | 835175f05f ed856919e9 6a9fb2cac8 | groupe-5.md |
| P003-F1, F4 | corrigée (commit) | eba11a8fd1 | groupe-5.md |
| P004-01 | partielle | 513d498907 d0d5d7d277 0a708b8559 | groupe-5.md |
| P027-2 | envoyée | — | groupe-5.md |
| P029-4 | envoyée | — | groupe-5.md |
| P033-F3, F6 | envoyée | — | groupe-5.md |
| P034-02 | envoyée | — | groupe-5.md |
| P034-01 | envoyée | b40b304cdf | groupe-5.md |
| P023-F1 | non envoyée | — | groupe-5.md |
| P024-01 | non envoyée | — | groupe-5.md |
| P024-02 | non envoyée | — | groupe-5.md |
| P024-04 | non envoyée | — | groupe-5.md |
| P024-05 | non envoyée | — | groupe-5.md |
| P024-06 | non envoyée | — | groupe-5.md |
| P024-08 | non envoyée | — | groupe-5.md |
| P069-09, P069-02, P069-01 | envoyée | — | groupe-6.md |
| P069-05, P069-04 | envoyée | — | groupe-6.md |
| P064-02, P064-07, P064-08, P064-01, P064-03 | envoyée | — | groupe-6.md |
| P053-1, P053-2, P053-4 | envoyée | — | groupe-6.md |
| P073-F1 | corrigée (commit) | 105160ba19 | groupe-7.md |
| P073-F2 | corrigée (commit) | bbe6d46ee8 | groupe-7.md |
| P073-F3 | corrigée (commit) | 105160ba19 | groupe-7.md |
| P073-F4 | corrigée (commit) | 105160ba19 | groupe-7.md |
| P074-F1 | corrigée (commit) | 8b4641766c | groupe-7.md |
| P074-F2 | corrigée (commit) | 8b4641766c ce1f6fef6e | groupe-7.md |
| P083-F3 | corrigée (commit) | 7b7b05a9cf | groupe-7.md |
| P084-02 | corrigée (commit) | 4d4244fece | groupe-7.md |
| P084-03 | corrigée (commit) | 4d4244fece | groupe-7.md |
| P084-04 | corrigée (commit) | f6548e101f | groupe-7.md |
| P093-F3 | corrigée (commit) | d6eca8d63f | groupe-7.md |
| P093-F4 | corrigée (commit) | d6eca8d63f | groupe-7.md |
| P093-F5 | corrigée (commit) | d6eca8d63f | groupe-7.md |
| P094-03 | corrigée (commit) | b4ce052e16 | groupe-7.md |
| P094-04 | corrigée (commit) | b4ce052e16 | groupe-7.md |
| P094-05 | corrigée (commit) | b4ce052e16 | groupe-7.md |
| P094-06 | envoyée | — | groupe-7.md |
| P099-01 | envoyée | — | groupe-7.md |
| P099-02 | corrigée (commit) | b7a165134c | groupe-7.md |
| P099-03 | corrigée (commit) | b7a165134c | groupe-7.md |
| P099-05 | corrigée (commit) | b7a165134c | groupe-7.md |
| P099-07 | envoyée | — | groupe-7.md |
| P099-08 | envoyée | — | groupe-7.md |

### komm — 40 lignes de relevé

| n° (d'origine) | état au départ | commit cité | source |
|---|---|---|---|
| F8, F9, F10 | corrigée (commit) | 674f37418b e970f0207c 3c98dc1e0b | groupe-1.md |
| F16 | corrigée (commit) | efe89684c8 | groupe-1.md |
| F08 | corrigée (commit) | 50fba4fc65 61524bbb84 | groupe-2.md |
| F09 | corrigée (commit) | b94ac97bfe | groupe-2.md |
| F20 | corrigée (commit) | d56afd0b99 9ae11a2bfc 6ec991eb58 | groupe-2.md |
| F21 | corrigée (commit) | 8e0a0ff530 88db81c986 | groupe-2.md |
| F24 | envoyée | — | groupe-2.md |
| F29-F30 | mixte | f17eecf078 a5c7162c37 | groupe-3.md |
| F32-F34 | corrigée (commit) | 7c72f48c2e | groupe-3.md |
| F52 | envoyée | — | groupe-3.md |
| F57-F61 | mixte | 85a3005fbc | groupe-3.md |
| P007-1 | corrigée (commit) | efa5f89144 | groupe-5.md |
| P007-2 | corrigée (commit) | 4ce1c4d2aa | groupe-5.md |
| P007-4 | corrigée (commit) | 7d2d9266b9 bb74c56dc2 | groupe-5.md |
| P007-5 | corrigée (commit) | b724493602 | groupe-5.md |
| P005-03 | corrigée (commit) | d39890a8ad | groupe-5.md |
| P005-04 | corrigée (commit) | 898b2c4d21 | groupe-5.md |
| P017-1 | corrigée (commit) | ece60b744a | groupe-5.md |
| P020-F14 | corrigée (commit) | 0a32ce86e3 | groupe-5.md |
| P027-6 **BLOQUANT** | mixte | f453399977 010502ae8d | groupe-5.md |
| P027-1 | corrigée (commit) | 5af51d6fbf 9184d35913 e81587f8d4 | groupe-5.md |
| P027-4 | corrigée (commit) | a0c24f9f6b d0a79ea8ac | groupe-5.md |
| P067-1, P067-4, P067-5, P067-2, P067-3 | envoyée | — | groupe-6.md |
| P057-3 | envoyée | — | groupe-6.md |
| P057-4, P057-5 | envoyée | — | groupe-6.md |
| P077-2 | corrigée (commit) | d99b412503 | groupe-7.md |
| P085-1 | corrigée (commit) | d57a246b18 9280631c97 | groupe-7.md |
| P085-4 | corrigée (commit) | d57a246b18 9280631c97 | groupe-7.md |
| P085-5 | corrigée (commit) | d57a246b18 9280631c97 | groupe-7.md |
| P087-F1 | corrigée (commit) | d57a246b18 9280631c97 | groupe-7.md |
| P087-F2 | corrigée (commit) | d57a246b18 9280631c97 | groupe-7.md |
| P087-F3 | mixte | 80350c8c18 d57a246b18 | groupe-7.md |
| P087-F4 | corrigée (commit) | 15b755d165 f6f03a339b | groupe-7.md |
| P087-F5 | corrigée (commit) | d57a246b18 9280631c97 | groupe-7.md |
| P087-F6 | mixte | e8d1247263 | groupe-7.md |
| P091-3 | envoyée | — | groupe-7.md |
| P097-1 | corrigée (commit) | 251f01348d 76320885f4 | groupe-7.md |
| P097-2 | corrigée (commit) | 76320885f4 | groupe-7.md |
| P097-4 | corrigée (commit) | 9ec5f90230 f6f03a339b | groupe-7.md |
| P097-5 | corrigée (commit) | 251f01348d 76320885f4 | groupe-7.md |

### droits (RLS) — 3 lignes de relevé

| n° (d'origine) | état au départ | commit cité | source |
|---|---|---|---|
| F11 | corrigée (commit) | 5cfd300766 | groupe-1.md |
| SQL1 | corrigée (commit) | a7a1f4e2cf | groupe-4.md |
| P019-F7 | non corrigée | ca7709ef22 | groupe-5.md |

### index / lenteur — 0 lignes de relevé

Aucune ligne dans groupe-1..7.md.


### temps réel / collisions — 1 lignes de relevé

| n° (d'origine) | état au départ | commit cité | source |
|---|---|---|---|
| F31 | décision | 40056ecd37 | groupe-2.md |

### edge — 0 lignes de relevé

Aucune ligne dans groupe-1..7.md.


### CSS — 3 lignes de relevé

| n° (d'origine) | état au départ | commit cité | source |
|---|---|---|---|
| PK8 | corrigée (commit) | a53999bf60 | groupe-4.md |
| P035-2 | envoyée | — | groupe-5.md |
| P023-F3 | non envoyée | — | groupe-5.md |

### hors ligne / PWA — 6 lignes de relevé

| n° (d'origine) | état au départ | commit cité | source |
|---|---|---|---|
| PW1 | envoyée | — | groupe-4.md |
| 046-7c | envoyée | — | groupe-4.md |
| PW-H1 | envoyée | — | groupe-4.md |
| P007-3 | partielle | 4ce1c4d2aa | groupe-5.md |
| P010-1 **BLOQUANT** | corrigée (commit) | 50c7f2a8f7 | groupe-5.md |
| P070-01 **BLOQUANT** | non envoyée | — | groupe-6.md |

### autres modules — 178 lignes de relevé

| n° (d'origine) | état au départ | commit cité | source |
|---|---|---|---|
| R1, R2 | corrigée (commit) | 74d92fe328 b8b6222a83 | groupe-1.md |
| R3 | corrigée (commit) | 7aedd11d5c 3bd1989c8f | groupe-1.md |
| R5 | rouge du train | — | groupe-1.md |
| R6 | envoyée | — | groupe-1.md |
| R4 | rouge du train | — | groupe-1.md |
| F12 | corrigée (commit) | 3d206470cb | groupe-1.md |
| F13 | corrigée (commit) | eb8976231b | groupe-1.md |
| F14 | attend | — | groupe-1.md |
| F15 | reportée | — | groupe-1.md |
| F17 | envoyée | 6d12f72082 67129d720c | groupe-1.md |
| F18 | corrigée (commit) | 9c3c479dd3 | groupe-1.md |
| F19 | corrigée (commit) | 568b809b52 | groupe-1.md |
| F20 | corrigée (commit) | 793052d4fc 01b2bd306d | groupe-1.md |
| F02 | corrigée (commit) | 1b49ac4ebb 1bc248fdc6 8fe74ecd4b | groupe-2.md |
| F03 | corrigée (commit) | 8301818920 c5d4f91bd6 d126570d99 | groupe-2.md |
| F04 | corrigée (commit) | 36eff07cf9 0e8f54c015 9fab73b364 | groupe-2.md |
| F05 | corrigée (commit) | eb1bc7042b b406f4fc27 | groupe-2.md |
| F07 | mixte | 270f6d5e38 | groupe-2.md |
| F17 | corrigée (commit) | 46325c3b04 a22285d3c6 | groupe-2.md |
| F22a-b | mixte | 9452756671 | groupe-2.md |
| F23 | envoyée | — | groupe-2.md |
| F30 | corrigée (commit) | 195d637474 | groupe-2.md |
| F36 | signalée | — | groupe-2.md |
| F04 | corrigée (commit) | 87630042e3 70a81e41bc | groupe-3.md |
| F05 | envoyée | — | groupe-3.md |
| F06-F08 | corrigée (commit) | 2462ee655f 5d7dc25a21 aa35c571c6 | groupe-3.md |
| F14-F15 | corrigée (commit) | a300f66927 52a010c7c9 | groupe-3.md |
| F16 | corrigée (commit) | c2e1af4539 | groupe-3.md |
| F17-F18 | mixte | f9be0a9544 | groupe-3.md |
| F19-F24 | corrigée (commit) | aa42a7ea91 9a5d5db07e 731860398d | groupe-3.md |
| F25-F27 | corrigée (commit) | f829458f78 f3f5fcc0c3 | groupe-3.md |
| F28 | corrigée (commit) | ff2c71a4fe | groupe-3.md |
| F31 | corrigée (commit) | f6771b238d | groupe-3.md |
| F35 | corrigée (commit) | 7399440155 | groupe-3.md |
| F49 | envoyée | — | groupe-3.md |
| F50 | corrigée (commit) | a96dc62aeb | groupe-3.md |
| F51 | corrigée (commit) | fd72ec1ed7 | groupe-3.md |
| F53 | envoyée | — | groupe-3.md |
| F54-F56 | mixte | 03f867b0ca ea93a4bc22 2052d16012 | groupe-3.md |
| F75 | envoyée | — | groupe-3.md |
| F77 | signalée | — | groupe-3.md |
| F78 | corrigée (commit) | ad57ded3a1 | groupe-3.md |
| F83-F84 | corrigée (commit) | db617bcdb3 bb07af0205 | groupe-3.md |
| F85-F86 | corrigée (commit) | — | groupe-3.md |
| F87 | partielle | — | groupe-3.md |
| F88 | corrigée (commit) | 126fe712c7 | groupe-3.md |
| F90 | corrigée (commit) | 74000f67bb | groupe-3.md |
| F99 | envoyée | — | groupe-3.md |
| F93 | corrigée (commit) | 25e755ef63 | groupe-3.md |
| F96 | corrigée (commit) | 7399440155 | groupe-3.md |
| F97 | corrigée (commit) | a96dc62aeb | groupe-3.md |
| PW2 | envoyée | — | groupe-4.md |
| PK9 | envoyée | — | groupe-4.md |
| Z1-3 | envoyée | — | groupe-4.md |
| CP1 | envoyée | — | groupe-4.md |
| V1 | corrigée (commit) | db053bd1f6 d813a56b69 | groupe-4.md |
| SQL2 | décision | — | groupe-4.md |
| I18N | autre | 03801bf5ff | groupe-4.md |
| D-lotI | décision | — | groupe-4.md |
| R-S1 | envoyée | — | groupe-4.md |
| VL-H1..H3 | décision | — | groupe-4.md |
| TD-H1..H4 | envoyée | — | groupe-4.md |
| VL-R1 | envoyée | — | groupe-4.md |
| P009-06, P010-4, P010-5 | corrigée (commit) | d535b80c4b | groupe-4.md |
| ZB-ext2 | envoyée | — | groupe-4.md |
| 046-3, P076-F2, F6 | corrigée (commit) | d813a56b69 | groupe-4.md |
| P076-F6b | envoyée | — | groupe-4.md |
| 046-5b | envoyée | — | groupe-4.md |
| F97 | corrigée (commit) | a96dc62aeb | groupe-4.md |
| U-R1, U-R2 | envoyée | — | groupe-4.md |
| PH-H1 | reprise coordinateur | — | groupe-4.md |
| P014-5 | corrigée (commit) | 2052d16012 | groupe-5.md |
| P006-F2 | corrigée (commit) | c2159cdecd da9581ad90 | groupe-5.md |
| P006-F3 | corrigée (commit) | c2159cdecd | groupe-5.md |
| P006-F4, F6 | corrigée (commit) | c2159cdecd | groupe-5.md |
| P005-05 | corrigée (commit) | dcb7d21353 | groupe-5.md |
| P009-01 | corrigée (commit) | 52a010c7c9 a300f66927 | groupe-5.md |
| P009-03 | corrigée (commit) | 89f85d04cb | groupe-5.md |
| P009-06 | corrigée (commit) | b2ae3d9989 | groupe-5.md |
| P018-D1 | corrigée (commit) | 9d12d2f524 | groupe-5.md |
| P013-F6 | corrigée (commit) | 441107267b | groupe-5.md |
| P011-5 | corrigée (commit) | 62f040b0d7 | groupe-5.md |
| P008-3 | décision | — | groupe-5.md |
| P008-4 | corrigée (commit) | 436262b1d2 | groupe-5.md |
| P001-1, P008-4, P002-6 | corrigée (commit) | 8ab3badadb 256a4b5d10 | groupe-5.md |
| P001-2 | corrigée (commit) | cf68cbb18d | groupe-5.md |
| P001-5 | corrigée (commit) | bc952d43e0 | groupe-5.md |
| P001-6 | corrigée (commit) | 2b9557de56 | groupe-5.md |
| P002-2 | mixte | 58eb85d791 ffb0c9e6f7 bbafba30bf | groupe-5.md |
| P012-3 | corrigée (commit) | 2b7ff66950 | groupe-5.md |
| P015-F3 | mixte | 0299e59672 | groupe-5.md |
| P010-2, P009-03 | corrigée (commit) | 89f85d04cb | groupe-5.md |
| P010-3 | corrigée (commit) | da9581ad90 532ac8eebb | groupe-5.md |
| P010-4, P014-5 | corrigée (commit) | 2052d16012 92a0ec52d4 | groupe-5.md |
| P010-5 | corrigée (commit) | f5293b0f01 | groupe-5.md |
| P010-B1 | corrigée (commit) | 9999531de8 | groupe-5.md |
| P003-F2, F3 | mixte | da79e235e1 4f85083d0a 9a5d5db07e | groupe-5.md |
| P004-03 | corrigée (commit) | fb3c00e667 | groupe-5.md |
| P016-F2, F4 | corrigée (commit) | 7010af7538 2b7656f25a | groupe-5.md |
| P019-F6 | mixte | 8c1881696f 61440b1996 | groupe-5.md |
| P031-F3 | corrigée (commit) | 859d6ad052 | groupe-5.md |
| P031-F7, P013-F6 | corrigée (commit) | 441107267b | groupe-5.md |
| P020-F11, F12 | corrigée (commit) | 0ac2191c4f 984012ce33 | groupe-5.md |
| P020-F13 | envoyée | 992228966b | groupe-5.md |
| P020-F1 | décision | — | groupe-5.md |
| P030-5 | envoyée | — | groupe-5.md |
| P030-4 | envoyée | — | groupe-5.md |
| P033-F1 | corrigée (commit) | 47ccb63a0d | groupe-5.md |
| P025-F3 | envoyée | — | groupe-5.md |
| P021-F6 | non envoyée | — | groupe-5.md |
| P024-07 | non envoyée | — | groupe-5.md |
| P061-5 | envoyée | — | groupe-6.md |
| P062-5 | corrigée (commit) | 0f8c5ce5b9 | groupe-6.md |
| 046-3, 046-4, 046-6, 046-7 | mixte | 3a0a67f43e a6336e80a3 693c898fc9 | groupe-6.md |
| Suite de la cloche  ma-profilP | envoyée | — | groupe-6.md |
| 046-5 | envoyée | — | groupe-6.md |
| welt.mjs99-106 lundis faux apr | envoyée | — | groupe-6.md |
| 066-F1, 066-F2 | envoyée | — | groupe-6.md |
| 066-F3 | envoyée | — | groupe-6.md |
| 050-F3 | envoyée | — | groupe-6.md |
| 050-F6 | envoyée | — | groupe-6.md |
| 050-F7 | envoyée | — | groupe-6.md |
| 050-F9, P062-5 | envoyée | — | groupe-6.md |
| P061-4 | décision | — | groupe-6.md |
| P067-3 | envoyée | — | groupe-6.md |
| P069-08 | envoyée | — | groupe-6.md |
| P069-11 | envoyée | — | groupe-6.md |
| P070-05 | envoyée | — | groupe-6.md |
| P070-03, P070-11 | envoyée | — | groupe-6.md |
| P070-07 | mixte | — | groupe-6.md |
| P070-02 | non envoyée | — | groupe-6.md |
| P042-1, P042-3, P042-4, P042-5 | envoyée | — | groupe-6.md |
| P044-2, P044-3, P044-4 | envoyée | — | groupe-6.md |
| P054-1, P054-2 | envoyée | — | groupe-6.md |
| P055-F2 | envoyée | — | groupe-6.md |
| P036-F1, P036-F3 | envoyée | — | groupe-6.md |
| P056-2 | envoyée | — | groupe-6.md |
| P053-3 | envoyée | — | groupe-6.md |
| P071-2 | corrigée (commit) | 62a74f9e07 4d4edb4564 | groupe-7.md |
| P071-3 | corrigée (commit) | bc87344edb 103f4a6a71 d2a4ee2d95 | groupe-7.md |
| P071-4 | corrigée (commit) | 22f3608dd2 5f187e8ae6 | groupe-7.md |
| P071-D1 | décision | 61440b1996 | groupe-7.md |
| P072-2 | corrigée (commit) | 4a06a6cdc1 | groupe-7.md |
| P072-3 | envoyée | — | groupe-7.md |
| P075-1 | corrigée (commit) | fa688a697f | groupe-7.md |
| P076-F2 | corrigée (commit) | d813a56b69 | groupe-7.md |
| P076-F4 | corrigée (commit) | d813a56b69 | groupe-7.md |
| P076-F5 | corrigée (commit) | d813a56b69 | groupe-7.md |
| P076-F6 | mixte | d813a56b69 | groupe-7.md |
| P080-1 | envoyée | — | groupe-7.md |
| P080-2 | corrigée (commit) | 2af3435417 | groupe-7.md |
| P080-4 | corrigée (commit) | c1b1312db7 | groupe-7.md |
| P080-5 | décision | — | groupe-7.md |
| P080-7 | corrigée (commit) | bc87344edb 9ac12b3fd2 | groupe-7.md |
| P082-1 | mixte | 5ef6cf1730 5cfd300766 | groupe-7.md |
| P083-F6 | corrigée (commit) | c1b1312db7 | groupe-7.md |
| P084-01 | corrigée (commit) | 97ec70b6a3 c1b1312db7 | groupe-7.md |
| P086-2 | corrigée (commit) | 6b6826077b | groupe-7.md |
| P089-1 | envoyée | — | groupe-7.md |
| P091-5 | décision | — | groupe-7.md |
| P091-6 | corrigée (commit) | 13b5d7d3ed | groupe-7.md |
| P092-5 | envoyée | — | groupe-7.md |
| P093-F2 | corrigée (commit) | 97ec70b6a3 c1b1312db7 | groupe-7.md |
| P095-F6 | corrigée (commit) | d7e0e21db5 9ac12b3fd2 | groupe-7.md |
| P096-01 | corrigée (commit) | fa688a697f | groupe-7.md |
| P096-02 | corrigée (commit) | fa688a697f | groupe-7.md |
| P096-03 | envoyée | — | groupe-7.md |
| P096-04 **BLOQUANT** | non envoyée | — | groupe-7.md |
| P096-05 | mixte | fa688a697f | groupe-7.md |
| P098-4 | envoyée | — | groupe-7.md |
| P098-5 | envoyée | — | groupe-7.md |
| P098-7 | envoyée | — | groupe-7.md |
| P098-8 | envoyée | — | groupe-7.md |
| P100-01 | décision | — | groupe-7.md |
| P100-03 | corrigée (commit) | 0ac2191c4f 2af3435417 | groupe-7.md |
| P100-04 | envoyée | eec8f0b3ae | groupe-7.md |
| P100-05 | corrigée (commit) | 2af3435417 | groupe-7.md |
| R077-1 | décision | — | groupe-7.md |


## 5. CE QUI MANQUE

- (levée 11:41Z) RAPPORT du train 31 « pas de push sur coord/train-ecrans-5 » contre commits présents : texte écrit avant le push ; l'INFO …-yt5b dit le train 31 en prod @40295b7045.
- **Silence (10:56Z)** : etat/A.md n'a pas bougé depuis le battement 09:43Z (plus de 70 min) ; train 31 « visé 10:30Z », pas d'INFO « TRAIN 31 en prod » sur le bus.
- **Silence (04:16Z)** : M2 (coordinateur) muet depuis 04:16Z (etat/M2.md, battement 04:16Z ; etat/M1.md 09:04Z le dit aussi). A et M1 ont été arrêtés 04:09–08:24Z et 03:56–08:41Z (limite d'usage de 5 h) ; ils ont repris. Toutes les têtes M2 relevées ici sont antérieures à ~04:22Z.
- **Branches M2 sans RAPPORT** : m2/s-droits-1111 (@5d65c16154), m2/s-flotte-1111 (encore à la base 2a8b95bc09), m2/p-tl-c, m2/p-lohn-f, m2/p-verw-l ; m2/v18, v19, v20 : aucune branche sur origin. Chef sans branche : M2.chef-serveur.
- **Fenêtres sans compte de preuve** : v06 (026–030), v16 (076–080 : branche @6fefe89411, pas dans le compte du chef), v18–v20.
- **Ancien compte** : 90 branches SANS RAPPORT dans git (SAUVEGARDE.md).
- **Non lu → [INCONNU]** : RAPPORT des branches m1/* et a/* ; TETES-1111.md ; états des 55 fautes des profils ; ce que le train 29 portait, par domaine.
- **Contradictions entre sources (citées, non tranchées)** :
  1. Compteurs des chefs de l'ancien compte (REPRISE §6 : groupe 2, 20 ouvertes sur 39 ; groupe 6, 108 ; groupe 7, 48 sur ~180) / lignes des relevés (39 · 61 · 152). Unités différentes.
  2. P061-5 : « sans propriétaire » (REPRISE §6) / « déjà corrigée (ccd7c8945) » (etat/A.md 03:55Z).
  3. R4 : « rouge du train » (REPRISE §2) / « levé, 21/21 » (etat/A.md 03:55Z).
  4. Lot L : « git revert ca9c91d7b4 d'abord » (REPRISE §4, etat/A.md 08:44Z) / « pas de revert ca9c91d7b4 pour L » (etat/M1.md 03:48Z) — etat/M2.md 04:16Z dit « tranché par A : l'assembleur du train 32 fait le revert ».
  5. FUITE S-KOMM-01 : « correctif attendu de M2 » (etat/A.md 08:44Z) / « ROUTÉE → M2.s-chantier » (RAPPORT s-komm) ; M2.s-chantier n'a inscrit aucune faute (RAPPORT @07360ea59f).
  7. (levée 09:25Z) Profils-a : 35/25 (message de M2 09:18Z) contre 38/29 (RELEVE) — M2 : prendre le RELEVE, plus récent.
  8. (levée 09:25Z) Prod : etat/A.md 08:44Z « train 29 » contre INFO de A …-vkla « train 30 » — M2 : l'INFO fait foi.
  10. Serveur : etat/M2.md 09:50Z donne « paie 5/1, chantier 1/0, komm 39, droits 2/0, index 24/3, temps réel 7/3, edge 4/1 (trouvées / SQL écrit) » ; les RAPPORT des branches m2/s-* comptent : paie 7, chantier 9, komm 29, droits 2 (+1), flotte 8, index 27, temps réel 9, edge 20 (+ I1). Je compte les RAPPORT.
  11. Profils-a : etat/M2.md 09:50Z garde « 35 trouvées / 25 routées » ; M2 a dit à 09:25Z de prendre le RELEVE (38 / 29) ; recompte des RAPPORT p-* à 09:5xZ : 59 numéros pour ma, tl, dispo, lohn.
  9. Heure du train 30 en prod : 09:06Z (INFO de A …-vkla) / commit du manifeste b8f4157fed à 09:15Z et poses prod à 09:08Z (registre/jetons.md). Les deux sont citées.
  6. P070-01 : « mon ancienne note “corrigé au train 30” était FAUSSE » (REPRISE §6) / « PROUVÉE au train 30 (ebcdcf4465) » pour la faute telle qu'écrite (chef-preuves, v14) ; l'élargissement P100-06 reste hors train.

## 6. POINT D'ARRÊT

11.11 19:20Z — version 15 : prod = 32c @145305cc56, code 32b en prod [REGISTRE] ; rouges en prod : 37 (23 corrigés sur branche, 6 pris, 8 LIBRES ; TOTAL M2 v5 @c3ef6ca739) ; **aucun compteur publié par A** ; PRÊTE-AUS 8 [DIT] ; preuves 217/2/193/17/108/16 en rejeu [DIT] ; profils 39 verts / 47 rouges [DIT].
**PAS FINAL** : le 32b est en prod (condition 1 tenue), mais le compteur « rouges en prod » publié par A n'existe pas et vaut 37 d'après M2 (condition 2 non tenue).
M2 réveille.
