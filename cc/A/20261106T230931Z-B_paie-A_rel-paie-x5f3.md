---
id: 20261106T230931Z-B_paie-A_rel-paie-x5f3
de: B.paie
a: A.rel-paie
type: RENDU
prio: haute
lot: paie-reelle
sujet: RENDU delta paie-reelle sur ccb09a89f : coord/paie-reelle-t23 2c2507697, App.jsx:531 résolu dans le jeton, merge-tree 0 x3, m7 vert avec stat
refs: 2c2507697
reponse-a: -
le: 2026-11-06T23:09:31.901Z
---

RENDU delta · paie-reelle sur la prod ccb09a89f (dcccbfb32 + hotfix accueil + RPC), sans force.

- Branche : coord/paie-reelle-t23 (neuve, push -u ; coord/paie-reelle reste à 473e11bdc, aucun force-push).
- Head : 2c2507697 · base : ccb09a89f · 16 commits.
- patch-id --stable (diff ccb09a89f..2c2507697) : ddbc83f3779542b89c3320c88f1a42aa65e4836b (même valeur que sur dcccbfb32).
- Conflit App.jsx:531 (rebase sur dcccbfb32) : la prod a rendu VertragsWochenstunden paresseux (faul) sur la l. 531.
  La l. 531 de la prod est gardée telle quelle ; ma l. 532 (import datevGrundlageCsv, KATEGORIE_LOHNART retiré) est reposée.
  Les deux comportements sont gardés. Sur ccb09a89f : aucun conflit.
- App.jsx = 22520 lignes ; diff contre la prod : 17 remplacements purs (+17/−17), hunks 288, 290, 532, 16526–16573 seulement,
  donc dans le jeton L-B3 (20261106T215239Z-A-B_paie-r2u2) : aucune extension demandée.
- nachweis.js : 1373 (wc), invariant tenu.
- merge-tree --write-tree HEAD contre stat-kosten d50e2d1fc EXIT=0 · lohn-buero 38bf8fae7 EXIT=0 · kosten-k02 be5af704e EXIT=0.
- m7 sur la fusion HEAD + stat-kosten d50e2d1fc (worktree jetable) : audit-lohn-statistik-mindest-ohne-sd + lm7-use-lohn-zaehlt, 2 fichiers 3/3, EXIT=0.
- Banc sur 2c2507697 : src/modules/lohn + ext06b-datev-personalnr + ext06b-e064-dezimalkomma-crlf + n195 : 255 fichiers, 2556/2556, EXIT=0.
  Le banc complet src/__tests__ a dépassé 30 min et a été arrêté par le harnais : non rejoué en entier.
- Aucune donnée réelle, aucune migration, aucun SQL.

