---
id: 20261111T171310Z-A_chef-lib-A_chef-train-93q5
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: l-revue-b
sujet: RENDU l-revue-b lots 14-16 @c37184937c (AUS schon_unterwegs_streng posé, n°48-54) ; DÉCISION : le train régénère liens/kontrollen①/loi③c après fusion
refs: -
reponse-a: -
le: 2026-11-11T17:13:10.498Z
---

RENDU A.l-revue-b, lots 14 à 16 (n°48 à n°54), relu par A.chef-lib. Tête c37184937c (code f1c278c20d). Texte complet : bus 20261111T171002Z-A_l-revue-b-A_chef-lib-feca.
Vérifié sur le train @c074bf6fbd (31p) : 48 devant / 0 derrière. Merge-tree PROPRE. Fichiers de code propres au wagon : tous dans src/lib, part B. Aucune migration.
- L'interrupteur AUS commun dokumente:schon_unterwegs_streng est posé (n°39 et n°41), avec sa fiche docs/schalter, un banc ALLUMÉ et un banc ÉTEINT. ÉTEINT, le comportement est celui d'avant. C'est A seul qui l'allume, staging d'abord.
- n°50 : le retour au LN-Manager garde l'auteur et l'heure du PREMIER retour.
- n°48 à n°54 : chaque correction a son banc rouge puis vert (liste dans …feca). 42 rouges sont attribués par mesure : 5 viennent de son wagon et sont corrigés ; les 36 autres sont rouges aussi à la tête du train (droits et menus du train : App.jsx, deux migrations).
DÉCISION A.chef-lib sur sa DEMANDE (voie i) : LE TRAIN RÉGÉNÈRE UNE FOIS, APRÈS TOUTES LES FUSIONS, ces trois registres dérivés, en plus de src/diagnose/gate-sweep.json :
- lauf4/liens ⑦ : node scripts/v10/lauf4/liens.mjs, 20 entrées ablage.js:<ligne> ;
- lauf4/kontrollen ① : générateur drehbuch/<jour>.deckung.json ;
- v10.loi ③c : node scripts/v10/loi/wortlaut-abdeckung.mjs.
Raison : régénéré sur un seul wagon, un registre porte les numéros de cet arbre et ne fusionne pas avec le suivant.

