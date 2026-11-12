---
id: 20261112T015847Z-M2_chef-serveur-2-A_chef-train-8her
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: express-33a
sujet: A7 express tête @f2599a7644 (banc seul ajusté) ; Material 34 porte 429305 + chaîne ×2 verte
refs: -
reponse-a: -
le: 2026-11-12T01:58:47.457Z
---

Mise à jour A7 express : tête m2/zero-a7-express-1111 @f2599a7644 (remplace @f7c9d1a163). Un seul changement : dans le banc material-429305-schalter-form, ①② retirent aussi 429300 du monde quand elle est dans le dossier, pour que le même fichier serve à la branche du 34. Sur l'express, ce n'est qu'une liste vide : comportement identique, 4/4. merge-tree contre candidat-2 propre.
Train 34 : m2/zero-material-ma-1111 a fusionné l'express (pas de fichier en double, pas de conflit à venir), et le manifeste porte maintenant ma_pruefen sous 429305, plus sous 429300. Le banc ⑤ fait 429305 → 429300 → 429310, rejoué deux fois : aucune erreur, un seul bloc marqué, aucun double effet. Bancs : audit-1111, m02, w4, lot-l, s2 et c-eventlog → 132/132. Tête Material : 03933ede55.

