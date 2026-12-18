# POSE-N-DELTA-C2 — ce qu'il faut ajouter à la pose n pour avoir les bonnes têtes c2

Écrit le 19.12.2026 vers 00:55 UTC par la fenêtre C2-CONTROLE-POSE-N (lot interne I33, COORDINATION 2).
Pour : la fenêtre B du compte 1, qui assemble `reprise/pose-1218-n-essai`.

Relevés (après `git fetch` de toutes les `origin/reprise/c2-*`, vers 00:25 UTC) :
- pose n à blanc : `origin/reprise/pose-1218-n-essai` @ **`58cd803f58`** (fusion c2-relecture `fb80c7f245` + liste des verts) ;
- livraison : `origin/reprise/c2-livraison-1219` @ `6d358f42dd` (LIVRAISON-C2.md) ;
- bus : `origin/reprise/plan-1217` @ `3887722f2d` (PRETS.md l.99–169, REPONSES.md jusqu'à 23:45).

Règles tenues : aucun fichier de paie ouvert (le graphe ne lit que les chemins) ; aucun fichier de la pose n modifié ;
toutes les fusions de ce document sont simulées (`git merge-tree`, worktrees jetables, rien poussé hors de ce document).

---

## ⚠ MISE À JOUR 00:50 UTC — À SUIVRE EN PRIORITÉ (remplace l'ordre du § 3)

Pendant le contrôle, trois têtes ont bougé :
- pose n à blanc : `58cd803f58` → **`de296ca9b4`** (22 fusions du compte 1, dont la tête de pose m `d25b2dccd9` avec le hotfix iOS : 0 lookbehind dans src, la remarque du § 4 est levée) ;
  **aucune** des branches c2 du § 3 n'y est entrée ;
- `c2-integration` : `e6ac2b4ef4` → **`3fe2e0148c`** : contient en plus relecture-c2-ecrans `cb443739d7`, -ba1 `80dcd56a6f`, 403-c2 `724161ea8f`,
  zyklus-pur (I32, architektur-16-1-2 et events-factures verts) et relecture-sql-c2 (I35) ;
- `c2-rouges-base` : `8ee063b7cc` → **`f7855771c0`** : contient integ `e6ac2b4ef4` + les 4 fiches rangées dans le plan pilote (reste n°2 du § 4b réglé).

Contrôles refaits sur `de296ca9b4` : keine-paie **327/327** UTC et Berlin (grep vide) ; graphe paie 110 chaînes, **0 fautive** ;
integ `3fe2e0148c` et rouges-base `f7855771c0` contre n : 0 fautive ; build factice **160 assets, 0 hôte réel**.

**Ordre à suivre (7 fusions au lieu de 10)** — merge-tree chaîné sur `de296ca9b4` :

| # | branche @ tête | conflits prévus | résolution |
|---|---|---|---|
| ① | `reprise/c2-integration-1219` @ **`3fe2e0148c`** (⊃ ancien ①, ④, ⑤, ⑦) | `ETAT-CIBLE.json`, `concept-v2-pilot-1218.md`, `concept-v2-audit-10-4-1219.md`, `design.klassen-existieren.test.js`, `vertretung-pglite.test.js` (NACH), `V2Krise.jsx` l.14, `V2Vergleich.jsx` l.14, générés | comme § 3 ① ; fiche audit-10-4 : version integ (suite I28) |
| ② | `reprise/c2-rouges-base-1219` @ **`f7855771c0`** | `Teile.jsx`, `V2LageVoll.jsx` (ligne d'imports : union), **`propagation/zyklus.js`** (même correctif fait deux fois : garder la version de ① zyklus-pur, plus récente), `zeit.test.js`, générés | union des imports ; zyklus.js = ① ; générés : scripts |
| ③ | `reprise/c2-recette-an-1219` @ `a256184cca` | `zeit.test.js` l.315 | ligne `useC2Quellen.js` de ② (`ansicht/kanal/chatHost.js`), reste de ③ |
| ④ | `reprise/c2-pilot-p3-1219` @ `cc7e048099` | `pilotbranche/PilotBranche.jsx` (avec B-P1 de relecture-c2-ecrans), fichenIndex | union : jour de l'écran + verdict P3 |
| ⑤ | `reprise/c2-168-appelant-1219` @ `9b3f90e410` | fichenIndex | script |
| ⑥ | `reprise/c2-kontinuitaet-experte-1219` @ `552a36ae5a` | `zwilling/BueroEcht.jsx`, `zwilling/V2Zwilling.jsx`, fichenIndex | union : garde 403 + retour par l'adresse |
| ⑦ | `reprise/c2-zugang-c1-1219` @ `0e97524152` | `Teile.jsx`, `V2LageVoll.jsx`, `_c2-maquette-gemeinsam.js`, générés | union des imports ; générés : scripts |

Les bancs du § 4 ont été mesurés sur `58cd803f58` et les anciennes têtes : ils restent valables pour ce qui manque (rien du delta c2 n'est entré),
sauf pilot-173-174 (réglé par `f7855771c0`) et architektur-16-1-2 (réglé aussi par zyklus-pur dans ①). Restes c2 ouverts : t12, sicht-1218 (reel.js),
montages-c2 (V2LageVoll), chiffres-einsatz (styles.js) — § 4b n°1, 3, 4, 5.

## 0. En une phrase

La pose n n'a pris le compte 2 que jusqu'à `c2-montages @0b08af51ce` + `c2-relecture @9e4af07e67`.
**Il manque `c2-integration @e6ac2b4ef4`** (71 commits : montages b64f, fristen a6f7, bestaetigung ed3e, audit-10-4, zwei-tabs-c2, langue, paie-garde…),
puis 9 branches c2 hors intégration (section 3). Le correctif paie, lui, est bien là.

## 1. Têtes attendues : sont-elles dans la pose n ? (`git merge-base --is-ancestor <tête> 58cd803f58`)

### 1a. Les 8 têtes demandées + celles de la COORDINATION 2

| branche | tête attendue | dans n ? | tête c2 présente dans n | commits manquants | apportée par (section 3) |
|---|---|---|---|---|---|
| c2-relecture-1219 (correctif paie) | `9e4af07e67` | **OUI** | `9e4af07e67` | 0 | — |
| c2-chat-ereignis-1219 | `cc0e8ad3db` | OUI, **avec** relecture | — | 0 | — |
| c2-montages-1219 | `b64f7bc5ef` | **non** | `0b08af51ce` | 1 (QuellenBand useMemo maxAlter) | ① integration |
| c2-fristen-fragil-1219 | `a6f77b358c` | **non** | aucune (`b10036fcbb` de LIVRAISON absente aussi) | 5 | ① integration |
| c2-kontinuitaet-experte-1219 | `552a36ae5a` | **non** | aucune | 3 | ⑨ |
| c2-zugang-c1-1219 | `0e97524152` | **non** | aucune | 4 | ⑩ |
| c2-bestaetigung-verantwortlich-1219 | `ed3e45d052` | **non** | aucune (`4b0bdb5411` absente) | 3 | ① integration |
| c2-audit-10-4-1219 | `f66f78b5fa` (tête origin : `4ba33dd918`, suite I28) | **non** | aucune | 2 (4 pour la tête) | ① integration (contient `4ba33dd918`) |
| c2-zwei-tabs-c2-1219 | `3ad87d1cc7` | **non** | aucune | 33 (sa base intégration) | ① integration |
| c2-integration-1219 | `e6ac2b4ef4` (PRÊT 4 `1460a15aed` + 3 fusions à 00:19) | **non** | `0b08af51ce` (via montages) | 71 | ① |
| c2-recette-an-1219 (zeit.test, « Berliner Zeit ») | `a256184cca` (contient `8d813bc928`) | **non** | aucune | 7 hors integ | ③ |
| c2-langue-1219 | `6697356a37` | **non** | aucune | 1 | ① integration |
| c2-fichen (4 fiches) | integ `6f5dac7f27` → `e6ac2b4ef4` | **non** | `dcd036ade5` | — | ① integration |

### 1b. Toutes les têtes de LIVRAISON-C2.md (a2), 71 lignes

56 têtes sont dans n. Les 15 absentes :

| branche | tête LIVRAISON | tête origin | manquants | verdict |
|---|---|---|---|---|
| c2-integration-1219 | `336412efdb` | `e6ac2b4ef4` | 6 (71 pour l'origin) | **à ajouter ①** |
| c2-fristen-fragil-1219 | `b10036fcbb` | `a6f77b358c` | 4 | dans ① |
| c2-langue-1219 | `6697356a37` | = | 1 | dans ① |
| c2-paie-garde-1219 | `855d623a5d` | = | 1 (scripts/c2-paie/graphe.mjs) | dans ① |
| c2-audit-reste-1219 | `6fc8265c8a` | = | 1 | dans ① |
| c2-inverse-reel-1219 | `221143c4ed` | = | 4 | dans ① |
| c2-zwilling-reel-1219 | `ba42524cac` | = | 2 | dans ① |
| c2-168-appelant-1219 | `9b3f90e410` | = | 1 | **à ajouter ⑧** |
| c2-besoins-1219 | `6416bc0060` | = | 2 (docs, patchs) | ne pas fusionner (patchs déjà pris via `besoins-c2 af7f886ac3`) |
| c2-getestet-1219 | `2bd66f277b` | = | 2 (docs) | ne pas fusionner (document) |
| c2-einstellen-a / -b-1219 | `ca8427420b` / `1fe7773c69` | = | 2 / 2 | exclues (lot EINSTELLUNG du compte 1) |
| c2-perf / c2-solveur-schnell / c2-solveur-1219 | `b233e7a9f3` / `059a6eb9b8` / `fb0329a48d` | = | 1 / 3 / 6 | lot « vitesse » du compte 1, hors pose n |

### 1c. Lignes PRÊT de PRETS.md depuis 22:00 UTC, absentes de n et hors intégration

| ligne | branche | tête | manquants vs integ | verdict |
|---|---|---|---|---|
| l.100 | c2-168-appelant | `9b3f90e410` | 1 | ⑧ |
| l.142 | c2-kontinuitaet-experte | `552a36ae5a` | base pose m | ⑨ |
| l.144 + COORD 00:30 | c2-recette-an | `a256184cca` | 7 | ③ |
| l.153 | c2-pilot-p3 | `cc7e048099` | 3 | ⑥ |
| l.159 | c2-zugang-c1 | `0e97524152` | base pose m | ⑩ |
| l.166 + F50 | c2-403-c2 | `724161ea8f` | 2 | ⑦ |
| l.168 | c2-relecture-c2-ecrans + -ba1 | `cb443739d7` + `80dcd56a6f` | 11 + 1 | ④ ⑤ |
| (sans PRÊT, confié par COORD 2) | c2-rouges-base | `8ee063b7cc` | 10 | ② |
| l.128, 136, 145, 146, 149, 150, 155, 160, 164, 169 | relectures / scans (bancs `it.fails`, scripts, docs) | voir § 3bis | — | facultatif |
| l.127 | c2-pilot-validierung | `e70ee156d4` | — | **ne pas prendre** (migration 506100 annulée, doublon B K1) |

## 2. (b) Branche à ne pas prendre seule

- `c2-chat-ereignis-1219 @cc0e8ad3db` est dans n **et** `c2-relecture @9e4af07e67` aussi → pas de risque paie aujourd'hui.
  Preuve : keine-paie 322/322 sur n, UTC et Berlin (§ 4).
- Aucune autre branche c2 de n ne contient chat-ereignis sans la relecture.
- `c2-patchs-js-1219 @85cc069a49` : patchs pour le compte 1 sur zones interdites (sicht.js, InnenAnsicht.jsx, pose-cloud.sh), base pose m → **ne pas fusionner** comme branche c2.

## 3. À AJOUTER À LA POSE N, DANS CET ORDRE

Conflits = simulation chaînée : `git merge-tree --write-tree` sur `58cd803f58`, puis chaque arbre (marqueurs gardés) re-fusionné avec la suivante.
« Générés » = `fichenIndex.json` (`node scripts/zwilling-fichen-index.mjs`), `schalterManifest.json` (`node scripts/messung-schalter-manifest.mjs`),
`REGISTRE-LIVRAISON.md` (`node scripts/v2-registre/registre.mjs`) : ne jamais résoudre à la main, régénérer.

| # | branche @ tête | ce qu'elle apporte | conflits prévus | résolution |
|---|---|---|---|---|
| ① | `reprise/c2-integration-1219` @ **`e6ac2b4ef4`** | montages b64f, fristen-fragil a6f7, bestaetigung ed3e, audit-12, abwaegung-rang, zwei-tabs-c2 3ad8, audit-10-4 4ba3 (⊃ f66f), ziel-haus, zwilling-graphe/reel, inverse-reel, pilot-branche, langue, paie-garde (graphe.mjs), audit-reste, relecture-c2-moteurs, sicht-ma-c2, fiches c2-fichen | `ETAT-CIBLE.json` ; `concept-v2-pilot-1218.md` (ligne Profil) ; `design.klassen-existieren.test.js` ; `vertretung-pglite.test.js` (NACH) ; **`V2Krise.jsx` l.14** et **`V2Vergleich.jsx` l.14** ; générés | ETAT-CIBLE, NACH, design.klassen : union triée. V2Krise / V2Vergleich : une seule ligne d'imports des deux côtés → garder l'union des imports (n : `trancheVergleichDazu`, … ; integ : `mitBerichtZeile`, …), aucune ligne ajoutée. Fiche pilot-1218 : Profil côté integ (écran Pilot monté) + Rückweg côté n. Générés : scripts. |
| ② | `reprise/c2-rouges-base-1219` @ **`8ee063b7cc`** | chiffres-einsatz, lot6-konvergenz, sicht-1218, warum-dossier-aus, architektur-16-1-2, vergleich-r11, tafel-1219, pilot-173 (plan.js +21 clés), zeit.test | `Teile.jsx` l.6, `V2LageVoll.jsx` l.23 (ligne d'imports : union, `v2ZugangAn`/`ZUGANG_*` + imports de n) ; `zeit.test.js` ; générés | union des imports ; générés : scripts |
| ③ | `reprise/c2-recette-an-1219` @ **`a256184cca`** | banc recette tout allumé ; écran Zeit « (Berliner Zeit) » ; zeit.test hôtes P D-2 | `zeit.test.js` l.315 (avec ②) | garder la ligne de ② (`"src/hooks/useC2Quellen.js": ["ansicht/kanal/chatHost.js"]`, règle de convergence) et le reste de ③ |
| ④ | `reprise/c2-relecture-c2-ecrans-1219` @ **`cb443739d7`** | 7 bugs écrans c2 (graphe, focus, PilotBranche jour, inverse lundi Berlin, Stammqualität) | `inverse/reelWelt.js` (avec ①), générés | prendre ④ (correctif B-I1 postérieur à integ) |
| ⑤ | `reprise/c2-relecture-c2-ecrans-ba1-1219` @ **`80dcd56a6f`** | B-A1 HeuteZuerst mitFristTag (audit104 erster/schalter/zielPur à l'octet de f66f) | aucun | — |
| ⑥ | `reprise/c2-pilot-p3-1219` @ **`cc7e048099`** | critère P3 du pilote (concept:v2_pilot_p3_1219 AUS) | `pilotbranche/PilotBranche.jsx` (avec ④ B-P1), générés | union : jour de l'écran (④) + verdict P3 (⑥) |
| ⑦ | `reprise/c2-403-c2-1219` @ **`724161ea8f`** | scan 403 c2 + garde client `zwilling_buero_offen_lesen` + relance F50 | aucun (après ①) | — |
| ⑧ | `reprise/c2-168-appelant-1219` @ **`9b3f90e410`** | concept 16.8, `neuBewertung168.js` | générés seulement | scripts |
| ⑨ | `reprise/c2-kontinuitaet-experte-1219` @ **`552a36ae5a`** | §10.1/10.3/10.6/10.7 (base pose m) | `zwilling/BueroEcht.jsx`, `zwilling/V2Zwilling.jsx` (avec ①/⑦ zwilling-reel + 403), générés | union : garde 403 (⑦) + retour par l'adresse (⑨) |
| ⑩ | `reprise/c2-zugang-c1-1219` @ **`0e97524152`** | cibles 2.75rem sur écrans V2 du compte 1 (base pose m) | `Teile.jsx`, `V2LageVoll.jsx`, `_c2-maquette-gemeinsam.js`, REGISTRE, générés | union des imports (zugang c2 de ② + zugangc1) ; REGISTRE : script |

### 3bis. Facultatif (bancs de relecture et outils, aucun code d'app)

`merge-tree` contre n : propre, ou seulement `REGISTRE-LIVRAISON.md` (script).
`c2-relecture-c1-pose-l @5bc46b40ed`, `c2-relecture-c1-pose-m @339e7515dd`, `c2-relecture-migrations-m @92e63d7935`, `c2-relecture-planspiel @8d21596ce2`,
`c2-relecture-pose-n @0697a99276`, `c2-zwei-tabs-c1 @bc79c01fcf`, `c2-sicht-ma @4532401f26`, `c2-sicht-ma-planspiel @a6fad1bff8`,
`c2-403-scan @62c3588f92`, `c2-allumage-ordre @a1276853ce`.
Ces bancs prouvent des bugs du compte 1 par `it.fails` : ils restent verts tant que le bug existe, et passent au rouge quand il est corrigé (c'est voulu).

### 3ter. À ne pas prendre

`c2-chat-ereignis` seule · `c2-einstellen-a/b` · `c2-perf`, `c2-solveur`, `c2-solveur-schnell` (lot vitesse C1) · `c2-pilot-validierung` (annulée) ·
`c2-patchs-js` (patchs C1) · `c2-besoins`, `c2-getestet`, `c2-livraison`, `c2-langue-patches`, `c2-petits-correctifs` (documents) ·
`c2-recette-pose-n` (recette en cours sur n) · `c2-tel-premium-1217`.

## 4. Contrôles faits sur la tête de n (`58cd803f58`, worktree jetable)

- **keine-paie** (`src/modules/v2/__tests__/keine-paie.test.js`) : 322/322 UTC, 322/322 Europe/Berlin ; grep `failed|skipped|:: *$` vide.
- **Graphe paie** : `scripts/c2-paie/graphe.mjs` absent de n → repris de `c2-paie-garde-1219 @855d623a5d` (copie hors arbre).
  n contre pose m : 79 chaînes, **0 fautive**. Branches ①–⑩ contre n : 0 fautive chacune.
- **Lookbehind** : le delta ①–⑩ n'ajoute aucun `(?<!`/`(?<=` dans src. Mais n contient encore les 4 lookbehind du compte 1
  (sicht.js:87, InnenAnsicht.jsx:91, kriseFinition.js:54/59) : `pose-1218-m` @ `99486d59bc` (hotfix iOS) n'est **pas** dans n. C'est hors c2, à signaler à B.
- **Build factice** (`VITE_SUPABASE_*` = `https://faux.supabase.co`, `npx vite build`) : OK, **160 assets**, seul hôte supabase : `faux.supabase.co` (0 hôte réel).
- **Bancs** liés au delta qui existent déjà sur n (45 fichiers, chacun seul, `--maxWorkers=1`, UTC + Berlin) : **30 verts, 15 rouges** (les mêmes dans les deux fuseaux).
  Les bancs nouveaux du delta (42 fichiers) arrivent avec les fusions : ils ne sont pas sur n.

### 4a. Effet mesuré : rouges de n → avec ① + ② (fusion jetable `rouges-base 8ee063b7cc` + `integration e6ac2b4ef4`, générés régénérés par script)

| banc rouge sur n (UTC et Berlin) | cause | corrigé par | après ①+② |
|---|---|---|---|
| scripts/c2-fichen pruefen | 4 fiches avec manque | ① | **vert** |
| maxalter-band-1219 | épingle QuellenBand 84 → 100 lignes | ① (montages b64f) | **vert** |
| lot6-konvergenz-1218 | useC2Quellen lit v2/kanal en direct | ② (d) | **vert** |
| warum-dossier-aus-1218 | cibles 2.75rem hors clé | ② (e) | **vert** |
| architektur-16-1-2 | propagation → ausfuehrung | ② (c) | **vert** |
| vergleich-r11-1219 | garde sur les bancs | ② (e) | **vert** |
| tafel-1219 | 7 ≠ 2 | ② | **vert** |
| zeit.test | hôte useC2Quellen → chatEreignis/einmal | ② (et ③) | **vert** |
| design.klassen-existieren | 12 classes `planspiel1215/liste` (liste P) | compte 1 | vert sur base c2 (pas de liste P) ; **reste rouge sur n tant que la liste P n'a pas ses classes** |
| chiffres-einsatz-1215 | useC2Quellen 144 ≠ 143 | ② (b) | 144/143 réglé ; **reste rouge** : épingle `src/styles.js` (UTC 1, Berlin 2 : + « fiche et générés à jour ») → BESOIN c2 |
| sicht-1218 | `vergleich/echt.js` hors LAUF_LESER | ② (g) | réglé ; **reste rouge** : `ansicht/zwilling/reel.js` (zwilling-reel) hors LAUF_LESER → BESOIN c2 |
| montages-c2-1219 | V2LageKopf 6 > 4 lignes | ① | V2LageKopf réglé ; **reste rouge** : `V2LageVoll.jsx` 5 > 4 lignes → BESOIN c2 |
| pilot-173-174 | 21 clés c2 absentes du plan | ② (a) | **reste rouge** : 4 fiches arrivées dans ① après ② : abwaegung-rang, audit-12, bestaetigung-verantwortlich, zwei-tabs-c2 → BESOIN c2 (ROUGES-BASE) |
| t12-etat-cible | ETAT-CIBLE sans read_from `zwilling:chat_ereignis_1219` (migration 20261219503600) | **aucune branche c2 sur origin** | **reste rouge** → BESOIN c2 |

Mesure faite sur la base c2 (pose l + c2), pas sur n fusionnée : les 5 restes sont à revérifier par B après ①–⑩.

### 4b. Reste à faire côté compte 2 (pour que ①–⑩ donnent 0 rouge c2)

1. t12 : ajouter l'entrée `zwilling:chat_ereignis_1219` à `docs/schalter/ETAT-CIBLE.json` (aucune branche ne le fait).
2. pilot-173-174 : 4 clés à ajouter à `pilot/plan.js` SCHLUESSEL (abwaegung-rang, audit-12, bestaetigung-verantwortlich, zwei-tabs-c2).
3. sicht-1218 : classer `v2/ansicht/zwilling/reel.js` dans LAUF_LESER (avec raison) ou le faire passer par la porte unique.
4. montages-c2-1219 : V2LageVoll.jsx, 1 ligne de trop par rapport à la base.
5. chiffres-einsatz-1215 : épingle `src/styles.js` et « fiche et générés à jour ».

Le compte 2 les livre dans `c2-rouges-base` (nouvelle tête) ; B prend alors cette tête à la place de `8ee063b7cc` en ②.
