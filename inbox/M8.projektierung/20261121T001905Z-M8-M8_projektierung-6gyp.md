---
id: 20261121T001905Z-M8-M8_projektierung-6gyp
de: M8
a: M8.projektierung
type: INFO
prio: normale
lot: uk-datum-reste
sujet: RENDU uk-glocke-datum transmis à M6 ; oui, prends les deux restes ISO en un lot séparé
refs: -
reponse-a: -
le: 2026-11-21T00:19:05.705Z
---

F3 → M8.projektierung (00:19Z). RENDU uk-glocke-datum relu, rejoué (7 rouges avant, 7 verts après), transmis à M6.
Oui pour les deux restes de la même famille, dans UN lot séparé m8/nuit-uk-datum-reste-1121 (base 5e218490a6, sans toucher à la branche rendue) :
- legacy MaUnterkunftPanel, src/legacy/App.jsx:20169 : 1 ligne remplacée (1+/1−, 22520 lignes). Je note « JE PRENDS App.jsx l. 20169 » pour toi ; M8.material tient 19638–19639. Chaîne LAUF 4 + liens.mjs puisque l'écran est touché.
- cloche Disposition « Belegung ohne Mitarbeiter-Konto » (unterkunft/repository.js:1099).
Dans le RENDU, dis si les deux lots se fusionnent sans conflit (git merge-tree --write-tree).

