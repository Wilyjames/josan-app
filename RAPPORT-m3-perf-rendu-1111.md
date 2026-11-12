# RAPPORT m3/perf-rendu-1111 — M3.perf-rendu : tâches longues et coût de RENDU à l'ouverture

Poste : les tâches longues (> 50 ms) et le coût de rendu à l'ouverture des écrans.
Branche partie de `origin/coord/train-ecrans-5` @f2390e145f (express 32m), fondue ensuite avec
@a2556406b4 (express 32n). **RENDU seulement** : aucun fichier de réseau, rien dans `src/modules/lohn`
(paie : je mesure et j'attribue, je ne corrige pas), rien dans `App.jsx` / `styles.js` / `src/lib`.

## Outil
`scripts/r33/boot-bank/bank.mjs` de `origin/m3/perf-mesure-1111` (M3.chef-perf), copié **hors du dépôt**
(`scripts/r33/boot-bank/bank-rendu.local.mjs`, dans `.git/info/exclude` : jamais committé), avec deux
ajouts à moi, pour `--pfad` :
- **`--profil <dir>`** — `Profiler.start` avant le clic, `Profiler.stop` après : un profil CPU du SEUL
  écran ouvert (l'option n'existait que dans le `--rundgang`). Échantillon à 100 µs.
- **`--sonde`** — compte les lectures de géométrie **forcées** (`getBoundingClientRect`, `getClientRects`,
  `scrollWidth`, `clientWidth`, `scrollHeight`, `clientHeight`, `offsetWidth`, `offsetHeight`), leur coût
  en ms, et la pile de chacune. C'est elle qui nomme le coupable.

Attribution par fichier source : `vite build --sourcemap` dans mon dist (config de profilage gardée au
scratchpad, le garde-fou `k4-asset-grenze` compte les `.map` et refusait le build), puis un agrégateur
qui remonte chaque échantillon à `src/...` par la sourcemap.

## CE QUE LES PROFILS DISENT (prod 32m, CPU ×4, 10 s après le menu, monde boot-bank)

Temps propre par fichier source, écran par écran (haut du classement) :

| écran | profil | 1er | 2e | 3e |
|---|---|---|---|---|
| Stammdaten | GF | **ZentraleBand.jsx 337 ms** | react-dom 194 | App.jsx 81 |
| Wochenplan | Dispo | **ZentraleBand.jsx 238 ms** | react-dom 204 | App.jsx 119 |
| Lohn | GF | modules/lohn/nachweis.js 137 | **ZentraleBand.jsx 114 ms** | react-dom 106 |
| Stammdaten | Büro | react-dom 218 | App.jsx 38 | lib/format.js 20 |
| Team | Dispo | react-dom 232 | komm/KommTeam.jsx 120 | komm/KommVollbild.jsx 97 |

Un seul fichier revient en tête de trois écrans sur cinq, et c'est **30 lignes de module libre**.

## WAGON 1 — `ZentraleBand.jsx` : la bande du Ressort mesurait pendant le commit (CORRIGÉ)

### Le défaut
`zeigeAktiv` (ZentraleBand.jsx:30) est un **ref callback**. React l'appelle DANS le commit : juste après
avoir muté le DOM de l'écran qu'on vient d'ouvrir, et **avant sa première peinture**. Elle y prend trois
mesures — `scrollWidth`, `clientWidth`, `getBoundingClientRect` — et chacune force le navigateur à refaire
la mise en page de **tout** l'écran, à l'instant où c'est le plus cher : le style vient de changer, rien
n'est encore mesuré. Le travail lui-même est utile (au téléphone, ramener le module ouvert dans la bande
qui défile en largeur) mais **il n'est pas urgent** : rien ne le montre tant que l'écran n'est pas peint.

Sonde, Stammdaten GF : **8 lectures forcées, 324 / 313 / 304 ms sur trois courses**, dont 6 dans
`zeigeAktiv` appelée par React (2× `scrollWidth`, 2× `clientWidth`, 2× `getBoundingClientRect`).
**Un seul appel coûte ~260 ms** sur un écran de 2572 nœuds.

### Le correctif (un seul fichier, 18 lignes)
Le geste est **gardé entier** ; il part dans `requestAnimationFrame` puis `setTimeout`, donc APRÈS la
peinture, quand la mise en page est déjà faite et en cache : les trois lectures ne coûtent plus rien.
`ramenen` vérifie `el.isConnected` (l'élément peut avoir été démonté entre-temps).
À l'œil : le même défilement, au même endroit, un frame plus tard. **Rien de replié, rien de réordonné :
pas d'interrupteur.**

### Le banc
`src/modules/gemeinsam/__tests__/perf-rendu-1111-zentraleband-browser.test.js` (navigateur, Chromium +
vite, aucune requête hors 127.0.0.1). Jugé **sur un compte, pas sur un temps** (une course a ±200 ms de
bruit) : un compteur de frames tourne pendant la mesure ; on note le frame où la bande entre dans le DOM,
puis le frame de chaque lecture de géométrie dont la pile passe par ZentraleBand.
- ROUGE : une lecture au MÊME frame que l'apparition → elle est dans le commit.
- VERT : toutes les lectures à un frame plus tard → l'écran est peint d'abord.
- Et il en faut au moins une : le geste n'est pas supprimé, il est déplacé.

Rouge avant (`view:stamm` et `view:plan`, les 6 lectures), vert après.

### Les chiffres (boot-bank, CPU ×4, médiane de 3 courses, même machine, même scénario)

| écran | tâche longue la PLUS LONGUE à l'ouverture | trois courses | Σ tâches longues | coût des lectures forcées (3 courses) |
|---|---|---|---|---|
| Stammdaten GF (2572 nœuds) | **606 → 419 ms (−187, −31 %)** | 613/606/605 → 419/411/461 | 1183 → 1185 ms | 324/313/304 → **0/1/0 ms** |
| Wochenplan Dispo (1087 nœuds) | **499 → 307 ms (−192, −38 %)** | 499/544/496 → 307/296/308 | 919 → 844 ms | 213/234/198 → **40/53/48 ms** |
| Lohn GF (1034 nœuds) | **384 → 292 ms (−92, −24 %)** | 430/384/370 → 248/313/292 | 889 → 748 ms | 121/96/83 → **1/1/0 ms** |

Les trois courses ne se recouvrent pas : le gain est au-dessus du bruit.
**Honnêteté du chiffre** : la Σ des tâches longues ne tombe pas (le travail est déplacé, pas supprimé) ;
ce qui tombe, c'est la tâche qui BLOQUE la première peinture — celle qu'on ressent.
Le « clic → dernier octet » ne bouge pas : c'est du réseau, il n'est pas à moi.
Les 40–53 ms qui restent sur Wochenplan Dispo viennent du `ResizeObserver` de `gemeinsam/ueberlauf.js`
(hors du commit, déjà) — à regarder ensuite.

## MESURÉ, PAS CORRIGÉ (hors de mon périmètre ou à instruire)
- `src/modules/lohn/nachweis.js:245` — 137 ms de temps propre à l'ouverture de Lohn GF (90 ms dans une
  seule fonction). **Paie : je mesure et j'attribue, je ne touche pas.** Pour qui prendra le wagon paie.
- `src/modules/dispoteam/komm/KommVollbild.jsx:78` — 95 ms sur Team Dispo : un `useLayoutEffect` lit
  `scrollLeft` sur cinq sélecteurs puis **dispatche un `resize` synthétique**, pendant le commit ; tous
  les auditeurs de resize de l'app repartent alors (dont `useResthoehe`). C'est le hotfix KOMM-12 de A
  (ordre de le propriétaire du 09.11) : je ne le défais pas sans instruction.
- `src/modules/dispoteam/komm/KommTeam.jsx:367` (`useResthoehe`) — 32 ms : `getComputedStyle` +
  `getBoundingClientRect` + `elementFromPoint` dans un `useLayoutEffect`.
- Stammdaten Büro : rien de gros côté JS applicatif (react-dom 218 ms en tête) — son coût est ailleurs.
- `(program)` (le moteur : style, mise en page, peinture, parse) pèse 2,1 à 3,5 s selon l'écran, soit
  plus que tout le JS applicatif réuni. Trace Chromium en cours.

## WAGON 2 — LE RECALCUL DE STYLE : CE QUE J'AI MESURÉ, ET LES DEUX PISTES QUE J'ÉCARTE

Le recalcul de style est le **premier poste du moteur**, devant la mise en page (trace Chromium,
`devtools.timeline`, CPU ×4) :

| écran | recalcul de style | mise en page |
|---|---|---|
| Stammdaten GF (2572 nœuds) | 18–25 passes, **9 960 éléments**, Σ 606 ms (max 170) | 7 passes, Σ 190 ms |
| Stammdaten Büro (1764 nœuds) | 19–22 passes, **8 882 éléments**, Σ 825 ms (max 248) | 11 passes, Σ 211 ms |
| Wochenplan Dispo (1087 nœuds) | 24–25 passes, Σ 281 ms | 9 passes, Σ 177 ms |

Les grosses passes touchent 1682 → 1682 → 1808 → 2223 → 2530 éléments : c'est quatre fois l'écran
pour un écran de 2572 nœuds. La question est : sur-invalidation, ou montage répété ?

**Piste 1 écartée — l'invalidation par le haut.** Pendant toute l'ouverture : **0** changement
d'attribut sur `<html>`, **0** sur `<body>`, **0** feuille de style ajoutée. Sur tous les conteneurs
de plus de 50 nœuds : **2** changements en tout (un `data-anker` et un `class` sur un bloc de 308
nœuds). Ce n'est pas un attribut d'ancêtre qui repeint tout.

**Piste 2 écartée — les règles `:has()`.** La page vit avec **19 807 règles CSS** sur 9 feuilles,
dont **532 avec `:has()`** et 89 avec un sélecteur universel (les feuilles du dist ET ce que
`src/styles.js` injecte à l'exécution). J'ai neutralisé **à l'exécution, avant le clic**, les 532
règles `:has()` (diagnostic seulement, jamais livré : cela change l'apparence) et remesuré :

| | passes de style | éléments recalculés | tâche longue max |
|---|---|---|---|
| avec `:has()` | 20 / 19 | 9 971 / 9 961 | 475 / 510 ms |
| sans `:has()` | 22 / 26 | 9 973 / 9 976 | 519 / 361 ms |

**Aucune différence** : ni en passes, ni en éléments, ni au-delà du bruit en ms. Sur ces écrans, le
`:has()` ne coûte rien. (Cela ne juge pas PR-verw-l-06, qui porte sur Material et que je n'ai pas
touché — c'est l'inverse : la même famille de règles ne se comporte pas pareil partout, il faut
mesurer chaque écran.) **Que personne ne reprenne cette piste pour Stammdaten : elle est vide.**

**Ce qui reste, et qui est la vraie cause.** L'écran n'est pas reconstruit — 1882 nœuds ajoutés,
795 retirés, 2572 à l'arrivée — mais il est **monté en quatre vagues** :
`+1025/-770`, puis `+121/-10` (0,9 s après), `+429/-15` (0,7 s après), `+307/-0` (0,6 s après).
Les attributs ne bougent presque pas (722 mutations en tout, dont 524 `name` et 179 `type`, soit la
pose initiale des champs). Les grosses passes de style suivent exactement ces vagues, et chacune
visite l'écran **déjà monté** en plus du neuf : 1682, 1682, 1808, 2223, 2530.

**Donc : ce que coûte le style ici, c'est de monter l'écran en quatre fois au lieu d'une.** Et ces
quatre vagues sont celles des DONNÉES — Stammdaten GF ouvre sur 5 requêtes (dont la fonction edge
`admin-accounts`), espacées de 0,6 à 0,9 s. C'est le domaine de **M3.perf-stamm (réseau)** : chaque
requête qu'il économise à l'ouverture retire aussi une passe de style de 100 à 200 ms. **Le gain est
à son crédit, pas au mien** — je le signale pour qu'il soit compté une fois, pas deux.

Ce qui reste à moi sur ces écrans après le wagon 1 est petit : 40–53 ms sur Wochenplan Dispo, dont
~8 ms au `ResizeObserver` de `gemeinsam/ueberlauf.js` et le reste aux lectures de `zeigeAktiv`, qui
ne bloquent plus la peinture. Je n'ouvre pas de chantier pour cela.

## NE PAS REFAIRE (respecté)
Matrices de droits Stammdaten (PR-gf-l-04, A.u-app3) — mesurées, pas touchées ; invalidation `:has` de
Material (PR-verw-l-06, M3 sur m3/has-invalidation-1111) ; responsive-planung / material / kraftstoff
(M1.zero-responsive) ; a/l-perf-1111 ; PR-gf-l-02 ; PR-verw-l-04.

## FICHIERS PRIS (annoncés sur le bus : A, M1, M2, M3.chef-perf, M3.perf-plan/-stamm/-double/-team)
`src/modules/gemeinsam/ZentraleBand.jsx`, `zentraleBand.css`, `ueberlauf.js`,
`src/modules/gemeinsam/__tests__/perf-rendu-1111-*`.
Vérifié avant : aucune branche `a/*`, `m1/*`, `m2/*`, `m3/*` ouverte ne les touche (seule
`origin/a/train-32-chaine-31d-1111` touche `gemeinsam/zentralen.js`, que je ne touche pas).

## POINT D'ARRÊT
**Wagon 1 (`ZentraleBand.jsx`) : fait, poussé, banc rouge→vert, gardes vertes, rendu posé sur le bus.**
**Wagon 2 (recalcul de style) : mesuré et attribué, pas de correctif — la cause est le montage en
quatre vagues, qui suit les vagues de données (réseau, M3.perf-stamm). Deux pistes écartées avec
leurs chiffres, pour que personne ne les reprenne : invalidation par le haut, et `:has()`.**

Ce qui reste ouvert, par ms gagnables, pour qui prendra la suite :
1. `src/modules/lohn/nachweis.js:245` — 137 ms à l'ouverture de Lohn GF. **Paie : pas moi.**
2. `src/modules/dispoteam/komm/KommVollbild.jsx:78` — 95 ms sur Team Dispo (`resize` synthétique
   dispatché dans un `useLayoutEffect`). Hotfix KOMM-12 de A : à instruire avec A avant d'y toucher.
3. `src/modules/dispoteam/komm/KommTeam.jsx:367` (`useResthoehe`) — 32 ms.
4. Les 40–53 ms restants de Wochenplan Dispo (`gemeinsam/ueberlauf.js`) : petits, hors du commit.

Mes outils de mesure restent hors du dépôt (`scripts/r33/boot-bank/bank-rendu.local.mjs` et
`bank-spur.local.mjs`, tous deux dans `.git/info/exclude`) ; les deux ajouts qui ont servi —
`--profil` pour `--pfad`, et `--sonde` — sont décrits plus haut et se remettent en quelques lignes
dans le `bank.mjs` de M3.chef-perf si lui les veut.
