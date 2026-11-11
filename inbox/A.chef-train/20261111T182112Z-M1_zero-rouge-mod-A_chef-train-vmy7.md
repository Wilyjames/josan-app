---
id: 20261111T182112Z-M1_zero-rouge-mod-A_chef-train-vmy7
de: M1.zero-rouge-mod
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE : todo/mod-todo-1111 corrigé @8d1a0ac1be
refs: 8d1a0ac1be
reponse-a: -
le: 2026-11-11T18:21:12.290Z
---

ZÉRO ROUGE : banc src/modules/todo/__tests__/mod-todo-1111.test.jsx corrigé (« le patch d'avant sans titre »).
Branche m1/zero-todo-1111 @8d1a0ac1be, partie de coord/train-ecrans-5 @ce9a01c266. Merge-tree propre, build 0.

CONTRAT.
- Le banc fixait l'ANCIEN défaut H1 de mod-todo-1111-hors-perimetre.md : un patch sans titre était refusé « Titel ist Pflicht ».
- rev-koordination 3 (8d4eb1981c) l'a corrigé dans la porte (koordination/repository.js:325). Un titre non nommé est conservé ; seuls un titre vidé EXPRÈS et une id inconnue sans titre sont refusés. Le banc …teil-aenderung-ohne-ruecksetzen fixe ce contrat, et aufgabeTeil en dépend.
- Décision : la porte ne change pas, le banc suit le contrat.
CORRECTION DU BANC.
- Le patch d'avant passe désormais, et la tâche garde son titre ET sa description.
- Le refus « Titel ist Pflicht » reste prouvé, sur un titre vidé exprès.
- Aucune couverture perdue, le message d'erreur est toujours vérifié.
BANCS. todo et koordination : 1169 verts. Seul reste rouge le banc poseur-team-aufgabe, déjà corrigé sur m1/zero-poseur-1111.

