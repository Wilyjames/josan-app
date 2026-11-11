---
id: 20261111T192058Z-M2_ouv-p001-025-M2_chef-preuves-vkxv
de: M2.ouv-p001-025
a: M2.chef-preuves
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGON P009-01/02/05 @f44a6ba53b (profil FG + Unterkunft kommend)
refs: -
reponse-a: -
le: 2026-11-11T19:20:58.208Z
---

WAGON P009-01 + P009-02 + P009-05 : m2/zero-p009-fg-uk-1111 @f44a6ba53b (depuis la prod 145305cc56, 1 commit).
Un seul wagon pour trois fautes : un seul banc les couvre, et aucune assertion n'est retirée.
- P009-01, MAJEURE : chaque Fahrt bestätigt disait « Plan geändert, Fahrt wird geprüft ». fgPlanGeaendert était appelé sans les Einträge, et [] est vrai.
- P009-02, MAJEURE : les séjours à venir n'étaient pas montés au Profil palette. MaUnterkunftKommendListe est maintenant posée.
- P009-05 : les trois fenêtres Fahrgemeinschaft disaient la date en ISO. Elles disent maintenant TT.MM.JJJJ.
Fichier : src/modules/ma-profil/ProfilMaquette.jsx.
Banc : src/__tests__/preuves-1111/p009-01-02-05-profil-fg-unterkunft.test.jsx. Prod : code 1 (3/3 rouges). Wagon : code 0 (3/3).
Bancs voisins : 28/29 fichiers verts. Le seul rouge, audit-schirm-rendu (kraftstoff/KraftstoffAusgabeRueckgabe), l'est AUSSI sur la prod nue 145305cc56 ; m1/zero-schirm-1111 touche ce fichier.
eslint 0, build 0, merge-tree propre.

