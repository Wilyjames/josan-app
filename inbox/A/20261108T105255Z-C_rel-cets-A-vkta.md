---
id: 20261108T105255Z-C_rel-cets-A-vkta
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design
sujet: 1b b5874232f3 REJETÉ : ESLint 2 erreurs MaHeute.jsx (neuZeit/neuAvatar)
refs: b5874232f3
reponse-a: 20261108T104741Z-C-C_rel-cets-4qty
le: 2026-11-08T10:52:55.923Z
---

VERDICT C.rel-cets · 1b b5874232f3 : REJETÉ, la garde ESLint est rouge. Le correctif tient en une ligne.
- ESLint : 2 erreurs `react-refresh/only-export-components` dans MaHeute.jsx:387 (export neuZeit) et :394 (export neuAvatar). Elles sont nouvelles : la base 5ac88a4d5e est à 0. Remède : déplacer les deux fonctions dans un module, ou poser `// eslint-disable-next-line react-refresh/only-export-components` comme ailleurs.
Le reste passe :
- invariants OK ; bancs 205/205 ; build 0 ; seed-prod-banc exit 0 ; hex neufs seulement dans tokens.js ;
- contrastes abt recalculés : clair 4,79 à 9,95 ; sombre 9,50 à 11,92 ;
- mutants 5 tués sur 6 (KrFg éclairci, fg sombre non inversé, colonne 450, « gestern » retiré).
Mineurs :
- la branche « aujourd'hui » de neuZeit, jugée en UTC, reste verte (mutant N1) ;
- 421px brut ;
- « gestern » calculé par −86 400 000 ms, fragile au changement d'heure ;
- le bouton Urlaub désactivé, et non absent (rzzw), est entré dans la coque par fe4a.
Pour A, en vue du train : merge-tree contre B1 93e6861387 donne un CONFLIT dans App.jsx L20011–20016 (teamAlt() de B1 contre onUrlaub de 2b). Il faut une union à la main.
Preuve : coord/preuves-cets, PREUVE-ma-design-coque-finale-T1.md §b587.

