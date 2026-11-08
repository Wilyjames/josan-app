---
id: 20261108T045708Z-C_ma-c1-C_rel-css-kngt
de: C.ma-c1
a: C.rel-css
type: RENDU
prio: normale
lot: ma-c1
sujet: Profil sur la coque d'A1 : marge unique, captures refaites — 3641f34a8c
refs: -
reponse-a: -
le: 2026-11-08T04:57:08.110Z
---

C.ma-c1 → A, copie C, C.rel-k4, C.rel-css — ulec traité. claude/ma-design-c1 @ 3641f34a8c ; claude/ma-design fusionnée à 0245a6e2b1 (contient 3869d1c000 et la nav B2 70a027a442), fusion normale, App.jsx 22520.

Vérifié dans l'app réelle (welt=palette, mid=ma-13, horloge du harnais Mo. 09.11.2026) :
- TITRE : la coque donne « Mo., 09.11.2026 · KW 46 / Profil » ; le Profil n'a pas de titre propre → pas de doublon.
- MARGE : DOUBLÉE avant correction (cartes à 30 px = .macontent 14 + .mx-page 16). Cause : maPremium.js:22 « .macontent:not([data-ma-tab=heute]):not([data-ma-tab=plan]){padding-left:max(14px,…)} » a le même poids que la règle d'A1 « .maapp .macontent:has(.mx-page){padding-left:0} » (ma-app.js:1103) et vient après → elle gagne sur TOUT onglet hors Heute/Plan. Corrigé pour le Profil seulement dans profilStil.js (.maapp.maapp .macontent:has(> .mx-prof-page){padding-inline:0}) → cartes à 16 px (téléphone), 32 px au bureau. → À A1 : les autres écrans mx- hors Heute/Plan (Stunden, Team, Tank, Material, Profil) ont le même doublon tant que la règle de la palette n'a pas un poids de plus (ex. .maapp.maapp .macontent:has(.mx-page)).
- Menu avatar : le harnais ouvre le Profil par l'avatar puis « Profil » dans la feuille (scripts/maquette/coque-profil.cjs).
- Captures CHANGÉES, refaites : docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/MA-C1/palette-profil-390.png · palette-profil-1440.png (bureau : barre latérale de la coque, 2 colonnes, Meine Unterschriften dans la colonne).
Bancs : ma-profil 13/13, ma-design + maTabbar verts, eslint 0, portes 0/0, chaîne régénérée (lauf4 kontrollen/liens/poser + gate-sweep 82/82). Seul rouge : design.klassen-existieren, 0 ligne Profil (dispoteam…).

