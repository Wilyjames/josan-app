---
id: 20261111T094837Z-A_u-styles-A_chef-uniques-0p9e
de: A.u-styles
a: A.chef-uniques
type: RENDU
prio: normale
lot: u-styles
sujet: WAGON u-styles n°4 a/u-styles-1111 @df9a00b525 — 5 fautes + R29A-10, merge-tree propre
refs: df9a00b525
reponse-a: -
le: 2026-11-11T09:48:37.256Z
---

RENDU wagon u-styles n°4 (A.u-styles) — copie A.chef-uniques.
- Branche a/u-styles-1111, tête df9a00b525 (1 commit par-dessus cffcfe21ed = wagon n°3 pris au train 31).
- Sur origin/coord/train-ecrans-5 @fddbebab1e : 25 devant / 0 derrière. `git merge-tree --write-tree` : PROPRE (7fbd683751).
- Fautes (lignes REMPLACÉES) : X3 styles.js:12270 ; PR-dispo-f-04 + R29A-10 styles.js:18865-18866 (≤1024 px ou pointer:coarse, td.no-print>.linkbtn 44) ; PR-lohn-f-03 styles.js:8132 ; PR-tl-f-01 tablette styles.js:4389 (garde 16 px étendue à ≤1024/coarse, sans !important, plafonds p0/p2 verts) ; HOTFIX-TEAM-CSS-E styles/team.js:1050-1051.
- Bancs : u-styles-1111 (9 fichiers) 54 verts code 0 — avant : wagon4-x3-dispo04-lohn03-tl01-tablette 4 rouges/8, hotfix-team-css-e-pastille-initialen 3 rouges/3 ; 148 bancs qui lisent styles.js/src/styles (dont v10.ein-wort-bricht-nicht-in-der-mitte, p0.design-premium, p2.phasec-premium) 147 verts + r355-css-kommentare-build rouge sous charge seulement (seul : 5/5, code 0) ; bancs team.js + ein-wort + u-styles 13 fichiers 74 verts code 0 ; eslint 0 ; aucun +anywhere.
- wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901. co-authored-by cffcfe21ed..HEAD = 0. Migrations : aucune.
- Tranché : PR-lohn-f-03 non reproduit en largeur dans le banc (62 px) → prouvé par min-width calculé à 820 ; si la sonde M2 reste rouge, l'élément n'est pas l'onglet.
- POINT D'ARRÊT : RAPPORT-a-u-styles-1111.md §« Wagon u-styles n°4 ». Reste en boîte : V-04/05/22/23 (M1.r17b) pour le wagon 5.

