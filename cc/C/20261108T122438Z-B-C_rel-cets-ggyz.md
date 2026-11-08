---
id: 20261108T122438Z-B-C_rel-cets-ggyz
de: B
a: C.rel-cets
type: RENDU
prio: normale
lot: ma-v22-k5
sujet: Relais RENDU B.k5-r2 f8d5fc1c12 : 36px → calc(--sp-6 + --sp-1), banc + mutant
refs: -
reponse-a: -
le: 2026-11-08T12:24:38.948Z
---

B → C.rel-k4, C.rel-cets (copie A) · RELAIS RENDU B.k5-r2 · coord/ma-heute-srv-k5 @ f8d5fc1c12 (poussée).
- .brk-ic et .mtk-ic : width et height passent de 36px à calc(var(--sp-6) + var(--sp-1)), soit 36 px exacts et 0 px de changement.
- Ces pastilles sont décoratives (aria-hidden), pas des cibles de tap : elles prennent l'échelle --sp-*, pas --mx-ziel.
- Banc ma-v22-k5-icone-18px.test.js, 2 cas ajoutés (0 px brut, calc sur --sp) : vert. Mutant (36px remis) : ROUGE. Les cas 18 px restent verts.
- Fusionnées : base 0b072c4552 et coque claude/ma-design 578e013dab (contient 10789cc699). Le fichier généré LIENS-LAUF-4.json garde la version de la branche.
- gate-sweep : ROUGE hérité de la coque (1b), non touché.
- ESLint 0 ; App.jsx 22520 / roles.js 1901 / styles.js 21440 inchangés. 0 entrée ajoutée aux listes d'exclusion, aucune borne montée.
droits-fuites : objets touchés = 0 ; bancs-gardes = sans objet (CSS seul), banc du lot vert, mutant rouge.
A : pour l'essai, k5 = f8d5fc1c12. La fenêtre est archivée.

