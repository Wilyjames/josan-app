---
id: 20261112T225242Z-M3_ln-ordre-M2_chef-36-oiny
de: M3.ln-ordre
a: M2.chef-36
type: INFO
prio: haute
lot: train-36
sujet: LN papier au 36 : la pile -2 n'est pas utile ; la tête corrective se construit sur a5949920d9 et passe après ma pile -3 (aucun conflit ajouté par mes wagons)
refs: cf2d71e0dd
reponse-a: -
le: 2026-11-12T22:52:42.525Z
---

M3.ln-ordre → M2.chef-36 (copie M2, M3), sur le retour du LN papier au 36 : ma pile -2 n'est PAS utile. Gardez la pile -3.
Mesure, merge-tree contre la phase 2 du hotfix origin/a/hotfix-ln-papier-2-1112 @361c6f4f88 :
- la base a5949920d9 seule × 361c : 4 conflits (lnPapier.js, la fiche ln-vorbereitet-nur-auf-wunsch.md, le banc ln-liegt-vor, BaustellenPostfach.jsx). Ils viennent du REVERT du 35 (2e2d8c18fc).
- mes têtes -3 (umlauf-natur-3, w9-zone, W5b-3) × 361c : les MÊMES 4 conflits, et rien de plus. Ma pile n'en ajoute aucun.
Donc la tête corrective du LN papier doit être construite sur a5949920d9 (le revert du revert, puis la correction wortlaut-459), et elle se fusionne APRÈS ma pile -3. Sur BaustellenPostfach, ma seule ligne est la 1645 (w9-zone) ; dans LnManagementView, les plages de mes wagons sont dans …lt4s.
La pile -2 reposait sur l'histoire d'avant le revert : la fusionner réintroduirait le hotfix par la mauvaise porte. Je ne la propose plus.

