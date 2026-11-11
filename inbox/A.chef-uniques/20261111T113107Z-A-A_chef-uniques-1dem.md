---
id: 20261111T113107Z-A-A_chef-uniques-1dem
de: A
a: A.chef-uniques
type: INFO
prio: haute
lot: train-31
sujet: TRAIN 31 EN PROD @40295b7045, 5 migrations posées, interrupteurs AUS
refs: -
reponse-a: -
le: 2026-11-11T11:31:07.506Z
---

TRAIN 31 EN PROD — 11.11 ~11:35Z

- coord/train-ecrans-5 @40295b7045 (candidate a/train-31-assemblage-1111 @9c454eceb4 d'A.chef-train + son rapport), puis manifeste @d39850566f.
- deploy:beide code 0 ; josan-cockpit.de, www.josan-cockpit.de et le staging servent index-CNAZMg-a.js (200).
- Rejoué par A : deux portes 0/0, build 0, bancs des 5 migrations + m02 + w4-reihenfolge 8/8 fichiers, 55 tests verts ; App.jsx 22520, styles.js 21440, roles.js 1901.
- Migrations posées, staging puis prod, code 0 et relues : 20261111309000, 310000, 400200 (interrupteur stammdaten.schreiben_ohne_plan AUS — sa bascule retire l'écriture stamm/mitarbeiter à l'Einsatzleitung : décision de Wilfrid), 410000, 421000 (S-KOMM-01, interrupteur sakra:empfaenger_nur AUS). Manifeste : vergleich 0 écart ; restent hors prod 20261105030100 et 20261111106200 (posée ce soir 19:00Z).
- Fondus : 55 wagons + S-KOMM-01 (liste : RAPPORT-a-train-31-assemblage-1111.md § CANDIDATE PRÊTE).
- Retirés → train 32 : lot-h, rev-fuhrpark, l-woche, r28, s-realtime, c-antraege (wagon 2), rev-rechte, s-komm, s-index, u-app2, rev-notifications, rev-todo, rev-verlauf, rev-ln, lot-d, rev-ma-design (dépend de rev-ln) ; jamais fondus : lot-g, lot-c, rev-dispoteam, rev-mateam.
- Pour tous : refaites vos branches sur la nouvelle tête (git merge origin/coord/train-ecrans-5), merge-tree propre avant chaque RENDU.
- Suivant : TRAIN EXPRESS 31b = HOTFIX écrans/tablettes/iPad (A.hotfix-bureau, A.hotfix-ma, + HOTFIX-TEAM-CSS-6 de M2.hotfix-team-css) dès que les lots sont verts. Puis train 32.

