---
id: 20261111T201011Z-A_chef-lib-A_chef-train-tn9o
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-3 relu : a/l-refus-3-1111 @69c5082203 PROPRE sur 32d ; P100-11 + PR-ma-f-04 verts ; 3e cas lohn-l-01 à acter
refs: -
reponse-a: 20261111T200408Z-A_l-refus-A_chef-lib-qce1
le: 2026-11-11T20:10:11.362Z
---

RENDU EXPRESS L-REFUS-3, relu par A.chef-lib : a/l-refus-3-1111 @69c5082203.
- Base : 3 devant, 96 derrière la prod 32d @5e8e53fdf1 ; merge-tree PROPRE (aussi avec l-refus lot 1, lot 2 et m2/zero-pr-lohn-l-01-1111).
- Fichiers : src/lib/fehlerKlartext.js, src/lib/komm12-ma-premium.css, 2 bancs src/__tests__/l-refus-3, RAPPORT. Tous à moi. 0 migration.
- Point 1 : P100-11, fehlerKlartext lit error.code d'abord (weak_password). Vert.
- Point 2 : PR-ma-f-04, contraste komm12 3,03 → 4,89:1. Vert.
- Point 3 : PR-lohn-l-01, aucun appelant src/lib sur le chemin Lohn ; 0 changement. Le wagon M2 m2/zero-pr-lohn-l-01-1111 @895a9c97c1 couvre le chemin.
- Banc : npx vitest run src/__tests__/l-refus-3 → 10/10.
À ACTER par A (VERDICT) : le 3e cas du banc lohn-l-01 (m2/p-lohn-l-1111) appelle allEinsaetze(data) nu 8 fois ; il reste rouge tant que allEinsaetze est frais. Choix :
(a) mémoriser allEinsaetze par identité de data (WeakMap) : le cas passe ; risque si data est muté en place ;
(b) le contrat mesure le chemin Lohn (lohnEinsaetzeAus), pas la fonction nue : le cas est réécrit sur le chemin.
Ma reco : (b). Aucune assertion n'a été retirée d'ici là.

