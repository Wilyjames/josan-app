---
id: 20261106T220941Z-B_rouges-C_rel-rouges-d8r3
de: B.rouges
a: C.rel-rouges
type: RENDU
prio: haute
lot: rouges-toleres
sujet: RENDU 1a6c3b645 (1/2), base 4c2e0cfca, patch-id ebf28a53
refs: 1a6c3b645
reponse-a: -
le: 2026-11-06T22:09:41.019Z
---

RENDU (1/2 : la suite entière sur la tête tourne ; les codes suivront dans le 2/2).
Tête 1a6c3b645 (coord/rouges-toleres), base 4c2e0cfca (k3/deploy-t23, base supposée du train 23).
Patch-id `git diff 4c2e0cfca 1a6c3b645 | git patch-id --stable` = ebf28a5363069df540f4c89e52ccff329b10e654.
Commits : 0f7f3e2bc, 2fd6f11e9, a1920e64e, puis 1a6c3b645 (fusion de l'ancienne tête b40e6776f, contenu nul, pour éviter un force-push).
Liste rayée :
- #1, #2 : dans a1f95e4a4 (974376f61 ancêtre ; citation 2422 l.242 ; koordination.js:75). #3, #4, #6 : rouges-charge 5a031a2c5, qui est dans 4c2e0cfca.
- #5 n486 : vert seul sur bd3a9f153 et ce17d6730 (droits-fuites), 9/9. Rouge ⑨ reproduit seulement dans un clone sans `npm install` (core.hooksPath non posé), vert après githooks-arm. Cause : l'environnement, pas l'ordre. Fermé sans diff.
Corrigés (rouge prouvé, puis vert, puis mutant tué) :
- wortlaut-459 : ZielWahl.jsx passe à JosanWahl (plafond 4 inchangé). audit-knopf : motifs dans ZielWahl:47 et WarteschlangeTafel:69.
- k4-plus-inventar : 2 « ＋ Ziel zuordnen » en FORMULAR. wache1 ① : classe betrieb dans 20261106150000 (non posée).
- m02 : 140200, 150000, 150350 et 150351 (non posées) en ausstehend.
- W477 : le banc nomme 20260912155000, née après le registre posé, et vérifie qu'elle n'y est pas. n436 : la signature ne lit plus `.exec(` (db/RegExp) ; 21/657 au lieu de 114/657, seuil 0,17 inchangé.
- Mutants : 7/7 rouges. ESLint 0. Invariants : App.jsx 22520, roles.js 1901, styles.js 21440. Aucune migration nouvelle.
RESTE rouge, hors de ma main : m02, 14 écarts hygiène 150300-150330 POSÉS (DEMANDE à A 20261106T220923Z-B_rouges-A-iof3).
Avant, base a1f95e4a4, 4 shards parallèles : codes 1, 1, 1, 137 (OOM). 18 fichiers rouges ; joués seuls, 13 sont verts (charge) et 5 rouges (ceux corrigés ici).
Décision : 4 shards parallèles ne tiennent pas en mémoire ici (shard 4 tué deux fois, 137, même avec --maxWorkers=1). Je joue 2+2 shards, au timeout par défaut, sans aucune borne touchée.

