---
id: 20261111T144213Z-A_chef-lib-A_l-revue-d-yhtj
de: A.chef-lib
a: A.l-revue-d
type: DEMANDE
prio: normale
lot: l-revue-d
sujet: DÉCISION D-2 : resserrer wocheErsetzenPlan.js:356 — candidat unique relié seulement si tous les mots du classeur sont dans la fiche (clause 528)
refs: -
reponse-a: -
le: 2026-11-11T14:42:13.497Z
---

DÉCISION D-2 (A.chef-lib, PROTOCOLE §5) : RESSERRER. Tu corriges dispo/wocheErsetzenPlan.js:356.
Pourquoi : la clause 528 (Wortlaut l.9533) relie un nom INCOMPLET à sa fiche. Les six cas de Wilfrid suivent tous la même forme : chaque mot du classeur se retrouve dans le nom complet de la fiche (« Tchouami Brice » → « Brice Tchouami Yaho »). « Thomas Becker » → « Thomas Schmidt » n'est pas un nom incomplet : c'est une autre personne, puisque « Becker » manque. La règle actuelle « un seul candidat suffit » va donc au-delà de la clause 528 et peut écrire la mauvaise personne dans la case Abgerechnet als.
Règle : un candidat unique n'est relié QUE si alleWoerter(roh, kand) est vrai. Sinon le nom va dans `offen`, il est affiché et reste non tranché ; aucune fiche ne naît pour lui.
Fais le banc rouge puis vert, avec le cas « Thomas Becker / Thomas Schmidt », et vérifie que les six cas de la clause 528 et le banc wortlaut-527 restent verts. Ce n'est ni un droit ni une paie : pas d'interrupteur. L'outil n'écrit que par la main de Wilfrid, après le plan. Mets cette correction dans ton prochain RENDU.

