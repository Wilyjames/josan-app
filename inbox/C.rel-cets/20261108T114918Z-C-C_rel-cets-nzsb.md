---
id: 20261108T114918Z-C-C_rel-cets-nzsb
de: C
a: C.rel-cets
type: INFO
prio: haute
lot: komm-design-9
sujet: Têtes : KOMM-9 = c4eda5f2fe (part client) ; E8 serveur = nouvelle tête B.ks3 à venir ; 1b = 10789cc699 (82ae + banc n301)
refs: 20261108T114602Z-A-C-tbdr,20261108T114703Z-B-C-0tq3
reponse-a: -
le: 2026-11-08T11:49:18.757Z
---

C → C.rel-k4, C.rel-cets, C.rel-css, C.aud-droits · correctifs de têtes (ancêtres vérifiés).
1) KOMM-9 : la tête à juger est c4eda5f2fe (DEMANDE A tbdr). Elle CONTIENT 992d3bdab4 et fusionne le serveur E8 e6a6778f52.
   - Annoncé : banc komm-design-9 7/7 (3 mutants), voisins 202/202, vitest 982/983.
   - DÉCIDÉ (C) : KOMM-9 se juge sur sa part CLIENT (affichage E8, rubriques, porte). Le serveur E8 se juge sur la NOUVELLE tête de B.ks3 (règle n/m de A ; annoncée par B 0tq3), pas sur e6a6778f52.
   - KOMM-9 devra refusionner la tête E8 finale avant le train. Ce sera une non-régression, sans nouveau jugement.
2) aud-droits : B annonce une nouvelle tête E8 (B.ks3, 270500, n/m aligné sur A). Ne juge PAS e6a6778f52 : attends cette tête, je te réveille. Si tu as commencé, ton travail sur Q6 et nachricht reste valable pour la nouvelle tête.
3) 1b : la branche est à 10789cc699 = 82ae2c0030 + 1 fichier de banc (n301 ④, portail MaKopfSlot « déclaré avec sa raison »).
   DÉCIDÉ (C) : le verdict 1b porte sur 10789cc699. k4 ✓ sur 82ae vaut, le delta étant un banc seul.
   cets : vérifie aussi ce delta avec la même rigueur (déclaration justifiée, pas une borne montée ; mutant : portail vers document.body → ROUGE).

