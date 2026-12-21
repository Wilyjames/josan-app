# RAPPORT — m3/has-invalidation-1111 (PR-verw-l-06, invalidation :has) — M3

## Défaut
Une frappe dans le filtre Material (Materialverfolgung, 200 lignes) restylait TOUT le document : 15 364 éléments sur 15 469.
Cause (mesurée, Chromium) : toute règle où `:has()` n'est PAS dans le composé final verse les traits de sa cible (`td`, `button`, `.btn`,
`[data-anker]`, `b`, `*`, `:not(x)`…) dans UN ensemble d'invalidation `:has` global ; il est programmé sur chaque ancêtre touché par `:has`
à la moindre insertion (ici le `×` de la recherche). Une cible universelle (`> *`, `> :not(.kpi)`, `> :nth-child()`) = tout le sous-arbre.

## Méthode
1. Bissection dans l'app (532 règles :has de la page neutralisées/restaurées par `selectorText`) → liste fautive close : 54 règles, puis 18, puis 5, puis 0.
2. Chaque règle réécrite en forme ÉQUIVALENTE, même spécificité, sans :has hors sujet :
   - `P:has(> Q) > X` → `P > X:is(Q, Q ~ *, :has(~ Q))` (le :has passe en position sujet) ;
   - racine dont l'enfant témoin est 1er enfant (Lohn R61) → frères `div.h ~ …` ;
   - `.classe:where([attr])` à la place de `[attr]` (Chromium prend le 1er trait du composé : la classe, rare) ;
   - quand la condition porte sur un ancêtre (`body:has(.maapp)`, `.kf-lt.stk:has(.st-sortl)`, `.side:not(:has(.mvs-grp))`, `.maapp:has(.mx-team-dk)`) :
     l'élément témoin pose lui-même un attribut sur ses racines (ref stable, compteur) — `src/modules/gemeinsam/wurzelMarke.js`,
     `src/modules/ma-design/maAppMarke.js`, TutorialLeiste → `html[data-tut-leiste]`.
3. ma-app.js est généré : `scripts/maquette/palette-zu-modul.cjs` changé à l'identique (banc mq2-generator-regen vert).

## Chiffres (même machine, même scénario, local, build de prod 32j/32p contre la branche)
| mesure | avant | après |
|---|---|---|
| éléments restylés par une frappe (sonde PR-verw-l-06) | 15 364 / 15 469 | **112** |
| éléments restylés par l'insertion d'un `<span>` | 15 364 | **112** |
| recalcul de style par frappe, CPU ×4, 6 frappes (médiane) | ≈ 1 808 ms | **≈ 34 ms** |
| règles :has dans la page Material | 532 | 398 |
| règles :has des feuilles lohn / controlling (CSS généré) | 177 / 232 | 26 / 8 |

## Équivalence visuelle (banc d'équivalence, styles calculés)
Prod 32p (a6d314d568) contre la branche fusionnée 32p + patch App.jsx, même monde, même horloge figée, 1440 px :
6 profils (master, lohn, statistiker, material, qm, mitarbeiter), 199 vues, 217 253 éléments, 52 propriétés + ::before/::after.
Résultat : 0 écart de propriété de style ; 69 écarts de largeur/hauteur seulement (lage, entscheidungen, verlauf), du même genre que deux runs de la prod
(prod contre prod : 413 écarts géométriques). Un écart réel trouvé en route (`grid-column` des enfants de `.maapp`) a été corrigé avant la mesure finale.
Outils : scratchpad M3 (aequiv.mjs / vgl.mjs), à verser dans l'arbre si A le veut.

## Fichiers
- src/styles.js (21440 tenues) : 3 lignes remplacées (16383, 17297, 17308).
- src/styles/** : refonte/{controlling,kopf,koordination,lohn,personal,qm,side}.js, cssSweep0411.js, scrollFein.js, maPlanFein.js, ma-app.js, mitteilungenChat.js, tutorialSeite.js.
- modules : ma-design/{ma-responsiv,ma-shell}.css, ma-design/maAppMarke.js (neuf), gemeinsam/wurzelMarke.js (neuf), statistik (4 refs), lohn/LohnBereich.jsx (1 ref, aucune ligne neuve, aucun calcul), maTeamB1/{TeamChats,TeamMaB1}.jsx (1 ref), tutorial/TutorialHost.jsx.
- scripts/maquette/palette-zu-modul.cjs (3 lignes).
- App.jsx (22520 tenues) : 4 lignes remplacées — PAS sur la branche (jeton) : `PATCH-App.jsx-has-invalidation.diff`. SANS ce patch, la branche est incomplète (MA : feuille palette de la boîte Bestaetigen, menu Admin, ligne Abweichung).
- Bancs suivis : fix-tank/bestaetigen-palette (portée html[data-maapp]), hotfix-nav-1111/seitenleiste-verteilt (aside porte data-mvs-grp en Admin), 2 bancs anniversaire (borne `return(<div className="maapp"`).

## Bancs (codes nus)
- sonde PR-verw-l-06 : 1 → 0.
- lecteurs styles + App.jsx + hotfix-* + wortlaut-* + diagnose : 1 820 fichiers / 19 190 tests ; rouges = préexistants en prod : wortlaut-477 ⑦, sim5-t6u-cascade-16 ⑨, fix-tank/demo-welt-netz (32p).
- gate-sweep 0, kontrollen 0, v10.loi 0, design.klassen-existieren 0, build 0, eslint 0 sur les fichiers touchés (App.jsx:13614 no-dupe-keys préexistant en prod).

## POINT D'ARRÊT
Wagon rendu à A. Attente : jeton/pose du patch App.jsx (4 lignes). Suite possible : interdire tout :has hors sujet neuf (banc statique).
