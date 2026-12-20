# K-BANCS-PROD-T5 — bancs prod ohne-id-null adaptés au train 5, et R3 (19.12.2026)

Fenêtre C3, lot décidé par COORD3. Branche `c3/bancs-prod-t5-1219`, base = tête de `c3/train-essai-5` (1c04d428d7, contient be0b77c3a3).
Destination : train 5 (K-TRAIN-5 fusionne en avant). Exception « base = essai » déclarée par COORD3 : ce lot n'a de sens que sur le train.

## Choix : A (adapter EN PLACE)

Pourquoi A et pas B :
- Les 2 bancs prod sont complets et rangés (① AUS à l'octet, ② AN vue par vue, ③ contre-épreuves, ④ rendu statique file://, ⑤ gardes).
  Seule leur liste fermée de blocs visait la prod. Changer la liste garde TOUTES les assertions à leur place : rien à recopier,
  rien à perdre, pas de carte « assertion → autre banc » à tenir à jour.
- B aurait mélangé deux méthodes d'« avant » dans `ohne-id-null-1219` (le banc du train compare aux valeurs d'avant écrites, les bancs
  prod calculent l'avant comme « arbre moins liste fermée »). A garde les deux méthodes séparées, donc deux preuves indépendantes.

## Ce qui change dans chaque banc

### `ohne-id-null-prod-1219.test.jsx` (23 → 27 tests)
- Liste fermée = blocs « Kennung » du TRAIN :
  - `mz/modell.js` : `import { ohneIdNullAn, eigeneOhneProfil, kennungText }` → sans `kennungText` ; les 2 `kurz: kennungText(v.kurz)` (inchangés).
  - `lage/modell.js` : `import { ortStattKennung, dokumentUngelesen, postenOffenText }` → sans `ortStattKennung` ; `ortStattKennung(v, …)` (inchangé).
  - `lage/V2LageVoll.jsx` : l'import `kennungText as kennungTextOhne` ; `kennungText(kennungTextOhne(v.kurz))` → `kennungText(v.kurz)`
    (et `e.kurz`) — `kennungText`/`kennungAttr` de lagekomplett (autre clé) restent.
- La partie « null » du lot (eigeneOhneProfil, dokumentUngelesen, postenOffenText) reste dans l'avant, des deux côtés : le banc ne compare
  que la Kennung. Test 0 : « l'avant ne parle plus du lot » devient, fichier par fichier, « l'avant ne contient plus kennungText /
  kennungTitel / ortStattKennung (ni ohneIdNull pour V2LageVoll) ».
- ② AN : contrôle de fuite vue par vue en `expect.soft` (MZ ×4 profils, Lage), pour que chaque vue rapporte son propre rouge.
- ⑥ NOUVEAU, infobulle (D14 train) : clé AN → Lage : 0 title portant un id ; MZ : 0 title d'id hors des spans de l'épinglé ; les title
  de l'épinglé == avant et > 0 (la déclaration porte sur du réel) ; V2MeinZwilling.jsx ne parle pas du lot et garde ses 2 `title={…verdiktId}`.

### `ohne-id-null-prod2-1219.test.jsx` (21 → 31 tests)
- Liste fermée = blocs du TRAIN : `import { kennungText, kennungTitel } from "./ohneIdNull.js"` (Teile, V2Dossier, V2Krise) ;
  `title={kennungTitel(x.id)}>{kennungText(x.kurz)}` → `title={x.id}>{x.kurz}` ; Wochenplan l.51 inchangé ; + bloc R3 (l.54).
- D14 du train (COORD3) : « title inchangé » de la prod devient « title RETIRÉ » sous la clé AN (②), sauf V2MeinZwilling.jsx
  (épinglé) : ses title restent, == avant (déclaré).
- Les regex des spans acceptent un title absent ; « avant moins le texte » retire aussi le title (sauf MZ).
- ⑥ NOUVEAU, infobulle : clé AN → chaque vue (lageKopf, dossier, krise, wochenplan fermé et ouvert, stadt, block) : 0 title portant un id
  (verdicts de la copie, ou tout id « v2-… / v2·… », ex. l'Unterkunft de la Krise) ; MZ : 0 hors épinglé, épinglé == avant.
  Couverture : une vue n'est couverte pour l'infobulle que si son AVANT (clé AN) montre ≥ 1 title d'id : lageKopf, dossier, krise,
  wochenplanOffen, block. Contre-épreuve : mutant kennungTitel = identité → title d'id sur CHAQUE vue couverte.
- ⑥b NOUVEAU, source : chaque `<span className="v2e-id" … title={…}>` de src/modules/v2 (hors tests) passe par `kennungTitel(` ;
  exceptions FERMÉES avec compte exact : V2MeinZwilling.jsx 2 (épinglé), KriseChronik.jsx 1 (déjà déclarée dans la fiche). Parcours :
  nom testé (/lohn/i, chemin entier) AVANT lecture et avant d'entrer dans un dossier. Contre-épreuve sur un texte muté.
- ⑦ NOUVEAU, R3 : clé AN → « Tippe ein Verdikt an: Grund und Quellen. » ; aucune vue ne promet une « Kennung » (phrases déclarées
  retirées avant contrôle, et leur présence vérifiée) ; AUS : la phrase d'avant pour les 6 valeurs AUS (octet : ①) ; contre-épreuve :
  l'avant (R3 retiré) en AN promet encore la Kennung.

## Carte de couverture (choix A : chaque assertion prod reste dans son banc)

| Assertion prod | Où elle est prouvée sur le train |
|---|---|
| p1 test 0 (blocs 1 fois, doublé/absent → NON PROUVÉ) | p1 test 0, liste du train |
| p1 ① AUS ×6 valeurs × echte AUS/AN : MZ ×4, Lage, modèle, objets == avant ; avant montre la Kennung | p1 ①, inchangé |
| p1 ② AN : 0 fuite MZ/Lage ; balisage == avant − texte .v2e-id ; objets « Baustelle X · Tag » | p1 ②, fuite en soft vue par vue |
| p1 ③ contre-épreuves (avant AN fuit ; mutant AN ; mutant AUS) | p1 ③, inchangé |
| p1 ④ rendu statique 390/1280 | p1 ④, inchangé |
| p1 ⑤ gardes | p1 ⑤, inchangé |
| p2 test 0 | p2 test 0, liste du train (+ bloc R3) ; title : `kennungTitel(v.id)` (train) ↔ `v.id` (avant) |
| p2 ① AUS × 8 vues == avant ; chaque vue couverte montre la Kennung avant | p2 ①, inchangé |
| p2 ② AN : fuite contrôlée sur TOUTES les vues (Lage, Dossier, Krise, Wochenplan fermé et ouvert, Stadt, MZ, Block) | p2 ②, inchangé |
| p2 ② « title inchangé » (D14 prod) | REMPLACÉ par D14 train : title retiré (② et ⑥), MZ épinglé == avant |
| p2 ③ contre-épreuves (avant AN fuit ; kennungText identité ; Wochenplan ohneIdNullAn faux ; mutant AUS) | p2 ③, inchangé |
| p2 ④ rendu statique 390/1280 du haut de la Lage | p2 ④, inchangé |

Rien n'est retiré du train.

## R3 (relecteur K-REVUE-2)

`src/modules/v2/ansicht/V2WochenplanBand.jsx` l.54 :
`{ohneIdNullAn() ? tt("Tippe ein Verdikt an: Grund und Quellen.") : tt("Tippe ein Verdikt an: Grund, Quellen, und dieselbe Kennung wie in der Lage.")}`
AUS : même enfant texte → octet identique (p2 ①, 6 valeurs × 2). « Grund und Quellen. » existe déjà (EchtAnsicht l.72), donc déjà traduit.
Aucune nouvelle clé (correctif de la clé existante, AUS). Fiche : une ligne ajoutée (fichenIndex ne porte que la présence de la clé :
rien à régénérer).

## Déclarations

- D-Stadt : RÉSOLUE par R3-bis (COORD3 23:04Z), voir la section R3-bis plus bas.
- D-MZ : `mz/V2MeinZwilling.jsx` (ÉPINGLÉ) garde l.79 « Dieselbe Kennung wie in Lage und Wochenplan … », l.199 « Dieselben Verdikte
  und Kennungen … » et ses 2 `title={…verdiktId}`. Déclaré, constaté par le banc.
- D-Krise : `krise/KriseChronik.jsx` l.29 `title={c.dossierId}` (déjà dans la réserve de la fiche). Exception fermée du ⑥b.
- Pré-grep NATIF de `src/__tests__/_avantLot1219.js` (aide de lage-komplett-aus) : 1 ligne (l.64), « node_modules/.bin/vitest »
  pris par le motif « bin/vite » ; c'est vitest (pas d'assemblage), lancé en fils avec `env: { ...process.env }` : la wache est transmise
  (bank-wache (b)), ses refus vont au même journal. Faux positif du motif, vérifié.
- Wache : copie locale de `scripts/bank-wache.mjs` + `paie-garde.mjs` + `paie-garde.hooks.mjs` (train 5) dans le scratchpad ; seule
  différence : `WURZEL` = racine du dépôt écrite en dur (la copie n'est plus sous scripts/). Preuves avant usage dans le rendu.

## Chiffres

Tous sous la wache stricte locale, `BANK_AUSSCHLUSS` posé, `--maxWorkers=1`, un journal de refus par lancement (0 ligne partout).
Pré-grep 13:58Z et NATIF (motif 22:31Z) : 0 ligne pour les 8 bancs ; aides importées : 0, sauf `_avantLot1219.js` (déclaré ci-dessus).

| Banc | UTC | Europe/Berlin |
|---|---|---|
| ohne-id-null-1219 | 15/15 | 15/15 |
| namen-ohne-id-1219 | 3/3 | 3/3 |
| ohne-id-null-prod-1219 (adapté) | 27/27 | 27/27 |
| ohne-id-null-prod2-1219 (adapté) | 31/31 | 31/31 |
| ohne-marke-1219 | 34/34 | 34/34 |
| feinschliff-1219 | 32/32 | 32/32 |
| lage-komplett-aus-1219 | 10/10 | 10/10 |
| mz01-komplemente-1219 | 4/4 | 4/4 |

Contre-épreuves par mutation du code (fichier copié, muté, banc lancé, puis restauré ; `git diff --quiet` / `cmp` = identique), UTC ET Berlin :
- (a) `kennungText` = identité : prod 3 rouges / 27, fuite sur les 5 vues (MZ chefin, MZ einsatzleiter+…, MZ fuhrpark, MZ statistiker,
  Lage) ; prod2 3 rouges / 31, fuite sur les 6 vues couvertes (lageKopf, dossier, krise, wochenplanOffen, mz, block). Mêmes chiffres dans les 2 fuseaux.
- (b) `kennungTitel` = identité : prod2 4 rouges / 31, title d'id sur les 5 vues couvertes (lageKopf, dossier, krise, wochenplanOffen,
  block). Mêmes chiffres dans les 2 fuseaux.
- (c) R3 retiré (l.54 d'avant) : prod2 rouge à l'initialisation, « NON PROUVÉ : bloc trouvé 0 fois », 31 sautés. En plus, dans le banc :
  l'avant (R3 retiré) en AN promet encore la Kennung (⑦, vert = la contre-épreuve tient).

Build factice (règle 14:49Z) : `vite build` exit 0, 173 lignes `dist/` ; hôtes supabase réels : 0 ; lookbehind dans dist : 0.

## Ajout COORD3 (22:50Z) : `src/modules/v2/anschluss/__tests__/selbst-lesen-ecran-1219.test.jsx`

Constat K-TRAIN-6 : 10/11 sur le train 6. Le test ① « QuellenBand et V2LageVoll : clé AUS, sans plan puis avec plan » est rouge, parce que
l'avant = « parent du DERNIER commit qui a ajouté la fiche ». Sur un train qui a fusionné la prod, ce commit est côté prod. Son avant ignore donc
l'essai d5ad28b54b (C2-ZUGANG F12, style inline retiré de ol.v2l-kette dans V2LageVoll.jsx).
Sur MA base (train 5 1c04d428d7), seul le commit de l'essai (4a7d93629a) ajoute la fiche : le banc d'origine y était VERT, 11/11 (UTC,
mesuré avant l'adaptation). Le rouge est donc propre aux trains qui portent les deux commits de la fiche. L'adaptation enlève cette fragilité.

Adaptation, même méthode que les bancs ohne-id-null : avant = l'ARBRE MOINS UNE LISTE FERMÉE des blocs du lot selbst-lesen dans les 3
fichiers hôtes (QuellenBand.jsx 5 blocs, appStand.js 2, V2LageVoll.jsx 4), chacun trouvé exactement 1 fois, sinon NON PROUVÉ. Plus de git
dans le banc (ni sha, ni réf). Mêmes assertions (AUS = octet identique, 3 cartes, sans plan puis avec plan ; contre-épreuve AN).
Ajouts : test 0 (blocs 1 fois ; l'avant ne contient plus « selbst ») ; bloc doublé/absent → NON PROUVÉ ; avant NON ADAPTÉ (style F12
d'avant remis sur ol.v2l-kette, comme l'avant côté prod) → ROUGE (rendu V2LageVoll différent).

| Assertion d'origine | Où elle est prouvée (même banc) |
|---|---|
| ① AUS octet, QuellenBand + V2LageVoll, sans/avec plan, 3 cartes | ①, inchangé ; avant = liste fermée au lieu du parent de la fiche |
| ① contre-épreuve AN → rendu différent | ①, inchangé |
| ② ③ ④ (AN, aucune écriture, aucune paie) | inchangés |

Chiffres (wache stricte, 0 refus) : 14/14 UTC, 14/14 Europe/Berlin (11 d'origine + 3).
Contre-épreuve par mutation (1 ligne du lot : `selbstLesen.js` l.23 `v2SelbstLesenAn = () => true`, puis restauré) : 2 rouges / 14
(① AUS octet ; « clé AUS : rien lu, rien chargé »), en UTC ET en Berlin. Avant non adapté : rouge DANS le banc (test ajouté, vert = la
contre-épreuve tient).

## Ajout COORD3 (23:07Z) : fusion en avant de 437ee538df (prod partie 3) et `ohne-id-null-prod3-1219.test.jsx`

Fusion : 437ee538df (train 5) fusionné en avant (fils direct). 1 conflit, dans la fiche `concept-v2-ohne-id-null-1219.md` : les deux côtés
avaient ajouté en fin de fichier. Résolu en gardant les deux textes (ma ligne R3 d'abord, puis la section prod partie 3). 0 autre fichier.

prod3 sur le train : « NON PROUVÉ : bloc trouvé 0 fois », 19 non exécutés. Adapté, choix A, comme prod et prod2 :
- liste fermée = blocs du TRAIN (Warum.jsx l.79, V2TerrainLeitung.jsx l.56 : import { kennungText, kennungTitel } ;
  title={kennungTitel(…)}>{kennungText(…)}) ; mêmes assertions ;
- D14 train : « title inchangé » (prod) → « title retiré » (②) ; ④ NOUVEAU infobulle : 0 title d'id sur chaque vue (warumOffen, warumZu,
  terrain) ; couverture = l'avant AN montre un title d'id (warumOffen, terrain) ; AUS : le title porte l'id ; contre-épreuve kennungTitel = identité.

| Assertion prod3 | Où (même banc) |
|---|---|
| test 0 (blocs 1 fois, doublé/absent) | test 0, liste du train |
| ① AUS ×6 × echte AUS/AN, 3 vues == avant ; vues couvertes montrent la Kennung | ①, inchangé |
| ② AN 0 fuite par vue ; == avant − texte .v2e-id | ②, inchangé (le title part aussi) |
| ② « title inchangé » (D14 prod) | REMPLACÉ par D14 train (② et ④) |
| ③ contre-épreuves (avant AN fuit ; kennungText identité ; mutant AUS) | ③, inchangé |

Chiffres : 23/23 UTC, 23/23 Europe/Berlin (19 + 4), 0 refus.
Mutations (restaurées) : kennungText = identité → 2 rouges / 23, fuite sur warumOffen et terrain ; kennungTitel = identité → 4 rouges / 23,
title d'id sur warumOffen et terrain. Mêmes chiffres en UTC et en Berlin.

## R3-bis (COORD3 23:04Z) : `stadt/V2StadtSchicht.jsx` l.51

Même forme que R3 : une ligne d'import `import { ohneIdNullAn } from "../ohneIdNull.js"` (+ commentaire de la clé) et
`{ohneIdNullAn() ? tt("Tippe ein Verdikt an: Grund und Quellen.") : tt("Tippe ein Verdikt an: Grund, Quellen, und dieselbe Kennung wie in der Lage.")}`.
Clé AUS : même enfant texte → octet identique. L'écran Stadt reste OFF ; rien d'autre n'est touché.
Banc : `ohne-id-null-prod2-1219` (V2StadtSchicht entre dans la liste fermée : 2 blocs). Le fichier « avant » est maintenant écrit À CÔTÉ
de sa source (imports relatifs justes pour stadt/). ① AUS octet (6 valeurs × 2) couvre Stadt ; ② AN : Stadt == avant avec la phrase
remplacée ; ⑦ : clé AN, Stadt dit « Grund und Quellen. » ; AUS : la phrase d'avant (6 valeurs) ; l'avant AN (R3-bis retiré) dit encore
la phrase avec « Kennung ». La déclaration « stadt » de ⑦ est retirée (seule MZ, épinglé, reste déclarée).
Contre-épreuve par mutation (l.51 remise à l'avant, puis restaurée, `cmp` identique) : rouge à l'initialisation, « NON PROUVÉ : bloc trouvé
0 fois », 31 sautés, en UTC ET en Berlin. Le banc : 31/31 UTC, 31/31 Berlin.
Bancs voisins relancés (Stadt) : `aus-octet-hotfix7-1219` (sa carte n'allume pas ohne_id_null : Stadt AUS) et `scripts/c2-allumage/stadt-ausnahme`.

## Série complète après R3-bis (tête de ce commit), wache stricte, 0 refus, UTC / Europe/Berlin

ohne-id-null-1219 15/15 · 15/15 ; namen-ohne-id-1219 3/3 · 3/3 ; ohne-id-null-prod-1219 27/27 · 27/27 ; ohne-id-null-prod2-1219
31/31 · 31/31 ; ohne-id-null-prod3-1219 23/23 · 23/23 ; selbst-lesen-ecran-1219 14/14 · 14/14 ; ohne-marke-1219 34/34 · 34/34 ;
feinschliff-1219 32/32 · 32/32 ; lage-komplett-aus-1219 10/10 · 10/10 ; mz01-komplemente-1219 4/4 · 4/4 ; aus-octet-hotfix7-1219
19/19 · 19/19 ; stadt-ausnahme 5/5 · 5/5.
Build factice refait : exit 0, 173 lignes dist ; hôtes supabase 0 ; lookbehind dist 0.

## Ajout COORD3 (23:29Z) : `src/modules/v2/ansicht/warum/__tests__/warum-1218.test.jsx`

Constat : 14/15 sur le train 5 (437ee538df), 15/15 sur l'essai 8246c9bf7d. Test en cause : « Teile.jsx : aucune ligne ajoutée ; seules la ligne
d'import et {children} complétées ». Teile.jsx a 52 lignes sur le train (base du banc : 51). La ligne en plus est l'import ohne-marke
(81ba000dab). Le train porte aussi css:v2_feinschliff_1219 dans Teile.jsx (import et feinDazu() dans V2Stil). La chaîne de .replace
d'origine passait à côté sans rien dire : un .replace qui ne trouve rien ne signale rien.

Adaptation :
- La chaîne de .replace devient une LISTE FERMÉE `TEILE_BLOECKE` (mêmes remplacements, mot pour mot), appliquée dans l'ordre. Chaque
  bloc doit être trouvé EXACTEMENT une fois, sinon le banc est ROUGE « NON PROUVÉ : bloc trouvé n fois ». Blocs ajoutés :
  ohne-marke (ligne d'import, ` + ohneDazu()`, `ohneMarkeAn() ? null : ` de NeuMarke) et feinschliff (import, ` + feinDazu()`).
  Les blocs cibles et V2Stil ont été réécrits pour coller au texte du train (le feinschliff s'insère au milieu).
- Aucune assertion affaiblie. Le compte de lignes reste comparé deux fois :
  - l'arbre a exactement base + `TEILE_ZEILEN_DAZU` lignes (le nombre est calculé à partir de la liste : la seule ligne ajoutée est celle d'ohne-marke) ;
  - Teile.jsx moins la liste a exactement le nombre de lignes de la base.
  La comparaison avec la base reste entière.
- Nouveau test de contre-épreuve : une ligne INCONNUE dans une copie → le compte et la comparaison sont ROUGES. Chaque bloc doublé ou
  absent (muté dans le texte où il est cherché) → NON PROUVÉ.
- DÉCLARÉ : le banc garde sa base d'origine `BASIS = "d6d256a42d"` et `7c9d345f77` (R7 d'App.jsx), qui sont des sha écrits en dur,
  antérieurs à ce lot. Je ne les ai pas touchés, et je n'ai ajouté aucun sha. Les remplacer par une réf nommée serait un autre lot (à décider par COORD3).

Chiffres (wache stricte, 0 refus, pré-grep 13:58Z + NATIF = 0, 0 createServer), UTC / Berlin :
warum-1218 16/16 · 16/16 (15 + 1) ; warum-dossier-1218 24/24 · 24/24 ; ohne-id-null-prod3-1219 23/23 · 23/23.
Contre-épreuve sur le code : une ligne inconnue ajoutée dans le vrai Teile.jsx (avant NeuMarke) → 1 rouge sur 16, « expected 53 to be 52 »,
en UTC ET en Berlin ; restauré (cmp identique, git diff vide).

QUESTION OUVERTE (non mesurée, rien lancé sur la prod) : d'après COORD3, la prod 2fc9b21219 a aussi 52 lignes dans Teile.jsx (hotfix
ohne-marke-prod b2fa9f7509), et son warum-1218 est une autre version. Il reste à savoir si le warum-1218 de la prod est rouge là-bas.

## Ajout COORD3 (00:01Z) : `src/modules/v2/anschluss/__tests__/ecrans-echt-1218.test.jsx` (2/22 rouges sur le train 5)

1. « écrans de v2/ansicht : aucune ligne ajoutée » : Teile.jsx 52 au lieu de 51. Même cause que warum-1218 (ligne d'import ohne-marke).
   - Correction : une LISTE FERMÉE `LOT_ZEILEN` (les 3 blocs ohne-marke de Teile.jsx), retirée avant le compte. Chaque bloc doit être
     trouvé exactement 1 fois, sinon NON PROUVÉ.
   - Aucune assertion affaiblie, mais deux comptes :
     - l'arbre doit avoir base + lignes ajoutées par la liste (= 1) ;
     - Teile.jsx moins la liste doit avoir le compte de la base (pareil pour les 6 autres écrans, sans liste).
   - Aucun sha ajouté. Le banc garde ses sha d'origine `BASIS = "6ac04942a6"` et `7c9d345f77` (déclarés, décision COORD3 : on les garde).
2. « anschluss : … aucune paie ni supabase » : le commentaire de `appStand.js` l.75 citait le nom du fichier de paie de la semaine.
   Le commentaire dit maintenant « (le fichier de la semaine, interdit ici) » : 0 code, même nombre de lignes, `git diff` = 1 ligne.
   Le banc ne change pas pour ce test (la garde lit aussi les commentaires).
   Ce même commentaire est cité, mot pour mot, comme bloc du lot selbst-lesen à 2 autres endroits, mis à jour de la même façon :
   - le banc `selbst-lesen-ecran-1219` (ma liste fermée) ;
   - `src/__tests__/c2-aus-octet-global-1219/_lotsBloecke.json` (liste tenue à la main, déjà modifiée à la main en 92a827cbf3 et
     4bdfe4570c). Contrôle sous la wache : les 2 blocs de appStand.js de ce fichier sont chacun trouvés 1 fois.
   Effet secondaire : le nom du fichier de paie n'apparaît plus dans ces 3 fichiers.
   NON LANCÉ (déclaré) : `aus-octet-global-1219`, au pré-grep NATIF 3 lignes (`_basisBuendel.mjs`, assemblage). Sans garde native,
   il ne se lance pas.

Contre-épreuves :
- Dans le banc : une ligne inconnue dans une COPIE de Teile.jsx → ROUGE ; un bloc doublé ou absent → NON PROUVÉ ; le nom du fichier de la
  semaine remis dans une COPIE EN MÉMOIRE du commentaire → la garde de paie du banc le prend (ROUGE), le vrai fichier non.
- Sur le code : une ligne inconnue dans le vrai Teile.jsx → 1 rouge sur 24, « Teile.jsx: expected 53 to be 52 », en UTC ET en Berlin ;
  restauré (cmp identique, git diff vide).
ecrans-echt-1218 : 24/24 en UTC, 24/24 en Berlin (22 + 2).
Voisins (wache stricte, 0 refus, pré-grep 13:58Z + NATIF = 0, 0 createServer), UTC / Berlin : selbst-lesen-ecran 14/14 · 14/14 ;
selbst-lesen-pur 12/12 · 12/12 ; selbst-technisch 10/10 · 10/10 ; kopie-stand-null 64/64 · 64/64 ; quellen-zeit-1218 14/14 · 14/14 ;
heute-woche-1218 11/11 · 11/11 ; zusatz-relais-1218 6/6 · 6/6 ; warum-1218 16/16 · 16/16 ; ohne-id-null-prod2 31/31 · 31/31.
DÉCLARÉ : gesamt-1218 13/14 dans les deux fuseaux. Rouge : « la vraie réponse V1 (wochePruefen …) » → « banc : appel de paie refusé »
(c'est la garde du banc qui l'arrête, pas la wache : journal 0). C'est déjà ROUGE sans ce lot : même résultat 13/14 (UTC) dans un worktree
jetable de a5ce311629 (la tête d'avant cette tâche), puis retiré (worktree remove --force + prune). Ce banc touche un chemin de paie :
NON PROUVÉ (paie), pas de mon fait.
Diff : 0 nom de fichier de paie dans les noms. Lignes ajoutées : 2 contiennent le motif de la garde de paie (la même regex que le banc
existant, appliquée à la copie en mémoire). Aucun chemin de paie lu ou écrit.
