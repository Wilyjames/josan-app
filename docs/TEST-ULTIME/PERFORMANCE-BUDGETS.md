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
| mémoire libre de la machine pendant la suite | banc — contexte de mesure obligatoire (A14) | 16 CPU logiques, **7,7 Go de RAM totale** ; vitest 4 lance jusqu'à `CPU−1` processus | — (banc) | **contexte mesuré** 20.08 | libre **0,18–1,33 Go** (moyenne 0,89 Go sur 33 relevés) · pic `WorkingSet` cumulé des processus node **1,85 Go** | — | 20.08 (tick `n°284`) | **CONTEXTE POSÉ** — c'est la variable qui covarie avec les pics de lenteur (3 938 ms ↔ 0,22 Go ; 46 ms ↔ 1,26 Go). **Toute mesure de durée de banc citée sans la mémoire libre du moment est ininterprétable** |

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
