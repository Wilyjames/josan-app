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
| **surveillance de la borne `maxWorkers: 4`** (ligne `P3` l.134, ouverte par le `n°285`) | banc — chaque course complète des ticks suivants | croissant : 542 fichiers / 8 323 tests au 20.08 | — (banc) | **règle de clôture posée au `n°285`** : 3 courses consécutives sous `import` **200 s** et **sans aucune expiration** → clore ; 1 expiration → rouvrir en lisant d'abord la durée de chaque rouge | course rouge du 19.08 : `import` **2 465,92 s**, deux morts à 32 929 / 28 359 ms | ~~`import` cumulé **< 200 s**~~ **RETIRÉ le 20.08 à la course 3/3** (il mesurait la machine, pas la borne — voir la colonne « état ») · **zéro expiration** — seul critère conservé | **course 1/3 — 20.08, tick `n°286`** : `Duration` **68,03 s**, `transform` 16,24 s, **`import` 131,85 s**, `tests` 24,39 s · **zéro expiration** · le seul rouge est `szenario.28 › 1.4` (`n°284`, gelé par `Q4`), qui échoue en **7 ms** sur une assertion — ce n'est pas une expiration · ⚠ **course citée SANS sa mémoire libre**, ce que la ligne du dessus déclare ininterprétable — le manque est nommé, pas rattrapé (la course est passée) · **course 2/3 — 20.08, tick suivant, `npx vitest run` sans drapeau, `EXIT=1`** : `Duration` **75,77 s**, `transform` 18,36 s, **`import` 159,74 s**, `tests` 25,41 s, `environment` 72 ms, **542 fichiers / 8 323 tests** · **zéro expiration** — la chaîne `timed out` a **0 occurrence** dans le journal (`docs/AUTOPILOT/local/vitest-p3l134-course2.log`), et l'unique `×` du journal est le même `szenario.28 › 1.4` en **7 ms** sur une assertion · **mémoire libre RELEVÉE cette fois** (34 relevés à 2,2 s, machine **7,21 Go**) : **pendant** la course, plancher **0,254 Go**, moyenne **0,359 Go** (18 relevés) ; **après** la libération du pool, palier **0,718 Go** (16 relevés) — la marche est visible au relevé 19 (`0,343 → 0,752`) et date la fin de course  · **course 3/3 — 20.08, tick suivant, `npx vitest run` sans drapeau, code de sortie 1** (journal `docs/AUTOPILOT/local/vitest-p3l134-course3.log`) : `Duration` **86,52 s**, `transform` **29,69 s**, **`import` 191,36 s**, `tests` **33,11 s**, `environment` 72 ms, **542 fichiers / 8 323 tests** · **zéro expiration** — `timed out` = **0 occurrence**, l'unique `×` restant le `szenario.28 › 1.4` du `n°284` en **7 ms** sur une assertion ; ni `Unhandled`, ni `heap`, ni `out of memory` au journal · **mémoire relevée** (60 relevés à 2,2 s, sonde `sonde-memoire-course3.mjs`, machine 7,21 Go) : **pendant** la course plancher **0,075 Go** et moyenne **0,282 Go** (43 relevés) ; **après** libération du pool moyenne 0,505 Go, palier stable **0,454 Go** — marche franche au relevé 44 (`0,291 → 0,638`) | **CLÔTURÉE — 3/3, ZÉRO EXPIRATION (0 · 0 · 0). ⚠ ET LE SEUIL `import < 200 s` EST RETIRÉ, PAS RECONDUIT.** ① **Ce que la ligne surveillait est répondu** : la course rouge du 19.08 (deux morts à 32 929 / 28 359 ms, `import` 2 465,92 s) **ne s'est pas reproduite** en trois courses complètes consécutives — et la 3ᵉ est la plus forte des trois, parce qu'elle a tourné dans l'état machine **le plus étroit** (plancher 0,075 Go, soit **3,4× plus bas** que la course 2 et à **2,3×** seulement de la famine du `n°285`, contre 7,7× à la course 2) **sans produire une seule expiration**. ② **Ce que le seuil vaut, mesuré** : à volume **rigoureusement identique** aux trois courses, l'`import` monte **131,85 → 159,74 → 191,36 s**, soit **+45,1 %** sans qu'un octet de travail change ; `transform` monte de **+82,8 %** et `tests` de **+35,8 %** dans le même mouvement — **c'est la machine qui dérive, pas l'`import`**. Au même rythme, une 4ᵉ course tomberait vers **229 s**, donc « rouge », **sans une seule expiration** : un critère qui vire au rouge quand rien de ce qu'il surveille n'a bougé ne surveille pas ce qu'il prétend. ③ **RÈGLE DE LECTURE QUI LE REMPLACE, à citer à chaque course complète** : le **compte de `timed out`** est le SEUL verdict (`> 0` → rouvrir la borne, en lisant **d'abord** la durée de chaque rouge, leçon `n°271`) ; le **plancher de mémoire libre** est le contexte (`< 0,05 Go` → course en famine, **non interprétable**, à rejouer, pas à conclure) ; l'**`import` cumulé reste relevé mais ne porte plus de verdict**. ④ **NON ÉTABLI, ÉCRIT TEL QUEL** : pourquoi la machine a moins de mémoire libre d'un tick à l'autre (palier d'après-course **0,718 → 0,454 Go** en ~35 min, dépôt inchangé) — le recensement des processus qui l'aurait tranché a été **refusé par la couche de permissions** de la session (`tasklist` et `powershell.exe -File`). **Aucun défaut nommé là-dessus** : une cause supposée sans chronomètre est ce que le `n°271` a puni |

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

---

## Suite complète — relevé du 20.08 (tick `n°293`), au titre de la ligne `P3` l.106

| mesure | valeur |
|---|---|
| `Test Files` / `Tests` | **549 / 549** · **8427 / 8427** verts |
| `Duration` | **120,20 s** |
| `transform` | 30,49 s |
| `import` cumulé | **300,50 s** |
| `timed out` | **0** |

**LECTURE HONNÊTE.** La ligne `P3` l.106 (`n°285`) s'est fermée sur trois
courses consécutives dont l'`import` cumulé restait sous 200 s (131,85 · 159,74 ·
191,36). **Celle-ci monte à 300,50 s** — la borne `test.maxWorkers: 4` tient
toujours (aucune expiration, et c'était ça la contre-mesure), mais le budget
d'`import` que la clôture citait n'est **plus** respecté. Ce n'est pas une
régression prouvée : la suite a grossi (549 fichiers ce tick, +1 banc), et
l'`import` cumulé additionne les workers, donc il croît mécaniquement avec le
nombre de fichiers. **Ce qui est mesuré et vaut promesse : `timed out = 0`.**
Ce qui reste à surveiller, et qui est écrit ici pour ne pas se raconter
d'histoire : si une expiration revient, on lit la **durée de chaque rouge**
avant tout autre geste (leçon du `n°271`).

---

## Suite complète — relevé du 20.08 (tick `RETEST` `P2` l.153)

| mesure | valeur |
|---|---|
| `Test Files` / `Tests` | **554 / 554** · **8 513 / 8 513** verts |
| `Duration` | **122,58 s** |
| `transform` | 58,49 s |
| `import` cumulé | **249,53 s** |
| `timed out` | **0** |

**LECTURE.** Volume en hausse (554 fichiers contre 549 au relevé précédent),
`Duration` quasi stable (**+2,38 s**), `import` cumulé **en baisse**
(300,50 → 249,53 s) alors que la suite a grossi : la variation d'un tick à
l'autre suit la machine, pas le dépôt — exactement ce que la clôture de la
ligne `P3` l.106 avait établi en retirant le seuil des 200 s. **Le seul
verdict, tenu : `timed out = 0`.** `transform` monte à 58,49 s (contre 30,49),
sans expiration ni rouge : relevé, sans verdict.

---

## 22.08 — 4ᵉ COURSE COMPLÈTE SOUS LA BORNE `test.maxWorkers: 4` (RETEST `P1` l.197)

La ligne `P3` du `n°285` (« la course rouge du 19.08 ne peut probablement plus se
produire ») demandait de relever `Duration` et `import` cumulé **à chaque course
complète des prochains ticks**, même après sa clôture. Relevé de ce tick :

 · `Test Files` **581 passed (581)** · `Tests` **8 960 passed (8 960)**
 · `Duration` **81,59 s** (`transform` 19,60 s · `import` **156,45 s** ·
   `tests` 37,77 s · `environment` 83 ms)
 · `timed out` : **0**

**LECTURE** : quatrième course consécutive **sans une seule expiration**, et
`import` cumulé **156,45 s** — sous la borne de 200 s posée au `n°285`. La
condition rouge d'origine (2 465,92 s d'`import` cumulé, deux morts à 32 929 ms
et 28 359 ms) ne se rapproche pas. Rien à rouvrir.

**CONTEXTE DE MESURE** : même machine, même `vite.config.js`, `npx vitest run`
sans filtre, sortie redirigée vers un fichier et lue après coup. L'écart avec la
course du tick précédent (580 fichiers / 8 949 cas) est **exactement** le banc
neuf de ce tick : `+1` fichier, `+11` cas.
