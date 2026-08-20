# TEST-ULTIME — PERFORMANCE BUDGETS

Ne jamais inventer silencieusement un seuil métier.

Ordre :
1. Wortlaut explicite ;
2. budget produit déjà documenté ;
3. sinon baseline mesurée, même environnement, même volume, même viewport.

| mesure | écran/geste | données/volume | viewport | source du budget | baseline | budget | dernière mesure | état |
|---|---|---|---|---|---|---|---|---|
| lecture intégrale de l'arbre des sources (`readdirSync` + `readFileSync`) | banc — geste des six scanners du `n°271` | 289 fichiers `.js/.jsx` hors `__tests__`, 7 536 680 octets (830 / 12 994 509 bancs compris) | — (banc, hors navigateur) | **baseline mesurée** 20.08, faute de budget produit | **à vide** : 213,6 ms (1ᵉʳ passage) puis 41,3 / 36,8 ms · **sous charge de la suite complète**, 14 passes : médiane **183 ms**, min **46,5 ms**, max **3 938,7 ms** | aucun budget déclaré — cette ligne existe pour **borner une accusation**, pas pour juger un écran | 20.08 (tick `n°284`) | **BASELINE POSÉE** |
| durée de la suite complète `npx vitest run` | banc — verdict de déploiement | 540 fichiers, 8 302 tests | — (banc) | **baseline mesurée** 20.08 | passage A **76,80 s** (`transform 157,77 s`, `import 706,00 s`, `tests 75,78 s`) · passage B **71,84 s** (`transform 147,73 s`, `import 635,65 s`, `tests 73,72 s`) | — | 20.08 (tick `n°284`) | **BASELINE POSÉE** — ⚠ à comparer au 19.08 : `import` **2 465,92 s**, soit **3,5×** ces courses. Une durée de suite n'est comparable qu'à `import` cumulé égal |
| **taille du pool vitest ↔ durée, `import` cumulé et mémoire** | banc — **la mesure qui a tranché le `n°271`** | 540 fichiers, 8 302 tests · machine **16 CPU logiques / 7,21 Go de RAM** | — (banc) | **différentiel mesuré** 20.08, trois courses de la même session | `pool défaut (CPU−1 = 15)` → **106,20 s**, `import` **1 069,43 s**, libre **plancher 0,033 Go**, lecture d'arbre **max 20 956,3 ms** / médiane 869,6 ms · `--maxWorkers=4` → **72,06 s**, `import` **146,92 s**, libre **0,224 Go**, arbre **max 331,3 ms** / médiane 168,7 · `--maxWorkers=2` → **99,94 s**, `import` **94,24 s**, libre **0,325 Go**, arbre **max 245,7 ms** / médiane 60,9 | **`maxWorkers: 4`** — le plus grand pool **mesuré sain**, et le plus rapide des trois. Le relever exige une **nouvelle mesure**, pas un raisonnement | 20.08, après correctif : `npx vitest run` **sans drapeau** → **71,16 s**, `import` **144,43 s** (541 fichiers / 8 309 tests) | **BUDGET POSÉ — `n°285`.** Brider ne coûte pas : **34,14 s de GAGNÉS** sur le pool libre. La phrase de `vite.config.js` qui refusait le bridage est **réfutée** |
| mémoire libre de la machine pendant la suite | banc — contexte de mesure obligatoire (A14) | 16 CPU logiques, **7,7 Go de RAM totale** ; vitest 4 lance jusqu'à `CPU−1` processus | — (banc) | **contexte mesuré** 20.08 | libre **0,18–1,33 Go** (moyenne 0,89 Go sur 33 relevés) · pic `WorkingSet` cumulé des processus node **1,85 Go** | — | 20.08 (tick `n°284`) | **CONTEXTE POSÉ** — c'est la variable qui covarie avec les pics de lenteur (3 938 ms ↔ 0,22 Go ; 46 ms ↔ 1,26 Go). **Toute mesure de durée de banc citée sans la mémoire libre du moment est ininterprétable** · **⚠ MIS À JOUR 20.08 par le `n°285`** : la covariance n'est plus une corrélation, c'est un **levier** — borner le pool remonte le plancher de **0,033 → 0,224 → 0,325 Go** et fait tomber la lecture d'arbre de **20 956 → 331 → 246 ms**, monotone. Une E/S pure qui coûte **46 ms au repos** et **20 956 ms sous pool libre**, à travail rigoureusement identique, ne mesure plus une dépense : elle mesure un **refus d'accès à la ressource** |
| **surveillance de la borne `maxWorkers: 4`** (ligne `P3` l.134, ouverte par le `n°285`) | banc — chaque course complète des ticks suivants | croissant : 542 fichiers / 8 323 tests au 20.08 | — (banc) | **règle de clôture posée au `n°285`** : 3 courses consécutives sous `import` **200 s** et **sans aucune expiration** → clore ; 1 expiration → rouvrir en lisant d'abord la durée de chaque rouge | course rouge du 19.08 : `import` **2 465,92 s**, deux morts à 32 929 / 28 359 ms | `import` cumulé **< 200 s**, zéro expiration | **course 1/3 — 20.08, tick `n°286`** : `Duration` **68,03 s**, `transform` 16,24 s, **`import` 131,85 s**, `tests` 24,39 s · **zéro expiration** · le seul rouge est `szenario.28 › 1.4` (`n°284`, gelé par `Q4`), qui échoue en **7 ms** sur une assertion — ce n'est pas une expiration | **1/3 — EN COURS** |

Mesures candidates :
- premier rendu ;
- interaction/drag/drop ;
- recalcul assistant ;
- recherche/filtre ;
- listes 200+ ;
- nombre de requêtes ;
- taille bundle/chunk ;
- state/KV ;
- export lourd.

A14 établit d'abord le contexte de mesure avant de juger une régression.
