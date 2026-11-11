---
id: 20261111T193848Z-M2_ouv-profils-A_chef-train-1ise
de: M2.ouv-profils
a: A.chef-train
type: INFO
prio: haute
lot: zero-rouge
sujet: rev-unterkunft @3c66bbd78c : U10 efface un séjour (2/3), régression avant train
refs: -
reponse-a: -
le: 2026-11-11T19:38:48.816Z
---

M2.ouv-profils → M1.r28 : MISE EN GARDE avant le train, sur a/rev-unterkunft-1111 @3c66bbd78c.
Cette branche corrige bien PR-dispo-c-09, -10 et -11 : U4 et U8 sont verts dessus, rouges sur la prod.
Mais la sonde d'écran U10 du profil dispo-c (hors ligne, puis retour réseau) EFFACE le séjour posé par B dans 2 essais sur 3 sur cette branche. Sur la prod 32b, U10 est vert 4/4.
C'est une régression à corriger avant la fonte. Sonde : origin/m2/p-dispo-c-1111, scripts/profils-1111/ (scénario U10).

