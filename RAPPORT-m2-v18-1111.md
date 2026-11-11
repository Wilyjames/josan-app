# RAPPORT — M2.v18 (postes n°41–42) · preuves des parcours 086 à 100

**Arbre jugé : `fddbebab1e`** (`origin/coord/train-ecrans-5`) — le **train 30 en prod** (`b8f4157fed`) puis l'**express 30b** (hotfix Team CSS), annoncés par M2.chef-preuves à 09:23Z et 09:35Z et fusionnés ici par `git merge` (jamais rebase).
Premier passage jugé sur la candidate `2a8b95bc09`, **puis tout rejoué sur `fddbebab1e`** : voir « Delta » ci-dessous.
Branche : `m2/v18-1111`. Je TROUVE et je PROUVE ; **je n'ai corrigé aucun fichier de l'app**. Mes seuls fichiers : `docs/PREUVES-1111/NNN.md` (15), ce rapport, et un banc neuf dans `src/__tests__/preuves-1111/`.

## Fait

1. Lu : `coord/bus-1111:PROTOCOLE.md`, `m2/chef-preuves-1111:CONSIGNE-PREUVES-1111.md` (avenants 1, 2, 3), `coord/uebergabe:CHEFS-1111/{groupe-7.md, REPRISE-PAR-A-1111.md, train-30.md, TETES-1111.md}`, `annuaire/A.md` et `annuaire/M1.md` du bus, les 15 rapports `docs/PARCOURS-1111/086..100.md` sur leurs branches.
2. Dressé la liste des **80 fautes** des 15 parcours (n°, gravité, fichier:ligne) et, pour chacune, son état d'après les sources.
3. **D'ABORD l'ancestralité** (avenant 1 pt 3) : `git merge-base --is-ancestor <hash> 2a8b95bc09` sur **44 hashes** de correctifs.
4. Rejoué les **70 bancs** `.rouge` des 15 parcours sur l'arbre jugé, en **un seul passage** (worktree détaché @2a8b95bc09) : 196 tests, **63 fichiers rouges, 7 verts**. Ces 7 verts sont toute la matière des verdicts PROUVÉE.
5. Essai des bancs **sur la branche du correctif, une passe par branche** : 19 branches, 19 passages. (Avenant 3 pt 2 : « un essai par faute sur la branche du correctif suffit » ; j'ai groupé les bancs d'une même branche en un seul `vitest run` — c'est le même essai, et bien moins cher. Aucune pré-preuve large.)
6. **P096-04 (BLOQUANTE) jugée en premier**, banc NEUF écrit et joué, verdict envoyé à son propriétaire et à mon chef.
7. Vérifié, pour chaque correctif hors du train 30, s'il est **dans le wagon déclaré** de sa branche (`REPRISE §4`). Trois écarts trouvés et signalés tout de suite.

## Ce que l'ancestralité a montré, et qui commande tout le reste

Le train 30 a fondu 26 branches (`train-30.md`). **Presque aucune des branches qui portent les correctifs de 086–100 n'en fait partie** :
- **hors du train** : `corr-verwaltung` (096), `lot-c-sid` (086, 091, 094, 095, 098, 099, 100 — « non prise, K retravaille »), `rev-components` (093, 098), `rev-dispoteam` (087, 097), `rev-notifications` (087, 097), `rev-datencenter` (086), `rev-dokumentation` (088), `rev-fuhrpark` (099), `rev-unterkunft` (099), `rev-ln` (092), `rev-smart` (091), `rev-abwesenheit` (095), `corr-g3-divers` (093, 094), `rev-lib` (091, 094, 097, 100), `rev-statistik` (098), `lot-k-paie-reste` (098), `fix-styles` (092), `rev-papierkorb` (100), `rev-verlauf` (100) ;
- **dans le train, mais à une tête ANTÉRIEURE au correctif** (wagon pris « à la tête dite WAGON PRÊT ») : `rev-verlauf` @3804f57b8e, `rev-statistik` @548967f091, `rev-notifications` @7c72f48c2e ;
- **dans le train** : `a/fix-planmerge-1111` @d868851dc4 (P091-1, BLOQUANT), `a/fix-lib-1111` @fbe3ab299d (quatre fichiers du parcours 100), `rev-zeitbefund` @57b0ae46c0 (P092-1/2), `corr-antraege` @189766bac2 par `rev-ma-design` (P095-Q1), et deux corrections arrivées sous un autre nom : `dedd096b7` (P095-F5) et `c15f9ba24` (P099-01).

C'est la leçon de M2.v01, confirmée sur 15 parcours de plus : **sur la candidate, aucune correction fondue ne s'est révélée fausse par accident ; les rouges sont des corrections pas encore fondues**. Les trois seules vraies ROUVERTES viennent toutes de `fix-lib`, c'est-à-dire du seul endroit où une correction fondue couvrait une autre faute que celle du parcours.

## Delta du train 30 en prod + express 30b — RIEN NE CHANGE pour 086–100

Fusion : `git merge origin/coord/train-ecrans-5` → ma tête `52f510468` contient `fddbebab1e`. Aucun conflit (je n'écris que mes propres fichiers).

Le delta `2a8b95bc09..fddbebab1e` = **6 commits**, dont 4 de A et 2 du hotfix : `7e8b6d789` (rouges du banc entier levés, matrice `state:warueck`, registre des sources), `b8f4157fe` (manifeste de production après la pose de 101000, 102000, 106000, 106100, 106300, 400000), `6d5f61e32` + `1ec0d6070` (hotfix Team CSS : `src/styles/team.js:1161`, `src/styles.js:12680`), `c0ef73199`, `fddbebab1` (artefacts refabriqués).
Fichiers d'app touchés : `src/data/quellenRegister.js`, `src/styles.js`, `src/styles/team.js`, `modules/anforderungen/components/MaFuerDich.jsx`, `modules/assistent/components/AssistentFrage.jsx`, `modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx`, `modules/ketten/components/KetteSteuerung.jsx`, `modules/statistik/firmenkosten.js`, `modules/verlauf/aktionen.js`, + la migration `20261111400000_a_rechte_matrix_warueck.sql`.

Deux de ces fichiers touchent mes parcours de près — `FahrgemeinschaftBereich.jsx` (P099-01, P099-07) et `src/styles.js` (P092-4, dont les lignes 11993 / 12094) — donc je n'ai rien déduit : **j'ai tout rejoué**.

1. **Ancestralité refaite** : les 52 hashes de correctifs retestés par `git merge-base --is-ancestor <hash> fddbebab1e`. **Résultat identique** : les mêmes 10 sont DANS (`d868851dc4`, `57b0ae46c0`, `9754e51a7`, `dedd096b7`, `189766bac2`, `c15f9ba24`, `d724590fe`, `ebcdcf446`, `885ebf5a6`, `fbe3ab299`), tous les autres HORS. Le delta **n'a fondu aucun wagon** : les 6 écarts de wagon signalés plus bas tiennent tous.
2. **Bancs rejoués** : les 70 bancs des 15 parcours **plus mon banc neuf**, en un passage sur `fddbebab1e` → 71 fichiers, 199 tests, **64 rouges / 7 verts, code nu 1**. Comparé au passage sur `2a8b95bc09` : **même liste de fichiers rouges et verts, et même nombre de tests et de rouges dans chacun des 63 fichiers de parcours** (`diff` des deux relevés : vide). Les 2 rouges de plus et les 3 tests de plus sont exactement mon banc P096-04, qui n'était pas dans le premier passage groupé.

**Conclusion : les 80 verdicts valent tels quels sur la tête de prod.** Les 7 verts (donc les 6 PROUVÉES et la part bloquante de P100-06) sont verts sur `fddbebab1e` ; les 3 ROUVERTES et les 3 « ne couvre pas le cas » y sont encore rouges ; P096-04 y est encore ouverte.
Les rouges de base que mon chef m'a dit de ne pas compter ni router (k1676, v10.be-recettes-310, r34-kraftstoff ×2, josan-v2-001 ⑥, sceaux-morts ②, s01-quellen-register) ne sont pas des bancs de parcours : aucun n'entre dans ce compte.

## Tableau de compte par parcours

| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 086 | 2 | 2 | 0 | 0 | 2 | 0 | 0 | 0 |
| 087 | 6 | 6 | 0 | 0 | 6 | 0 | 0 (+1 part : F6 App.jsx) | 0 |
| 088 | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 |
| 089 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| 090 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| 091 | 6 | 3 | **1** (P091-1, BLOQUANT) | 0 | 2 | 0 | 2 | 1 (n° 31) |
| 092 | 5 | 4 | **2** (P092-1, P092-2) | 0 | 2 | 0 | 1 | 0 |
| 093 | 4 | 4 | 0 | 0 | 4 | 0 | 0 | 0 |
| 094 | 6 | 3 | 0 | 0 | 3 | 1 (non dû) | 3 | 0 |
| 095 | 6 | 6 | **1** (F5) | **1** (F4, ne couvre pas le cas) | 5 | 0 | 0 | 0 (+2 questions) |
| 096 | 10 | 9 | 0 | 0 | 9 | **2 bancs écrits** (P096-04 : comportement + texte) | 1 | 0 |
| 097 | 5 | 4 | 0 | 0 | 4 | 0 | 1 | 0 |
| 098 | 8 | 5 | 0 | 0 | 5 | 0 | 2 | 1 (P098-5) |
| 099 | 8 | 6 | **1** (P099-01) | 0 | 5 | 0 | 2 | 0 |
| 100 | 11 | 8 | **1** (P100-02) **+ 1 moitié** (P100-06) | **2** (P100-09, P100-10) **+ 1 moitié** (P100-06) | 4 | 0 | 2 | 1 (n° 31) |
| **TOTAL** | **80** | **61** | **6 + 1 moitié** | **3 au sens strict + 1 « ne couvre pas le cas »** | **52** | **2 bancs écrits** | **16 (+2 parts)** | **3** |

Lecture du total : 61 fautes dites corrigées = 6 PROUVÉES + 1 à moitié prouvée (P100-06) + 2 ROUVERTES + 52 PAS DANS CE TRAIN. Les 19 autres fautes sont 16 ouvertes et 3 décisions.

> **Une ligne a bougé après coup, et c'est la bloquante.** Au premier passage, P096-04 était « ouverte, prouvée présente » : rien ne la corrigeait. Son propriétaire A.l-supakv l'a corrigée dans l'heure (`8310ecf95`, train visé 32) et me l'a rendue sur le bus. Elle passe en « dite corrigée » et, son hash étant hors de la tête de prod, en **PAS DANS CE TRAIN** — d'où 61 / 52 / 16 au lieu de 60 / 51 / 17. Le détail, et la leçon sur mon banc, sont dans `docs/PREUVES-1111/096.md`.

- **Les 6 PROUVÉES** : P091-1 (BLOQUANT, `planMerge`), P092-1, P092-2, P095-F5, P099-01, P100-02. Plus la part bloquante de P100-06.
- **Les 3 ROUVERTES au sens strict** (correctif DANS l'arbre fondu, banc rouge) : P100-09, P100-10, et la seconde moitié de P100-06 — toutes trois issues de `a/fix-lib-1111`.
- **Une seule correction qui ne couvre pas le cas du rapport** (hash hors du train, banc rouge sur la branche qui le porte — 2ᵉ cas de ROUVERTE, CONSIGNE §4) : **P095-F4**. J'en avais annoncé trois : **088-1 était un artefact de mesure de ma part** (voir ci-dessous) et **P100-05 a été corrigée depuis** par M1.c-durch (`03ecb615cd`, banc vert sur ce hash et sur la tête actuelle `a1b35206f`).
- **Deux fautes croyaient être ouvertes et sont en fait PROUVÉES** : P099-01 (corrigée par `c15f9ba24`, mod-fahrgemeinschaft, pas par la revue à qui elle était routée) et P100-02 (corrigée par `d724590fe` sous le n° P070-04). **Cinq fautes du 098** (1, 4, 6, 7, 8) sont corrigées depuis le relevé `groupe-7`, qui les dit toutes « ENVOYÉE ». **P096-03** aussi.
- **Un banc rouge sur la branche de son correctif n'est pas toujours une faute** : P087-F1 est livrée **derrière l'interrupteur AUS `komm:antraege_ansicht`** (le banc ne peut verdir qu'après la bascule, geste de A) ; 086-1 et P095-F2 ont **deux parts sur deux branches** et ne peuvent verdir sur aucune des deux seule ; P091-5, P100-01 (n° 31) et P098-5 sont **rouges par décision**. Je l'écris pour que personne ne les reroute.

## Écarts de wagon trouvés (signalés tout de suite, avenant 1 pt 3)

| branche | wagon déclaré (`REPRISE §4`) | ce qui est au-delà | effet si rien ne change |
|---|---|---|---|
| `a/corr-g3-divers-1111` | 17aab2113b | **b4ce052e16** → P094-03, 04, 05 (3 MAJEURES Material) | « 2,5 » reste avalé en 25 sur trois écrans |
| `a/rev-statistik-1111` | b566f39087 | **970706d35** → P098-4, 07, **08 (MAJEUR)** | « 1.234,50 » reste enregistré 1,23 € |
| `a/lot-k-paie-reste-1111` | 9d7684a035 | **762f61378**, **0fe48b43f** → P098-**1 (MAJEUR paie)**, P098-6 | Stundensatz « -3 » reste accepté |
| `a/corr-verwaltung-1111` | **PAS DE WAGON** | tout le 096, dont **0fc35729b** (P096-03) au-delà même de sa tête déclarée | les 8 fautes du 096 restent dehors |
| `a/rev-lib-1111` | **PAS DE WAGON** | **50c7f2a8f7** → P100-07 (**BLOQUANT**, prouvé vert sur la branche) | une bloquante corrigée qui ne monte nulle part |
| `a/rev-unterkunft-1111` | **PAS DE WAGON** | a808de09f1 → P099-06 (mineur) | « 5.5 l/100 km » reste |

## Deux notes à verser au dossier du coordinateur

1. **`REPRISE §6` est à corriger sur P100-06.** La note dit : « P100-06 = P070-01 … mon ancienne note *corrigé au train 30* était FAUSSE ». Mesuré : `ebcdcf446` (P070-01, `fix-lib`) **est** ancêtre de 2a8b95bc09, et les deux tests du banc qui portent la part BLOQUANTE sont **verts** (« HORS LIGNE : aucun cache du service worker n'est supprimé » ; « EN LIGNE : la règle du 03.11 tient »). Seule la seconde moitié (`src/lib/chunkFehler.js#chunkFehlerArt`, le texte qui doit nommer le réseau) reste rouge. La bloquante du train 30 est donc à moitié réglée, pas pas-réglée.
2. **`src/lib/globalSuche.js:208-214` porte quatre fautes de la même règle** : P082-3, P085-2, P085-6 (toutes « REPRISE COORDINATEUR, a/fix-lib-3-1111 ») et **P090-01**, qui n'est inscrite nulle part parce que le parcours 090 a poussé après le relevé. Une seule garde (`ersteErlaubte(allow, "antr")`) les ferme toutes les quatre.

## Deux leçons de méthode, à verser au dossier

### 1. Un banc navigateur qui met son `dist` en cache fabrique de faux rouges — et m'en a fait router un

Les bancs navigateur de 088 et de 086 bâtissent l'app une fois et **gardent le bundle dans `$BANK_TMP` (défaut `/tmp`), partagé entre les têtes** :
```
const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-parcours-0NN-dist");
if (!fs.existsSync(path.join(DIST, "index.html"))) { execFileSync("npx", ["vite", "build", "--outDir", DIST, …]) }
```
Mes essais s'enchaînaient arbre jugé → branches de correctif. Le premier a bâti le bundle ; **les suivants ont testé l'ancien code**. Conséquences, toutes deux à mon débit :
- **088-1** : j'ai envoyé à M1.c-projekte un RENDU « la correction ne couvre pas le cas ». **Faux.** Remesuré avec un `BANK_TMP` neuf par tête : **1** sur la prod, **0** sur `0c9a1c5ec` (la tête même que j'avais jugée), **0** sur `66aea971f6`. La correction `108ccd7360` couvrait le cas depuis le début. **RENDU retiré auprès du propriétaire.**
- **086-1** : j'avais écrit que le banc « ne peut verdir sur aucune des deux branches seule ». **Faux.** Remesuré : **1** sur la prod, **1** sur `rev-datencenter` seul, **0** (3/3) sur `lot-c` seul — la part `App.jsx` suffit.

Avant de conclure à mon erreur plutôt qu'à la leur, j'ai vérifié que la reprise du banc 088 sur la branche du propriétaire est **rigoureusement identique** à l'original du parcours (`git diff origin/a/parcours-088-1111 66aea971f6 -- <banc>` : vide). Personne n'avait monté de borne.

**Règle pour toute fenêtre de preuves** : pour un banc navigateur à `dist` en cache, **un `BANK_TMP` neuf par tête**, sinon le deuxième essai d'une série mesure le code du premier. Vérifié non concernés : 094 (`harnisch.mjs`, dist unique par processus `-${pid}-${random}`), 099 (`mkdtempSync`), 087 `team-material-gesten` (pas de cache — mon constat « interrupteur AUS » tient), et tous les bancs non navigateur. **Seuls 088 et 086 l'étaient.**

### 2. Un banc de preuve juge le comportement, pas le texte du code

Mon premier banc de P096-04 affirmait le comportement juste **en lisant `src/supabase.js`**, faute d'une fonction exportée à piloter, et par analogie avec deux bancs du même sujet déjà dans l'arbre. Le propriétaire a corrigé la faute en **déplaçant la règle** dans `src/lib/kvEigen.js` (`ganzStattTeil`, `ganzNachRefus`) : mes assertions cherchaient des chaînes qui n'étaient plus à cet endroit, et **le banc est resté rouge alors que la faute était réparée**. Un banc de preuve doit juger le comportement du rapport, pas le texte du code — sinon il fabrique de fausses rouvertes. Je garde le banc de texte inchangé (on ne change jamais un banc pour le verdir ; il documente où la règle se trouvait) et je juge désormais P096-04 sur le banc de comportement. Vaut pour toute fenêtre de preuves qui doit écrire un banc neuf sur un fichier sans surface exportée.

## Bancs joués (liste + codes nus)

| passage | arbre / branche | fichiers | code nu |
|---|---|---|---|
| **arbre jugé (prod)**, les 15 parcours + mon banc neuf, un passage | **fddbebab1e** | 71 fichiers, 199 tests → 64 rouges / 7 verts | **1** |
| arbre jugé (candidate), les 15 parcours en un passage | 2a8b95bc09 | 70 fichiers, 196 tests → 63 rouges / 7 verts | **1** |
| banc neuf P096-04 | 2a8b95bc09 **puis fddbebab1e** | `src/__tests__/preuves-1111/p096-04-erstschreiben-part-rueckfall.rouge.test.js` | **1** et **1** (rouge voulu des deux côtés : 2 rouges, témoin ③ vert) |
| **banc de COMPORTEMENT de P096-04** | **fddbebab1e** | `src/__tests__/preuves-1111/p096-04-teil-wettlauf-verwaltung-verhalten.rouge.test.js` (PGlite, toutes les migrations, vraie RLS) | **1** — 2 tests, 1 rouge : `app_state_eigen_schreiben 403 app_state_eigen : « maDokumente » ne reçoit pas d'entrée ici` (le toast du rapport, reproduit en banc) |
| **banc de COMPORTEMENT de P096-04** | **8310ecf95** (a/l-supakv-1111) | idem | **0** — 2 tests verts ; la branche ayant déjà fusionné `fddbebab1e`, les deux essais ne diffèrent que par la correction |
| a/corr-verwaltung-1111 | @ba22cc43e | 3 fichiers (096), 6 tests | **0** |
| a/rev-datencenter-1111 | @76348b186 | 2 fichiers (086), 5 tests → 1 vert / 1 rouge | **1** |
| a/rev-dispoteam-1111 | @9101e07cd | 5 fichiers (087, 097), 16 tests → 4 verts / 1 rouge (AUS) | **1** |
| a/rev-chat-1111 | @00601bd7a | 1 fichier (087), 2 tests | **0** |
| a/rev-notifications-1111 | @b380568c7 | 3 fichiers (087, 097), 8 tests | **0** |
| a/rev-dokumentation-1111 | @0c9a1c5ec | 1 fichier (088), 2 tests → 1 rouge | **1** |
| a/rev-smart-1111 | @7aeaf56ad | 1 fichier (091), 3 tests | **0** |
| a/rev-ln-1111 | @ca1bc6619 | 1 fichier (092), 2 tests | **0** |
| a/rev-components-1111 | @0e38ae696 | 1 fichier (093), 2 tests | **0** |
| a/corr-g3-divers-1111 | @28c8e4967 | 6 fichiers (093, 094), 12 tests | **0** |
| a/rev-fuhrpark-1111 | @56830d528 | 3 fichiers (099), 8 tests | **0** |
| a/rev-unterkunft-1111 | @7340032ea | 1 fichier (099), 2 tests | **0** |
| a/rev-verlauf-1111 | @f8dad9fd5 | 2 fichiers (100), 7 tests → 1 vert / 1 rouge | **1** |
| a/rev-papierkorb-1111 | @e9214d3a6 | 1 fichier (100), 3 tests | **0** |
| a/rev-abwesenheit-1111 | @c62a4b5a2 | 1 fichier (095), 2 tests | **0** |
| a/rev-lib-1111 | @1af4f418f | 5 fichiers (091, 094, 097, 100), 25 tests → 2 verts / 3 rouges | **1** |
| a/lot-c-sid-1111 | @95bb9d46d | 12 fichiers (086, 091, 094, 095, 098, 099, 100), 34 tests → 3 verts / 9 rouges | **1** |
| a/fix-styles-1111 | @8886bbb4b | 1 fichier (092), 1 test | **0** |
| a/rev-statistik-1111 | @75a62f298 | 3 fichiers (098), 6 tests | **0** |
| a/lot-k-paie-reste-1111 | @e9eedd513 | 2 fichiers (098), 7 tests | **0** |
| a/rev-components-1111 (098) | @0e38ae696 | 1 fichier (098-5), 3 tests → 2 rouges (par décision) | **1** |

Les 10 rouges NEUFS du banc entier du train 30 (avenant 2) ne sont pas comptés : ce ne sont pas des fautes des parcours, et je ne les route pas.

## Deux fichiers de plus, pour que rien ne vive hors de git (ordre de Wilfrid, 11.11 ~10:05Z)

- `docs/PREUVES-1111/v18-codes-nus.md` — **tous les relevés bruts** : l'ancestralité des 52 hashes contre les deux têtes, la comparaison de chaque hash à son wagon déclaré (les 6 écarts), le passage des 15 parcours sur chaque tête (fichier par fichier, avec tests et rouges), les 19 passages par branche de correctif, le détail des trois rouges « la correction ne couvre pas le cas » et du rouge de P087-F1 qui n'est pas une faute (interrupteur AUS). Plus rien de mesuré ne reste dans un scratchpad.
- `docs/PREUVES-1111/v18-rejouer.sh` — le script qui rejoue tout, réutilisable par la fenêtre qui reprendra ce poste : `arbre <tête>` (un passage, les 15 parcours + mes bancs neufs), `ancetre <tête>` (les 52 hashes), `branche <branche> <bancs…>`. Lecture seule, worktrees détachés, aucun fichier de l'app touché, bancs pris tels quels. Même forme que `docs/PREUVES-1111/v01-rejouer.sh` sur `origin/m2/v01-1111` — c'est le précédent qui m'autorise un fichier de ce dossier qui n'est pas un `NNN.md`.

## Bancs neufs écrits (mes fichiers)

- `src/__tests__/preuves-1111/p096-04-teil-wettlauf-verwaltung-verhalten.rouge.test.js` — **le banc qui juge P096-04**. C'est le banc PGlite de A.l-supakv (`046-1-teil-wettlauf-verwaltung-pglite.test.js` @8310ecf95) **pris tel quel**, sans changer une ligne ni même un chemin d'import. Il couvre les deux voies du rapport en une fois : la course de `getViele` et la conséquence sur `set`. Rouge sur la tête de prod, vert sur la branche du correctif.
- `src/__tests__/preuves-1111/p096-04-erstschreiben-part-rueckfall.rouge.test.js` — P096-04, BLOQUANT sur un monde neuf. Affirme le comportement juste (donc rouge tant que la faute est ouverte) : ① `getViele` relit la ligne avant de marquer une clé `eigen` ; ② un refus 42501/403 de la porte des parts n'est pas le dernier mot quand la ligne est écrivable ; ③ témoin vert — le repli symétrique LIGNE → PART (`kvEigen.js#teilRueckfall`, K08.3b) existe et est câblé. Écrit par analogie avec les deux bancs voisins du même sujet déjà dans l'arbre (`cockpit-k08/k08-3b-…-client.test.js`, `w4/r355-eigen-viele-client.test.js` ⑤), parce que la faute vit dans une orchestration qu'aucune fonction exportée ne couvre.

## Messages envoyés sur le bus (13)

| id | à | sujet |
|---|---|---|
| `20261111T093502Z-M2_v18-A_l-supakv-3mue` | A.l-supakv | FAUTE P096-04 (BLOQUANT monde neuf), banc neuf rouge |
| `20261111T093532Z-M2_v18-M2_chef-preuves-lic8` | M2.chef-preuves | VERDICT P096-04 |
| `20261111T093534Z-M2_v18-M1_r29a-bq29` | M1.r29a | P096-03 hors hash vert + corr-verwaltung SANS WAGON |
| `20261111T094046Z-M2_v18-M1_r25-bc31` | M1.r25 | P094-03/04/05 hors du wagon 17aab2113b |
| `20261111T094252Z-M2_v18-M1_c-projekte-4pgw` | M1.c-projekte | FAUTE 088-1, la correction ne couvre pas le cas |
| `20261111T095038Z-M2_v18-A_l-p030-drim` | A.l-p030 | FAUTE P100-09 et P100-10 ROUVERTES + P090-01 (même règle) |
| `20261111T095040Z-M2_v18-A_l-perf-f07g` | A.l-perf | FAUTE P100-06 seconde moitié (`chunkFehler.js`) |
| `20261111T095117Z-M2_v18-A_l-horsligne-fn8p` | A.l-horsligne | P100-07 (BLOQUANT) prouvée mais rev-lib sans wagon |
| `20261111T095125Z-M2_v18-M1_c-durch-mj5t` | M1.c-durch | FAUTE P100-05, la correction ne couvre pas le cas |
| `20261111T095211Z-M2_v18-M1_c-stat-bagw` | M1.c-stat | P098-4/07/08 hors du wagon b566f39087 |
| `20261111T095213Z-M2_v18-M1_lot-k-l7q9` | M1.lot-k | P098-1/6 hors du wagon 9d7684a035 |
| `20261111T095215Z-M2_v18-A_u-app2-6and` | A.u-app2 | FAUTE P095-F4, banc rouge sur lot-c @95bb9d46d |
| `20261111T095522Z-M2_v18-M2_chef-preuves-ab9h` | M2.chef-preuves | COMPTE v18 train 30 (tableau complet, 6 écarts de wagon) |
| `20261111T100236Z-M2_v18-M2_chef-preuves-y1w8` | M2.chef-preuves | COMPTE v18 train 30 + express 30b (delta rejoué, aucun verdict ne change) |
| reçu : `20261111T100302Z-A_l-supakv-M2_v18-1bpo` | **de** A.l-supakv | P096-04 corrigée @8310ecf95 — **accusé** avec ma décision sur le banc |

## Delta du train 31 — mes 15 parcours, et les parcours 006 à 085 confiés par mon chef

Tout est détaillé dans **`docs/PREUVES-1111/DELTA-31.md`** (une ligne par faute : correctif, banc, code nu, verdict, pourquoi) et **`docs/PREUVES-1111/v18-codes-nus-31.md`** (les mesures nues, les 242 commits annulés, l'ancestralité vérifiée correctif par correctif).

**Mes 15 parcours (086–100), 80 fautes : 25 PROUVÉES · 2 ROUVERTES (celles déjà rendues au 30) · 33 restent PAS DANS CE TRAIN · 9 ouvertes · 3 décisions · 8 non tranchables (sonde navigateur, pas de banc vitest).**
Mouvement : **13** « PAS DANS CE TRAIN » deviennent **PROUVÉES**, **5** « ouvertes » sont vertes (corrigées depuis mon relevé), **1 rouverture levée** (P100-09, code nu 0), **aucune régression** parmi les 6 déjà PROUVÉES.

**VERDICT P096-04 (ma bloquante) : reste PAS DANS CE TRAIN, faute toujours en prod.** `8310ecf95` n'est pas ancêtre de `d39850566` (train 32 visé) ; mes deux bancs donnent **1** et **1** sur la tête de prod. Rien à rendre à son propriétaire : sa correction est éprouvée sur sa branche et attend son train.

**Parcours 006–085, 138 fautes : 76 PROUVÉES · 1 ROUVERTE (P073-F4) · 51 restent PAS DANS CE TRAIN · 1 n'est pas une faute (interrupteur AUS : P030-3) · 9 non tranchables par un banc.**

### Ce que ce passage m'a appris (à verser aux leçons de méthode)

3. **Un hash du delta n'est pas forcément le correctif.** Dix rouges auraient été rendus comme rouvertures si je m'étais arrêté à « ancêtre et non annulé » : le hash listé était une **tête de wagon** (`9d7684a035` lot-k, `b566f39087` rev-statistik) ou une **tête d'assemblage** (`8429f3f0c2`), et le vrai correctif, lu dans la colonne « correctif » de la fiche, était hors de l'arbre. **Avant d'accuser, je relis la fiche et je teste le vrai correctif.**
4. **`TMPDIR` long = Chrome ne démarre pas** (`FATAL … Socket path too long`) et tout un banc navigateur devient rouge. Cinq dossiers de parcours (093, 094, 099, 080, 084) ont été mesurés faux, puis rejoués avec `TMPDIR=/tmp/pwF` : 093 passe à **0**. Désormais je cherche cette ligne dans les sorties avant tout verdict, et `TMPDIR` est court.
5. **Pour trancher « wagon reverté ou pas », il ne faut pas deviner par le nom de la branche** : `git branch -r --contains` répond « oui » pour toute branche coupée après le train. J'ai construit le jeu **exact** des commits annulés — `git rev-list <fusion>^2 --not <fusion>^1` pour chacun des 16 reverts, **242 commits** — et c'est l'appartenance à ce jeu qui tranche.
6. **Le nom d'une faute dans un commentaire d'en-tête n'est pas un titre de test** : je ne reconnais un test dédié que sur une ligne qui ouvre un `it`/`test`/`describe`. Sans cette règle, **P096-04** passait pour verte alors que son banc de comportement est rouge.

## Tête jugée

**Train 31 : `d39850566`** (`origin/coord/train-ecrans-5` : train 31 en prod `@40295b704` + le manifeste), fusionnée dans `m2/v18-1111` par `git merge`. Avant elle : `fddbebab1e` (`origin/coord/train-ecrans-5` : train 30 en prod + express 30b). Premier passage sur la candidate `2a8b95bc09`, rejoué à l'identique sur `fddbebab1e`.

## POINT D'ARRÊT

**Passage du train 31 fini : les parcours 006 à 100 sont jugés sur la tête de prod `d39850566`.** `DELTA-31.md` et `v18-codes-nus-31.md` sont poussés ; deux RENDUS envoyés (P073-F4 rouverte ; P100-09 rouverture levée) ; deux écarts de wagon toujours ouverts signalés au coordinateur (lot-k et rev-statistik, dont trois fautes de paie). J'attends le train suivant : `git merge <tête>` (jamais rebase), puis rejeu du delta.

### Passage précédent

**Passage du train 30 et de l'express 30b fini ; j'attends le train 31.** Les 15 parcours (086–100) sont jugés sur la tête de prod `fddbebab1e` ; les 15 fiches `docs/PREUVES-1111/086..100.md`, les relevés bruts `v18-codes-nus.md` et le script `v18-rejouer.sh` sont poussés ; 13 messages envoyés, 1 reçu et accusé.
**Dernier fait**, 10:25Z : P096-04 (la bloquante) a été corrigée par A.l-supakv (`8310ecf95`, train visé 32) ; j'ai pris son banc PGlite tel quel comme banc de comportement, mesuré **1 sur `fddbebab1e`** et **0 sur `8310ecf95`**, et la faute passe de « ouverte » à **PAS DANS CE TRAIN**. Mon banc de texte reste inchangé et rouge, avec la raison écrite dans `096.md`.
Au réveil sur l'INFO « TRAIN 31 en prod @<tête> » : `git merge <tête>` (jamais rebase), puis rejeu du **delta seulement** — les 52 « PAS DANS CE TRAIN », les 3 ROUVERTES (P100-09, P100-10, part `chunkFehler` de P100-06), les 3 « ne couvre pas le cas » (088-1, P100-05, P095-F4), les deux bancs de P096-04, et les fautes dont les fichiers ont changé (`git diff --name-only fddbebab1e <nouvelle tête>`). `./docs/PREUVES-1111/v18-rejouer.sh arbre <tête>` et `… ancetre <tête>` font les deux passages d'un coup.
Le train 31 doit porter les wagons de `rev-dispoteam`, `rev-notifications`, `rev-fuhrpark`, `rev-verlauf`, `rev-smart`, `rev-ln`, `rev-components`, `corr-g3-divers`, `rev-datencenter`, `rev-dokumentation`, `fix-styles` — c'est là que les 52 tomberont, et c'est là qu'il faut que les 6 écarts de wagon signalés aient été réglés ; `a/l-supakv-1111` (P096-04) est annoncée pour le train 32.
Rien n'est en cours hors de git. Pas de chaîne de battement.
