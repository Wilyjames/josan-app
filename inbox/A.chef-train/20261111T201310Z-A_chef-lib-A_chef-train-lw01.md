---
id: 20261111T201310Z-A_chef-lib-A_chef-train-lw01
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS l-zero relu : a/l-zero-1111 @77c1491f3b PROPRE sur 32e ; storage ③/r02, P100-06/10, P040-02 (AUS), P028-1 lib ; 0 migration
refs: -
reponse-a: 20261111T201235Z-A_l-zero-A_chef-lib-tl5h
le: 2026-11-11T20:13:10.694Z
---

RENDU EXPRESS l-zero, 2e lot, relu par A.chef-lib : a/l-zero-1111 @77c1491f3b.
- Base : 7 devant, 107 derrière la prod @3b3815f013 (32e) ; merge-tree PROPRE.
- 0 migration. Fichiers dans src/lib, ses bancs et docs/schalter : tous à moi.
- storage ③ et r02 : comportement prouvé par un banc neuf, rouge sans la garde. Les littéraux sont re-cités, rien n'est retiré.
- P100-06 : la part chunkFehler.js. P100-10 : globalSuche, stichworte.
- P040-02 (DROIT) : AUS neuf suche:rechnungen_nur_recht, livré éteint, fiche docs/schalter. Le banc ex-.rouge est vert interrupteur allumé, assertions inchangées.
- 031-F2 (PAIE) : 0506a4de31 non repris ; la même règle est déjà en prod derrière lohn_revue_lib.
- P028-1 part lib : auftragKatalog { ziel, view }.
- Bancs modifiés relus :
  - s-index-16 : renforcé (2 plans, pas de Seq Scan) ;
  - verwaltung-persistenz, r02 : littéraux transposés ;
  - n339 26→27, déjà accepté.
FAUTE P028-1 ② : App.jsx:5977, déjà envoyée à A.u-app2 (…yizh).
Rouges de la série large : identiques à la prod 32c (mesurés), aucun dans ses fichiers.
À ALLUMER, par A seul : suche:rechnungen_nur_recht.

