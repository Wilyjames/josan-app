# Train 37 — wagons attendus / reçus

Chef : M2.chef-37 (ex chef-36). Branche : a/train37-1113, ouverte depuis ee18deeb2c (prod 36), poussée à 03:58Z.
Méthode : celle du 36 (merge sans rebase, manifeste par l'outil), plus la règle 4 bis : lecteurs-complets.mjs sur l'union. Si la liste dépasse 80 % des fichiers, on joue la suite entière en parties. Chaque rouge est comparé à ee18deeb2c.
Aide : t34-a (pré-vol et pglite). Migrations : FILE-37 à demander à A.mig quand la liste sera fixée.

| wagon | branche @tête | RENDU (id bus) | 4 bis md5 | migrations | état |
|---|---|---|---|---|---|
| s-methode (outil) | m2/s-methode-1113 @1f154915b2 | …bprl / LIBRE …cq7x | 06c21447 (779 ; 744 joués : 740 verts, 4 rouges préexistants ; 35 nav → nav37 …t14o) | — | ACCEPTÉ @e62d14ff0b : nav37 34/35, build-ohne-variablen ④ rouge aussi sur ee18 |
| s-droits37 | ? | — | — | 418650 (corrigée, OUI A.mig) ? | attendu |
| s-ki37 | ? | — | — | 420600, 420800 (numéros gardés) | attendu |
| s-maplan37 | ? | — | — | — | attendu |
| s-lohn04 | ? | — | — | 431400 ? | attendu |
| s-lib37 (c) | ? | — | — | — | attendu |
| s-wagons37a | m2/s-wagons37a-1113 (SANS le LN papier : il passe par l'express) | — | — | 429860, 429900, 429950, 431500 | attendu |
| s-wagons37b | ? | — | — | — | attendu |
| s-rouges37 | ? | — | — | — | attendu |
| s-noms37 | ? | — | — | — | attendu |
| s-secu37 | ? | — | — | — | attendu |
| s-chat37 | ? | — | — | — | attendu |
| M3.css-finir W9 + ① | @67a8f1ccff | — | — | — | reçu, en attente du 4 bis |
| M3.css-finir W11 | @af5d7aff74 | …e88r | 5698ddd4 (11628/11636, 5 rouges = ee18) | — | 4 bis reçu ; à monter après l'express |
| M3.vitesse W1 | @b25cca7dfd (verlaufTabelle.js l.162-166 + 215) | — | — | — | reçu, en attente du 4 bis |
| M1 uk-06/07 (b) | @b7925f6002 | — | — | — | attendu |
| M1 t03 v2 (ba-18) | ? | — | — | 418420 ? | attendu |
| M1 autres (ba-19, ba-20 t48-v2, …) | ? | — | — | 418470 ? | attendu |
| M1 ba-19 arbeitsunfall v2 | m1/ba-19-arbeitsunfall-v2-1113 @e843f51ae0 (RENDU …3r2r ; 432240/432250) | …l8vg, vérif M1 …9228 | — | 418460, 418640 → numéros neufs A.mig (…ahq3) | reçu ; OUI M1 après numéros + nav37 (48) |
| M1 ba-20 T48 v2 | m1/ba-20-t48-v2-1113 @4231a7dce1 | — | — | 418470 → numéro neuf (…ahq3) | attendu |
| M1 ba-20 G20 | m1/ba-15-g20-1112 @1c22425b7f | — | — | 418630 → numéro neuf (…ahq3) | attendu |
| M1 ba-12 T04 v2 | @1c7c0eeb18 | — | — | 418410 → numéro neuf (…ahq3) | attendu ; DÉCISION PROPRIÉTAIRE 04:31Z (…r6i0) : chef-37 SEUL régénère drehbuch/BEWEIS/gate-sweep par l'outil officiel sur l'union, déclaré (portes, contrôles, md5 avant/après) |
| M1 t06 (ba-13) | m1/ba-02-train37-1113 @7f38fdf8fc | — | — | — | revient dans la file (…r6i0) |
| M1 T02 (ba-13) | m1/t02-1112 @03f8b15442 | — | — | — | revient dans la file (…r6i0) |
| M1 T05 | @bed76aabdd (ba-21) | — | — | — | attendu |
| M1 T09 | @30ffa7dd36 (ba-21) | — | — | — | attendu |
| M1 T07 Bußgeld | @9e3b839ff1 (ba-22) | — | — | — | attendu |
| M1 T10 Kaution | @9f2c7fae89 (ba-22) | — | — | — | attendu |
| M1 T42 Anreise | @edc16dc1b3 (ba-22) | — | — | — | attendu |
| M1 T51 Nachtrag-Tracker | m1/t51-w2-1112 @b65b8cf3cb (oublié 35/36, …dwt3) ; ba-21 doit merger ee18 | — | — | aucune (AUS projekte:nachtrag_tracker) | inscrit ; attend RENDU ba-21 |
| T24 (oublié depuis le 35) | a/t24-1112 @c7645b0644 → m2/t24-37-1113 (porteur s-secu37) | — | — | 402170 → numéro neuf A.mig | attendu |
| a2-modules | m2/a2-modules-1113 (pas de -fix) | — | — | — | attendu (après) |
| a2-sql-fix | ? | — | — | — | attendu (après) |
| a2-partiels-fix | ? | — | — | — | attendu (après) |
| a2-durch-fix | ? | — | — | — | attendu (après) |
| a2-droits-fix | ? | — | — | — | attendu (après) |
| a2-plan-fix | ? | — | — | — | attendu (après) |

Ouverts : les 73 sondes Chromium vers Google (s-methode) face au « 0 obligatoire » de TRAIN37-COMMUN (règle headless-shell de s-rouges37, 03:55Z).

## EXPRESS LN PAPIER (prioritaire, ordre M2 04:10Z)
- a/express-ln-papier-1113 depuis ee18deeb2c (locale), seul wagon : m2/ln-papier-37-1113 (s-wagons37a ; ee18 + @8a4761fffe, conflits résolus comme e9da8a6d86). Le LN papier est RETIRÉ du wagon 37a pour ne pas le monter deux fois.
- 04:16Z : BLOQUÉ au pré-vol. 2 conflits (BaustellenPostfach.jsx, ln/managementRepository.js : ba-13 du 36 contre LN papier phase 2) → au porteur (merge ee18 dans sa branche).

## ÉTAT 05:25Z (M2.chef-37, compte M1) — a/train37-1113 @606fe3a32c (poussée, ls-remote vérifié)
MONTÉS (merge --no-ff, pré-vol merge-tree propre, 0 fichier réservé, 0 migration posée touchée, App/styles/roles 22520/21440/1901, 0 signature) :
- s-methode @1f154915b2 (déjà, e62d14ff0b)
- ba-19 arbeitsunfall v2 @e843f51ae0 (432240, 432250 neuves ; OUI M1 …26ro)
- T15 ba-24 @089c43b328
- T19 M3 @fc5181f2ba (document)
- W1 M3.vitesse @0cf27a05be
- W9 + ① M3 css-contraste @67a8f1ccff
- W11 M3 css-chat-cls @af5d7aff74
- s-maplan37 @d7075a634c (conflits : LohnBereich.jsx l.19 union d'import ; WORTLAUT-ABDECKUNG + LIENS-LAUF-4 refaits par leurs instruments)
- s-secu37 @b391b37838 (s-secu37 + banc ⑤)
4 bis de l'union ee18..606fe3a32c : 6930 bancs sur 7607 (md5 87c73a4b, lecteurs-606fe3a32c.txt) > 80 % → SUITE ENTIÈRE sur la tête gelée, après l'express.
ATTENDUS : T04 ba-12 @1c7c0eeb18 (4 bis + nav37 à finir ; porte neuve → régénération Gate Sweep par chef-37) ; t03 ba-18 @e9b408e4c0 (RENDU …7zja : liens ⑧ neuf structurel → kette.sh, examen chef-37) ; uk-06/07 @b7925f6002 (4 bis/nav) ; s-droits37 @5138c37d5a (suite partielle, 431410 attend OUI M1) ; s-lib37 @30551c3e8f (partiel) ; s-wagons37a @7083743689 / 37b @c73b739f6a (suites à relancer) ; s-rouges37 @9c6995d749 (2 rouges restent) ; s-noms37 @1f6aa2c056 (1 rouge neuf BLOQUÉ) ; s-ki37 @3af1091e43 (suite à relancer) ; s-lohn04 @63369b1187 (bancs non finis) ; s-chat37 ; T24 @28120c988c (partiel) ; a2-* (4 bis à faire ; a2-partiels casse liens ⑧) ; ba-20, ba-21, ba-22, ba-23 (pas de RENDU).
REFUSÉS : G20 (A.mig FILE-37 v1 : NON).

## ÉTAT 05:58Z (M2.chef-37) — a/train37-1113 @606fe3a32c (inchangée) ; EXPRESS LN @5899d6dff3 (candidate, suite entière en cours)
MONTÉS (9) : s-methode @1f154915b2 · ba-19 arbeitsunfall v2 @e843f51ae0 · T15 @089c43b328 · T19 @fc5181f2ba · W1 @0cf27a05be · W9+① @67a8f1ccff · W11 @af5d7aff74 · s-maplan37 @d7075a634c · s-secu37 @b391b37838 (nav 76/76 vert, …el3v).
PRÊTS À MONTER après le GO express (RENDU vert reçu) : a2-gestes m1/a2-gestes-fix-1113 @9300887d15 (…vpnn, 4 bis md5 96f0976a, nav 74 à nav37 ; liens ⑧ par kette ; banc 04 rouge sous AUS = rouge DÉCLARÉ avec accord M1, à vérifier au montage) ; A2-sql 03-05 @0bba6453ff (…hodn) ; a2-modules mineures @7a34054e35 (…ib1l, nav ?) ; T22 (nav @d733536472 vert …d1us) ; T42 (nav @89a299742a vert …hj50) ; T24 s-secu37 @28120c988c (…2eoo, nav 49 attendu) ; T45 M3.metier37 @c87c1ca2e8 (…o9pj, nav 103 attendu) ; T34 M3.metier37 @3ea5badb9f (…skz9, 49 nav à nav37) ; T33 M3.tuto37 @e8248a5b8e (…xi09) ; FAUTE-A2-droits-01 @9995e282a6 (…43xk, 0 rouge neuf, 21 nav) ; t03 v2 ba-18 (…7zja, nav @aadb682635 133/134 = prod ; liens ⑧ neuf structurel → kette.sh) ; 431320 Josan G8 m3/josan-g18-37-1113 @794f8a36e6 (OUI A.mig …sgxu, FILE v3).
MONTÉ 06:28Z : T38/R16 (a) @11e63b0cb1 (FILE-37 v5, md5 des 4 conformes) → a/train37-1113 @96c4bc968c.
ATTENDUS (pas de RENDU vert complet) : T04 ba-12 @1c7c0eeb18 ; uk-06/07 @b7925f6002 ; s-droits37 @5138c37d5a (partiel, 431410 attend OUI M1) ; s-lib37 @30551c3e8f ; s-wagons37a @7083743689 ; s-wagons37b @c73b739f6a ; s-rouges37 @9c6995d749 ; s-noms37 @1f6aa2c056 (1 rouge neuf) ; s-ki37 @3af1091e43 ; s-lohn04 @63369b1187 ; s-chat37 ; T24 @28120c988c ; a2-modules @a84ff0137c (nav37 attendu) ; a2-plan @6118a5c121 ; a2-sql @c8fb207d7a ; a2-partiels @0aba61dbcb (casse liens ⑧) ; a2-durch @f33b4ab399 ; ba-20, ba-21, ba-22, ba-23 ; t06, T02 (Gate Sweep, chef-37).
REFUSÉS : G20 432270 (A.mig : NON, REVOKE manquant + renommage).
OUVERT : 030100 « jamais » → OUI (a) ou (b) de M1 (…xowp).

06:41Z : s-wagons37a — OUI (a) chef-37 pour 588f00b69f (3 gardes AUS déclarées dans ETAT-CIBLE, t12-etat-cible) ; monté après son RENDU vert.

## ÉTAT 07:30Z (M2.chef-37) — a/train37-1113 @759ee90c5d (poussée, ls-remote vérifié)
EXPRESS LN PAPIER : GO envoyé à M1 à 07:22Z (…yjbz), tête 5899d6dff3 ; détail travail/chef-37/GO-EXPRESS-LN.txt. Après la pose : merge de la prod dans le 37.
MONTÉS (25) : s-methode · ba-19 AU v2 · T15 · T19 · W1 · W9+① · W11 · s-maplan37 · s-secu37 · T38/R16 @11e63b0cb1 · 030100 « jamais » · T22 @d733536472 · T24 @28120c988c (manifeste par manifest-union) · T33 @e8248a5b8e · T34 @3ea5badb9f · T42 @89a299742a · T45 @c87c1ca2e8 · T46 @c936d7721f (imports T33+T46 unis, tutoriel 21/21) · L08 ma-l-03 @459b486029 · 431320 Josan G8 @794f8a36e6 · A2-sql @0bba6453ff · a2-gestes @9300887d15 · a2-droits-01 @9995e282a6 · a2-modules @7a34054e35 (contient a84ff0137c) · t03 v2 @e9b408e4c0.
Migrations neuves du 37 contrôlées contre FILE-37 v5 (md5) : 432240, 432250, 431100, 431110, 431120, 432340, 432310, 431320, 432280, 432290, 432200 — toutes conformes.
Conflits résolus par instrument : WORTLAUT-ABDECKUNG (wortlaut-abdeckung.mjs), ANKER-APP-A-POSER (leser-anker-poser.mjs, o9on), LIENS-LAUF-4 (liens.mjs), manifeste (manifest-union.py, 0 feuille perdue).
ATTENDUS : T35 (tête ?), T04, uk-06/07, s-droits37, s-lib37 (A2'), s-wagons37a (588f00b69f), s-wagons37b, s-rouges37, s-noms37, s-ki37, s-lohn04, s-chat37, a2-plan, a2-partiels, a2-durch, ba-20, ba-21, ba-23, T36 W1 (M3.app37), L07, L10, T28, T39, L11 ; t06/T02/T04 : Gate Sweep par chef-37.
REFUSÉS : aucun (G20 corrigé en FILE v5, attend son RENDU).

## TABLEAU COMPLET 07:35Z (demande M1 07:19Z) — train 37 @759ee90c5d · gel prévu 09:00Z
Règle : un lot sans RENDU vert (4 bis + nav) au gel de 09:00Z → 38, avec sa raison. Prod du 37 visée vers 10:30Z.

### A. MONTÉS au 37 (25)
s-methode @1f154915b2 · ba-19 AU v2 @e843f51ae0 · T15 ba-24 @089c43b328 · T19 @fc5181f2ba · W1 @0cf27a05be · W9+① @67a8f1ccff · W11 @af5d7aff74 · s-maplan37 @d7075a634c · s-secu37 @b391b37838 · T38/R16 @11e63b0cb1 · 030100 « jamais » (OUI (a) M1) · T22 ba-24 @d733536472 · T24 @28120c988c · T33 @e8248a5b8e · T34 @3ea5badb9f · T42 ba-22 @89a299742a · T45 @c87c1ca2e8 · T46 @c936d7721f · M3-L08 ma-l-03 @459b486029 · M3-L06 Josan G1–G8 + 431320 @794f8a36e6 · A2-sql 03-05 @0bba6453ff · a2-gestes @9300887d15 (banc 04 rouge sous AUS, accord M1) · a2-droits-01 @9995e282a6 · a2-modules (+mineures) @7a34054e35 · t03 v2 ba-18 @e9b408e4c0.

### B. RENDU reçu → À MONTER maintenant (avant le gel)
| lot | tête | état |
|---|---|---|
| T35 (M3.qmpost37) | @3767d5a0e4 | 4 bis vert (…i6jd), nav37 attendu |
| T39 (M3.qmpost37) | @58f7132906 | 4 bis vert (…0r9k), nav37 attendu |
| M3-L09 aup-uk-03 | @f263457763 | 4 bis vert (…1pbu) |
| T04 v2 ba-12 | @1c7c0eeb18 | RENDU …op3u ; porte neuve → Gate Sweep par chef-37 |
| ba-21 juge de la pièce (T05/T09) | @1d9eacaad1 | RENDU lot 22, sous AUS, 0 rouge neuf |
| T51 ba-23 | @263f5914c0 | delta 99 nav (LIENS régénérés) |
| s-droits37 (SICHT-02 v2, lohn-05 v2, rechte-rt-session) | @6a9f4dd36f | non-nav complet, 0 rouge neuf ; 247 nav chez nav37 ; 431410 attend OUI M1 |
| s-chat37 « Quelle fehlt » | @2b4ef7e3d4 | RENDU accusé, LIBRE |
| s-wagons37b (T18, T40, decor, km-kopfzahl) | @c73b739f6a | node vert (…1zed) + nav 94/96 = 0 neuf |
| s-lib37 (01c, A2') | @30551c3e8f | nav 62/63 vert ; A2' rouges c-eventlog/manifest portés par s-lib37 (M1) |
| s-rouges37 | @9c6995d749 | nav 180/181 vert ; sceaux-morts ② et wortlaut-532 ⑪ restent (rouges = ee18) |
| s-noms37 | @aaba581c00 | nav 243/246 = ee18 ; rouge neuf …qler à vérifier |
| G20 ba-20 | @9e1c2b5e86 (432270, FILE v5 corrigé) | OUI ba-20 …0621 |
| T48 v2 ba-20 | @4231a7dce1 | RENDU attendu |

### C. EN COURS → attendus au 37 (RENDU avant 09:00Z)
| lot | porteur | état |
|---|---|---|
| uk-06/07 (b) | M1.ba-13 @b7925f6002 | 4 bis / nav |
| t06 (@26d9e14cb8) et T02 (@03f8b15442) | M1.ba-13 | Gate Sweep régénéré par chef-37 |
| T47 / W2 FZ férié | M1.ba-17 @5c62902551 | 144 nav à nav37 (…0648) |
| s-wagons37a (Plansperre, abschluss-ln-box, 431500 v4) | M2.s-wagons37a | 588f00b69f après les 776 (OUI a) |
| s-ki37 (smart-ki ×3, bouton KI) | M2.s-ki37 @3af1091e43 | incident sondes (…2241) ; suite à finir |
| s-lohn04 (lohn-04, fzteam2, Q6, ba-03/03b, É1, C6) | M2.s-lohn04 @3dc6c5b86a | C6 14/14 ; suite à finir |
| T24 nav | M2.s-secu37 | 49 nav |
| a2-plan | M2.a2-plan @6118a5c121 | 08 OUI ; 09 propriétaire ; 14 → 38 |
| a2-partiels | M2.a2-partiels @0aba61dbcb | FAUTE-06 sort du 37 (OUI a) ; le reste au 37 |
| a2-durch | M2.a2-durch @8c3519df77 | nav 492 |
| a2-ma (M1) | @51a14a08dc | 16 nav neufs |
| a2-outils (M1) | @7f9ff66278 | 3 MAJEUR, 4 rouges : à rendre vert |
| a3-app, a3-lib, a3-sql (audit 3, M1) | — | a3-sql 432410 numéroté ; fautes en cours |
| T28 (M3.css37b) | @c8d52e866e | 2 rouges neufs (épingles) |
| T31 / T32 (M3.css37b) | @6853ede4cd | jeton App.jsx |
| T36 W1 (M3.app37) | @9229fcb370 | RENDU W1 (…z25n), épingles OUI M1 → monter au RENDU nav |
| M3-L07 Josan G3 | @b64c525deb | en cours |
| M3-L10 W10-glocke | @7f9a9c3ca1 | en cours |
| M3-L11 W3 Team | @70f74bacff | nav37 attendu |
| M3-L12 koepfe-p1 | @fd013a7799 (432390, 432400) | en cours |
| T50 regex gate-sweep | M2.chef-37 | avec le Gate Sweep, au gel |
| T07 Bußgeld, T10 Kaution | M1.ba-22 (432370 T07, FILE v5) | RENDU attendu |
| file:* et state:fileindex des 15 Dispo | M1.ba-24 | après 431440 |
| perf b1 ⑥ (431160) | M1.ba-22 | RENDU attendu |

### D. → 38 (avec raison)
| lot | raison |
|---|---|
| a2-plan FAUTE 14 | décision a2-plan (…0707) : au 38 |
| a2-plan FAUTE 09 | décision du propriétaire attendue |
| a2-partiels FAUTE-06 | OUI (a) : sort du 37 (casse liens ⑧, la porte lit l'interrupteur) |
| verw-c | sorti par s-wagons37b (contradiction) ; au 38 avec une date |
| T36 écrans W2 et suivants (MonatView…) | un écran par wagon ; W2 au 37 seulement si RENDU vert avant 09:00Z, sinon 38 |
| M3-L13 LN papier phase 3 (lnp3) | express n° 2 par-dessus 5899d6dff3, RENDU visé 09:30Z : après le gel du 37 |
| koepfe P2 | jamais accepté (DECISIONS 05:10Z) |
| tout lot de C sans RENDU vert à 09:00Z | pas de RENDU vert au gel |

## MISE À JOUR 07:58Z — a/train37-1113 @6ecb5c43bf
MONTÉS EN PLUS (12) : T35 @3767d5a0e4 · T39 @58f7132906 · M3-L09 aup-uk-03 @f263457763 · ba-21 juge de la pièce @1d9eacaad1 · T51 ba-23 @263f5914c0 · s-chat37 @2b4ef7e3d4 · s-lib37 @30551c3e8f · s-rouges37 @9c6995d749 · G20 ba-20 @9e1c2b5e86 (432270) · T04 v2 ba-12 @d1b9158369 (432230 ; gate-sweep.json régénéré par chef-37 au gel) · s-droits37 @6a9f4dd36f (418650 v3, 431400).
TOTAL MONTÉS : 37.
BLOQUÉS : s-noms37 @aaba581c00 (réécrit 6 ORAKEL-*.json, interdit ; …dd9e ; blocage confirmé M1). s-wagons37b @c73b739f6a : T18 → 38 (M1 07:33Z, porteur M1.a2-gestes) ; le wagon revient SANS 401800/401810/401820.
REGISTRE (au gel, OUI M1 demandé) : c-eventlog ⑤ compte des déclencheurs 94 → 97 ; t12-etat-cible : gardes neuves en AUS dans ETAT-CIBLE.json. Rouges par accumulation sur la tête, pas la faute d'un wagon.
| T18 sauvegardes (401800, 401810, 401820) | M1 07:33Z : → 38, porteur M1.a2-gestes (m1/t18-sicherung-1113, heure de Berlin à corriger) |

## 07:40Z — a/train37-1113 @075fdac7a4 : + W10-glocke M3-L10 @7f9a9c3ca1 · A2-partiels @983d589c16 (01 02 03 04 07 09 ; 06 → 38) · T09 ba-21 @7b5ec4de38. TOTAL MONTÉS : 40.
| fiche lohn:bestaetigt_ein_richter (ba-01 vs prod) | M1 07:36Z : fiche de la prod gardée ; s-lohn04 écrit LA fiche du code du 37 (statusMapAlle + woche.js), wagon fiche à part avec la preuve C6 ; clé éteinte jusque-là |

## 07:45Z — PROD = express LN @5899d6dff3 (posée 07:40:49Z). Mergée dans a/train37-1113 @849bd1de1e. BASE DE PROD DU 37 = 5899d6dff3 (4 bis et comparaisons de rouges désormais contre 5899).
| T50 regex IDIOM.anhaengen (scripts/v10/gardes/gate-sweep.mjs l.247) | → 38 : la regex reclasse les 587 portes du Gate Sweep (gate-sweep.json, contrôles, sceaux-morts ②) ; la décision d'A du 12.11 (…aigo) exige de MESURER les portes reclassées AVANT de fondre — impossible avant le gel 08:45Z sans retenir le train (ordre du propriétaire). Porteur : M2.chef-37, au 38, première tâche après le GO du 37. |

## 08:15Z — a/train37-1113 @09ec1b0b4c (48 wagons) · GEL 08:45Z (M1)
MONTÉS depuis 07:45Z : A2-plan @9fe82863a5 (432220) · s-wagons37a @588f00b69f (429860/429900/429950, 3 gardes AUS ; 431500 v4 hors tête) · rechte-rt (s-droits37) @ef3eca30b4 · L06 Josan G1–G8 nouvelle tête @d7e6df3295 · W2-VITESSE ba-17 @5c62902551 · W3 Team @70f74bacff · koepfe-p1 @fd013a7799 (432390, 432400). Migrations contrôlées contre FILE-37 v7 (40).
BLOQUANT : build 142 assets > 140 (T45 +1, T51 +1, ma-l-04 +1) → correctif sans fichier neuf avant 08:35Z, sinon T45 et T51 sortent (proposition à M1, …g9om/ddr1/ordq).
ATTENDU avant 08:45Z (RENDU non-nav vert) : s-ki37 (nav vert …11m, suite non-nav non rendue), s-wagons37b sans T18 (@ca94bc5303), s-lib37 A2' (@a83815d7d6), uk-06/07, T07, T10, T42 v2, a3-lib, a3-sql, a2-ma, T36 W1, T28/T31, s-lohn04 lot 1, s-secu37 T24 nav, ba-24.
→ 38 (M1 07:48Z, avis des porteurs) : t06 et T02 (ba-13) · ba-03 + É1 (s-lohn04) · a2-droits mineures 02/04/05/06 · A2-droits-03 · A3-lib-07/09 · perf b1 ⑥ (ba-22) · a2-plan 08 (tête f9e7818484 non finie) · L07 Josan G3 (fin de passe 09:40Z) · T50 · T18 · a2-partiels 06 · a2-plan 09 (propriétaire), 14 · verw-c · koepfe P2 · M3-L13 lnp3 · s-noms37 (ORAKEL, BLOQUÉ) sauf nouvelle tête verte avant 08:45Z.
08:13Z : VERDICT M1 (…r7ay) : on monte m2/t34-a-assets-37-1113 @469779fc57 (140/140) ; T45 et T51 restent. MARGE NULLE : build avec la vraie borne après chaque montage ; un wagon qui ajoute un asset sort au 38.
→ 38 aussi : T36 W2 MonatView (décision M3 …ex7) · mineures a2-modules @ebd47be25b (porteur : « pour le 38 ») · a2-ma ajout @11ea25aa2a (porteur : 38) · T45 e7ad8b75dc (NE PAS LIVRER, le wagon reste @c87c1ca2e8) · T50 mesure (RENDU L5 @ff5ea54c81 : 18 portes RÜCKWEG reclassées) → 38.
08:22Z : T36 W1 + T6-03 @0f3af77350 → 38 (6 rouges neufs sur l'union, …voir message à M3.app37).
