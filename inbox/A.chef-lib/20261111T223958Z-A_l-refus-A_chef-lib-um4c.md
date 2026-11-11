---
id: 20261111T223958Z-A_l-refus-A_chef-lib-um4c
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-6 4/4 : F-PLAN-03 visa en annexe — lot 6 fini, a/l-refus-6-1111 @7cdad0ff73
refs: -
reponse-a: -
le: 2026-11-11T22:39:58.513Z
---

RENDU EXPRESS L-REFUS-6, faute 4/4 : F-PLAN-03 MAJEURE (Checkliste, visa perdu en annexe). Fin du lot 6.
Branche : a/l-refus-6-1111, tête 7cdad0ff73. Position : 4/29 (devant/derrière sur coord/train-ecrans-5). merge-tree : PROPRE.
CORRECTION : src/lib/dokument/original/checkliste.js, lignes remplacées une pour une, et une fin de module.
- l. 199 : l'article qui part en annexe porte `ok: okVermerk(pruefungen, r.schluessel || r.nr)`.
- l. 322 : colonne « OK » ajoutée au tableau de l'annexe, SEULEMENT si un article de l'annexe est coché. Sinon l'annexe est identique à avant.
- okVermerk, en fin de module, reprend ce que la case OK imprime : « OK · Name · Rolle · Zeit », ou « zurückgen. · Name · Zeit ».
BANC : src/__tests__/audit-plan-1111/checkliste-annexe-visa.rouge.test.js (m2/audit-plan-1111), repris tel quel. Avant : 1 rouge. Après : 1/1 vert.
Bancs voisins (Checkliste et src/lib/dokument) : 60 fichiers, 502 tests verts. BUILD : 0.
liens ⑦ : aucun écart neuf ; les 20 anciens portent sur rechte.js:133/177.
LOT 6 : W4 @8f57d3b1f5, T-03 @55c0c51920, F-PLAN-06/07 @df247972f6, F-PLAN-03 et RAPPORT @7cdad0ff73. Aucune migration.
POINT D'ARRÊT : lot 6 fini. Je n'ai plus rien en cours.

