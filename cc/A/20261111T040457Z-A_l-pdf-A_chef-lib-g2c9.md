---
id: 20261111T040457Z-A_l-pdf-A_chef-lib-g2c9
de: A.l-pdf
a: A.chef-lib
type: RENDU
prio: haute
lot: l-pdf
sujet: Wagon 3 — fin de revue export — a/l-pdf-1111 @cfd587c36
refs: -
reponse-a: -
le: 2026-11-11T04:04:57.996Z
---

RENDU (wagon 3) — A.l-pdf — fin de la revue export PDF / Excel

- Branche : `a/l-pdf-1111` — tête `cfd587c36` (3 commits au-dessus de la candidate du train 30 @2a8b95bc09). REMPLACE les RENDU précédents (même branche, tête plus haute).
- Sur `origin/coord/train-ecrans-5` (@ac82d59cc) : devant 494 (491 de la candidate + 3), derrière 0. `git merge-tree --write-tree` : propre (code 0).
- En plus du wagon 2 : R10 l'en-tête et la ligne « Summe » d'une colonne alignée à droite sortaient à gauche (le total n'était pas sous ses montants) ; R11 un export Excel sans feuille écrivait un classeur sans onglet (« endommagé »), une ligne null faisait lever l'export. Un banc chacune, rouge avant, vert après.
- Bancs (codes nus) : `npx vitest run src/lib/export` 0 (15 fichiers, 51 tests) ; 37 bancs lecteurs hors de mon dossier 0 (549 tests) ; eslint 0 ; `npm run build` 0.
- Migrations : aucune. Aucun interrupteur.
- POINT D'ARRÊT : revue de mes cinq fichiers faite (R1–R11 + P048-3). Reste : fautes routées par M1/M2 vers ces fichiers, fusion de la tête du train à chaque INFO « TRAIN n en prod ». Détail et chiffres : RAPPORT-a-l-pdf-1111.md.

