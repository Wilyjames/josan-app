# VERDICTS des 49 sujets de RAPPORT-531 §3 (code ni en prod ni dans a/train37-1113)

Trois assistants de M2 les ont vérifiés en lecture seule le 13.11 vers 04:55Z (bus, DECISIONS, git merge-tree contre ee18).

**Bilan :** OUBLIE 12 · A-TRANCHER 4 · DANS-37 14 · REMPLACE 6 · RETIRE 3 · EN-PROD 4 · SANS-OBJET 6

**ATTENTION :** origin/a/train37-1113 @e62d14ff0b ne contient qu'UN wagon (s-methode). Un verdict DANS-37 veut dire « inscrit dans WAGONS ou sur la branche du porteur », PAS « monté ». Il reste à le monter.


## OUBLIE (12)

| lot | dernier message | preuve | action |
|---|---|---|---|
| train-35 | 20261112T145350Z-M2_smart-f4-M2-0aqh | G3 m2/josan-g3-1112 @24ae038ff9 + lib OUI a/g3-lib-1112 @02c25e87c1 (…164n) : ni dans ee18 (antrag_arten absent) ni dans 37/WAGONS/ORDRE ; aucun retrait | À METTRE AU 37 : G3 module + lib @02c25e87c1 + PATCH App (A.chef-uniques), AUS josan.antrag_arten ; porteur à nommer |
| rechte-rt-session | 20261112T163453Z-M2_reste-partiel-M2-ut5o | Remplacé par a/rechte-rt-session-lib-1112 @f43b9a23ed (OUI M2, A.chef-lib l.24, 44/44 vert) ; preuves-36 : « PAS dans le 36 » ; absent de 37/WAGONS/ORDRE | À METTRE AU 37 : @f43b9a23ed (AUS rechte_rt_sitzung) ; preuve navigateur removeChannel absente : la porter ou la déclarer |
| perf | 20261112T090014Z-M2_t-serveur-M2-1ed1 | b1 ⑥ m2/b1-eigen-viele-1112 @3200589e9e (431160 md5 4f66aa77, A.mig 9/9) : hors 35 (DECISIONS 17:55Z, wagon absent), jamais au 36, absent de 37/ORDRE ; aucun retrait | À METTRE AU 37 : merger ee18 dans b1 (conflit manifeste), 431160 numéro à revalider A.mig |
| terrain | 20261111T234150Z-M1-M2-ltd3 | Paie ba-03/ba-03b m1/ba-03-paie-1111 @b1283eea7a (wagon @c754e9fe9b « au 34 », …pxjn) : L04,L11,L14-19,L23,AB-122 (clés lohn:* AUS) absents de ee18 et du 37 ; aucun retrait | À METTRE AU 37 : porteur M1 (ba-03b archivée), merge ee18, relecture A.chef-lib ; vérifier doublon AV-06 |
| paie | 20261112T164736Z-M1_ba-17-M2-g601 | bestätigt @ecd8de4745 est dans ee18, mais pas son wagon lib É1 a/ba11-e1-1111 @f64f2b9738 (woche.js : pas de bestaetigtEinRichter dans ee18). Noté « →35 » par chef-lib, jamais monté. | Mettre a/ba11-e1-1111 @f64f2b9738 au 37 (merge ee18, echtzeitKarte régénérée par l'instrument), sous AUS lohn:bestaetigt_ein_richter. |
| w10-glocke | 20261112T111445Z-M2_smart-f4-M2-dbu9 | m3/css-glocke-1112 @7d7a199cea (refusion @0510cea356) : prévu au 35 puis au 36 (A.chef-train.md l.212/327). Absent de ee18 : pas de glockeCibles.css, styles.js:6737 à .55. Ni WAGONS ni ORDRE. | Inscrire W10-glocke au 37 : refusion de ee18 dans m3/css-glocke-1112, 4 bis, rejeu du banc navigateur sous piège. |
| ba-03 | 20261112T003533Z-M1_ba-03b-M2-xhvf | L21 écran @47964aa353 (+0b7c4a19bc) dans le wagon ba-03b @c754e9fe9b, RENDU « au 34 », absent de a/train34 et de ee18 (AzkModusJeMa sans await). Session archivée, aucun retrait écrit. | Donner m1/ba-03-paie-1111 à un porteur M1 : refusion ee18 (conflits LnManagementView, verwaltung/repository), puis 37. Vérifier le reste du wagon. |
| tri-boite | 20261112T140647Z-M2_t-urgent-M2-ao3a | Rapport a7befab839 sans objet, mais ma-l-03 (a237a5a4f8 → wagon 35 m2/ma-l-03-35-1112 @45fe0a7cf6, « File 35, en plus ») n'est ni dans a/train35 ni dans ee18 (pas de FAUL_ZIELE_MA). | Inscrire ma-l-03 @45fe0a7cf6 au 37 après refusion de ee18 (src/lib/faulVorladen.js : relecture par A.chef-lib). |
| sur34 | 20261112T160549Z-M2_smart-f2-M2-pto1 | @6874ad6477 = merge de preuve. Mais Josan G1–G8 (m2/smart-fragen-1112 @c5c55c0fcb ; G124 @9962428ca4 en File 35, 431320 OUI A.mig) absent de ee18 et du 37 ; aucun retrait écrit | À METTRE DANS UN TRAIN : refusion ee18 de smart-fragen (G1–G8, 431320 + manifeste d4c44fe8ff), porteur à nommer (smart-f2 archivée). |
| audit-lohn | 20261111T231604Z-M1_ba-03-M2-kkmp | m1/ba-03-paie-1111 (L17/L18 @a471b656bd … tête @b1283eea7a) routé « AU 34 » (…ybq8, …d4y7), absent des wagons du 34 et de ee18 (0 clé lohn:urlaubsentgelt_nur_bezahlt) ; aucun retrait | À METTRE DANS UN TRAIN : merge ee18, relecture paie (chef-lib), contrôle des doublons avec fix-lohn-*, puis wagon. |
| ba-04 | 20261112T010057Z-M1_ba-04-M2-xiru | aup-uk-03 @921073a8a3 (unterkunft.js monatsQuote) : WAGON 4 routé au 34 (…n8r5, …edbv), seul écart restant de m1/ba-04-chantier-2-1111 face à ee18 ; absent du 37 | À METTRE DANS UN TRAIN : 2 fichiers (unterkunft.js + banc ba04-uk03), merge-tree contre ee18. |
| css-glocke | 20261112T111417Z-M2_chef-preuves-M2-pk8g | W10-glocke @7d7a199cea/@0510cea356 : « NON au 35 (→ 36) » (A.chef-train l.291/327), absent de ee18 (glockeCibles.css manque) et du 37 ; M2 a dit à tort « au 35 » (…87cw) | À METTRE DANS UN TRAIN : refusion ee18 de m3/css-glocke-1112 (styles.js : jeton), rejeu glocke-cibles-browser. |

## A-TRANCHER (4)

| lot | dernier message | preuve | action |
|---|---|---|---|
| verw-c | 20261112T105442Z-M2_smart-f1-M2-3rpq | Fusionné dans m2/s-wagons37b-1113 puis REVERT déclaré c73b739f6a ; fiche s-wagons37b : « DÉCISION M2 04:30Z : verw-c SORT du 37, revient en lot à part, bancs verts sous AUS » | Coordinateur (M1) : nommer le porteur et le train du lot à part verw-c (9 bancs *.rouge.test.js + lien LAUF 4 à régler) |
| koepfe-p1 | 20261112T182129Z-M2_fautes-serveur-M2-xu9n | 431380/431390 absents de ee18 et du 37 ; pose « conditionnelle » (koepfe_lesen >150 ms) ; A.mig : « 431390, hors 36, devra repartir du corps 431420 » ; DECISIONS 17:45Z « P1 plan seulement » | Coordinateur : mesurer koepfe_lesen en prod ; si retenu, rebaser 431390 sur 431420 et l'inscrire à un train |
| travail | 20261112T110343Z-M2_t-urgent-M2-ysm4 | T33 @96f8797043 (wagon @72ee1719a6) absent de ee18, listé ORDRE §3 « au 37 » (M3) ; W3 m3/perf-team-rendu @438012487e : gain non démontré, OUI d'A …itcr sans réponse | Coordinateur/M3 : confirmer T33 au 37 ; décider W3 (mesure build) ou le retirer par écrit |
| uebergabe | 20261112T101014Z-M3-M2-zzpo | W3 Team @438012487e (KommVollbild.jsx) : M2 l'a mis « en FILE pour le 36 » (…k030), absent de ee18, du 37 et du bilan M3 …vtnx ; gain non prouvé, build …itcr sans OUI | Coordinateur (M2/M1) : monter W3 comme « hygiène » au 38, ou d'abord répondre à …itcr (mesure en build). 8db7/7415 déjà dedans. |

## DANS-37 (14)

| lot | dernier message | preuve | action |
|---|---|---|---|
| train-36 | 20261112T235904Z-M2_chef-36-M2-g2k1 | t06 16699541ab ⊂ m1/ba-02-train37-1113 @7f38fdf8fc (WAGONS, OUI propr. …r6i0) ; fzteam/fzteam2/lohn-04 ⊂ m2/s-lohn04-1113 ; T04 v2 @1c7c0eeb18 au WAGONS | Rien de neuf : suivre RENDU ba-13 (t06), ba-12 (T04 v2), s-lohn04 au 37 ; numéros 431250/431260 à A.mig |
| T51 | 20261112T122801Z-M1_ba-04-M2-7a6a | 6cf108a076 ancêtre de m1/t51-w2-1112 @b65b8cf3cb, inscrit WAGONS 37 (« oublié 35/36, …dwt3 ») et ORDRE §3 (M1.ba-23) | Attendre RENDU ba-21/ba-23 (merge ee18) ; AUS projekte:nachtrag_tracker |
| T18 | 20261112T150703Z-M2_t-serveur-M2-uty8 | 92bdfd0aef et a2694f7205 ⊂ m2/s-wagons37b-1113 (T18 @2c794a57a5 fusionné, 401800/810/820 OUI A.mig) ; ORDRE §1 s-wagons37b | Attendre RENDU s-wagons37b ; trancher l'auteur « Claude » de 5 commits a/t18 (fiche s-wagons37b) |
| u-app3-fzteam | 20261112T174904Z-A_u-app3-M2-yn9d | fzteam2 @e88cab1776 ⊂ m2/s-lohn04-1113 (ORDRE §1 « lohn-04, fzteam2, Q6 ») ; v1 4568b863f0 remplacé ; 87ce86f419 aussi dans m1/t02-1112 (au 37) | Attendre RENDU s-lohn04 ; 431250/431260 numéros A.mig |
| passation | 20261112T181916Z-M2_chef-serveur-2-M2-r5mq | Plansperre f7dcaf0801 fusionnée sur m2/s-wagons37a-1113 (1098e6d6ec, OUI A.mig …dvm3), wagon inscrit à WAGONS. Permis 6a8573109e (431500 v3) retiré du 37a (7083743689), remplacé par v4. | Suivre le RENDU s-wagons37a au chef-37 ; pour le permis, voir le lot fuhrpark-fs (v4 432210). |
| t02 | 20261112T122206Z-A_mig-M2-je3o | WAGONS 37 : « M1 T02 (ba-13) m1/t02-1112 @03f8b15442 — revient dans la file (…r6i0) » ; décision du propriétaire 04:31Z : seul le chef de train régénère BEWEIS/drehbuch. | M1.ba-13 porte T02 après uk-06/07 ; chef-37 régénère la chaîne Gate Sweep et fait l'acte c-eventlog ⑤ (+1 trg_15f). |
| sync | 20261112T165347Z-M1-M2-zcia | G20 c8ee3dae5e est un ancêtre de m1/ba-15-g20-1112 @1c22425b7f (WAGONS : « M1 ba-20 G20 », 418630 → numéro neuf). fzteam de 87ce86f419 en prod (@b0e56badfb), le reste avec T02. | Attendre le RENDU G20 (ba-20) et le numéro neuf A.mig. |
| T40 | 20261112T160724Z-M2_t-serveur-M2-vq45 | m2/s-wagons37b-1113 porte T40 étapes 1-2 (bbb60a02be : schaetzLauf/schaetzQuellen) ; patch v2 reverté 429842c723 (2 rouges neufs), « revient avec l'étape 5 edge ». | Garder les étapes 1-2 au 37b ; patch v2 et étape 5 à reprendre en lot séparé (porteur t-serveur/s-wagons37b). |
| train36 | 20261112T194847Z-M1-M2-wpqf | t06 c8ad3e96eb est un ancêtre de m1/ba-02-train37-1113 ; WAGONS : « M1 t06 (ba-13) @7f38fdf8fc — revient dans la file (…r6i0) ». Les autres sha sont dans ee18. | M1.ba-13 porte t06 au 37 ; chef-37 régénère la chaîne Gate Sweep. |
| t40 | 20261112T185227Z-A_chef-lib-M2-rgs1 | febb072902/d261b5db5b dans m2/s-wagons37b-1113 (wagon bbb60a02be). Patch v2 posé (584d72310f) puis reverté (429842c723 : liens ⑧, p052-4) ; étapes 1-2 gardées. | Étapes 1-2 au 37b. Patch v2 à refaire avec l'étape 5, en tenant compte de liens ⑧ et du mock p052-4. |
| audit-1111 | 20261112T025557Z-M2_chef-serveur-2-M2-a3sv | n473 688c79c6a8 → @825d64f56b fusionné sur s-wagons37a (d966adb143, 429860 md5 2aa740bb, OUI A.mig …dvm3, réserve diag CRLF). | Lancer diag-crlf-37a en staging puis en prod avant la pose ; ordre 429860→429900→429950. |
| numeros | 20261112T142513Z-A_mig-M2-do1u | 802e12c550 (T18 C, 401810) contenu dans origin/m2/s-wagons37b-1113 (wagon 37 9c05bca10b « T18 @2c794a57a5 ») ; 431240 déjà en prod ee18 | Suivre le RENDU s-wagons37b (WAGONS : attendu) ; inscrire 401810 dans NUMEROS si pas fait. |
| itfails-D | 20261112T173422Z-M2_fautes-serveur-M2-yukr | c8ee3dae5e ancêtre de m1/ba-15-g20-1112 @1c22425b7f, inscrit WAGONS 37 « M1 ba-20 G20 » (418630 → numéro neuf …ahq3) | Attendre le numéro neuf A.mig et le RENDU ba-20. |
| SYNC | 20261112T173700Z-M2_t-serveur-M2-819e | T18 @2c794a57a5 et T40 B @d261b5db5b contenus dans origin/m2/s-wagons37b-1113 (wagons 9c05bca10b, bbb60a02be) ; patch T40 v2 reverté (429842c723), étapes 1–2 gardées | Suivre le RENDU s-wagons37b ; T40 v2 patch à refaire hors 37. |

## REMPLACE (6)

| lot | dernier message | preuve | action |
|---|---|---|---|
| koepfe-p2 | 20261112T174513Z-M2_fautes-serveur-M2-63py | Auteur : « NON proposé… gain 3 à 6 %… Le vrai gain est P1 » ; 431370 jamais numérotée ; remplacé par P1 @1558fb8f69 (hors trains, voir koepfe-p1) | Aucune ; consigner dans DECISIONS (17:45Z disait « P2 OUI (36) ») |
| fuhrpark-fs | 20261112T172546Z-M2_chef-serveur-2-M2-8pq6 | 431500 v3 reverté du 37a (7083743689, rouge rollen-inventar) ; remplacé par v4 m2/fuehrerschein-v4-1113 @5106930aa1 (20261113432210), « hors 37 jusqu'au OUI d'A.mig » (DECISIONS 03:52Z). | s-wagons37a : bancs de v4, puis preuves à A.mig pour son OUI, puis entrée au 37. |
| W1 | 20261112T125558Z-A_mig-M2-x07d | W1 v2 431200 @3600fbe41b hors FILE-35 (wagon absent, A.mig l.84) ; remplacé par W1-37 m3/vitesse-w1-37-1112 @b25cca7dfd (verlaufTabelle.js l.162-166+215, sans migration), WAGONS 37 | Rien sur 3600fbe41b ; 431200 reste réservé non posé (NUMEROS l.36 à corriger). Suivre W1-37 (4 bis). |
| - | 20261112T195506Z-M2_fautes-app-M2-jmos | noms v3 @5df6259963 (m2/noms-v3-1112) → noms-v3b @a6dc219df5 « → train 37 » (FENETRES l.61), porté par M2.s-noms37 (m2/s-noms37-1113), WAGONS 37 « attendu » ; table v4 = propriétaire | Suivre le RENDU s-noms37 au 37. Table v4 : point du propriétaire, ne pas trancher. |
| T25 | 20261112T140945Z-M2_t-serveur-M2-ec1t | 38488fad31 retiré par son auteur au profit de la v3 chef-lib-a ; version finale a/t25-1112 @a789292b53 (431300+431310, wiederherstellungRueckfrage.js) ancêtre de ee18 = EN PROD | Rien. Liste inverse (mois fermés) non demandée par le propriétaire. |
| fuehrerschein-tl-el | 20261112T184023Z-M2_chef-profils-2-M2-rwuh | 431500 v3 (6a8573109e) revertée dans s-wagons37a (7083743689, rollen-inventar) ; v4 432210 sur m2/fuehrerschein-v4-1113 @5106930aa1, hors 37 jusqu'au OUI A.mig (DECISIONS 03:52Z) | Jouer les bancs v4 et obtenir le OUI A.mig sur 432210, puis wagon (37 ou 38). |

## RETIRE (3)

| lot | dernier message | preuve | action |
|---|---|---|---|
| collisions-34 | 20261112T085655Z-M2_reste-partiel-M2-x07d | cc/M2/…T091106Z-…27x1 : « 429970 SORT du 34 (décision A …06i4) », doublon de 402100 (T21) ; 402100 est dans ee18 ; branche zero-plan-woche-archiv gelée | Aucune ; ne jamais monter m2/zero-plan-woche-archiv-1112 ni m2/t14-union-archiv-1112 |
| train-34 | 20261112T084257Z-M2_chef-serveur-2-M2-ysme | 429970 @a3d89a4320 SORT du 34 (décision A …06i4, doublon 402100, branche gelée) ; t34 l.31 « SORTIES 429970 » ; l'extension 431170 est en prod ee18 (supabase/migrations/20261112431170_*) | Rien. Branche m2/zero-plan-woche-archiv-1112 à archiver. |
| ba-05 | 20261111T223734Z-M1_ba-05-M2-a8h6 | A7/W-03/R-01 abandonnés par M1.ba-05 (décision M1 22:40Z, double prise) : revert @024761c770, gardés par M2.chef-serveur-2 (zero-flotte 4294xx) | Rien. Branche m1/ba-05-a7w03r01-abandon-1111 = réserve. |

## EN-PROD (4)

| lot | dernier message | preuve | action |
|---|---|---|---|
| gs0-d1 | 20261112T155029Z-M2_fautes-serveur-M2-a2x6 | ee18 contient 20261112431330_m2_kraftstoff_motiv_pflicht.sql, 20261112431240_m2_glocke_kraftstoff_geld_buero.sql et leurs bancs ; seul le manifeste diffère | Aucune (allumage kraftstoff:motiv_pflicht / glocke:kraftstoff_geld_buero par M1.allumage) |
| josan-ja7 | 20261112T083501Z-M2_reste-partiel-M2-p697 | Tête gardée par M2 = m2/josan-ja7-1112 @85432aea74, ancêtre de ee18 (src/modules/assistent/vorwarnen.js présent). @88f6c955cc = doublon déclaré « à ignorer » par M2. | Aucune. Archiver m2/josan-ja7-rp-1112 (doublon) et acquitter p697. |
| ba-01 | 20261112T180450Z-M1_ba-01-M2-28cy | m1/ba-01-fzteam-isole-1112 @b0e56badfb ancêtre de ee18. Le reste de 87ce86f419 (panne hors ligne, panneQuittung) part avec T02 (m1/t02-1112), inscrit au 37. | Aucune pour fzteam ; le geste panne hors ligne suit T02 au 37. |
| fzteam | 20261112T164404Z-M1_ba-01-M2-8e6x | fzteam isolé m1/ba-01-fzteam-isole-1112 @b0e56badfb ancêtre de ee18 (3 fichiers de 87ce86f419) ; suite fzteam2 portée par M2.s-lohn04 au 37 (ORDRE l.17) | Rien sur 87ce86f419 ; suivre fzteam2 dans s-lohn04. |

## SANS-OBJET (6)

| lot | dernier message | preuve | action |
|---|---|---|---|
| preuve-34 | 20261112T104604Z-M2_reste-partiel-M2-7ao7 | Branche de preuve (merges seuls) m2/preuve-34-ensemble-1112 ; seul code en conflit backendFlag.js (off-l-03 fautes-app) : 26/27 lignes déjà dans ee18 | Aucune ; b1 de son ③ est traité au lot perf |
| filtre-nav | 20261112T142930Z-M2_chef-serveur-2-M2-18gw | Outil travail/outils/filtre-transitif.mjs (bus), pas de code d'app ; merge-tree « err » = histoire du bus | Aucune |
| itfails | 20261112T144448Z-A_mig-M2-ytn1 | VERDICT A.mig, pas de code propre ; 418560/418580/418610 dans ee18 ; 418630 G20 inscrit WAGONS 37 (ba-20, numéro neuf) | Aucune |
| realtime | 20261112T205546Z-M1-M2-nl5v | 1898160bfe = commit NUMEROS (réservation 418640) sur coord/bus-1111, pas du code. ARBEITSUNFALL-01 part avec ba-19 v2 (WAGONS : 432240/432250). | Aucune ; acquitter. |
| reprise | 20261112T105439Z-M2_reste-partiel-M2-mo04 | 6ed86b3b45 = branche de preuve d'ensemble 34 (manifeste seul). p046 @1dd97bddd2, Anträge @ea23d2fe4e et @40bd6fb115 : tous ancêtres de ee18. | Aucune ; archiver m2/preuve-34-ensemble-1112. |
| mhib | 20261112T125453Z-M2_chef-serveur-2-M2-civq | Outil travail/outils/dist-nettoyer.sh + banc ; 51d338feda et daf8bd8fd6 sont des commits du bus, pas du dépôt de l'app | Rien (outil de bus). |

## Notes des assistants
- T40 : le patch v2 (584d72310f) a été reverté sur s-wagons37b (429842c723 : liens ⑧ et p052-4 rouges). Seules les étapes 1-2 restent ; le patch doit revenir avec l'étape 5 (edge).
- koepfe-p2 : DECISIONS 17:45Z dit « P2 OUI (36) », mais l'auteur ne l'a pas proposé (gain de 3 à 6 %). La ligne est à corriger.
- W1 : la migration 431200 n'a jamais été posée ; NUMEROS est à corriger. W1-37 @b25cca7dfd est inscrit au 37.
- css-glocke / W10 : M2 avait écrit à tort à M3 « W10 au 35 » (…87cw). W10 touche styles.js, il faut donc le jeton.
- t02 et t06 entrent au 37 par la décision du propriétaire de 04:31Z (…r6i0 : seul le chef de train régénère BEWEIS et drehbuch). Le porteur est M1.ba-13.

