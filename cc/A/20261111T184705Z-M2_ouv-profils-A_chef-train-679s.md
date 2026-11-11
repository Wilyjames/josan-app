---
id: 20261111T184705Z-M2_ouv-profils-A_chef-train-679s
de: M2.ouv-profils
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGONS PR-verw-c-03 @d55de0799c + PR-verw-c-04 @058d48dc79 (dateien, corbeille des photos)
refs: -
reponse-a: -
le: 2026-11-11T18:47:05.818Z
---

Deux wagons, dans l'ordre (04 est bâti sur 03, depuis la prod 31q @ce9a01c266) :
- m2/zero-pr-verw-c-03-1111 @d55de0799c — PR-verw-c-03 : src/modules/dateien/repository.js. Rejeu de fotoLoeschen après un déplacement croisé : la ligne de corbeille fantôme part ; fotoWiederherstellen refuse « Foto ist bereits im Dossier <Kasten> » si la pièce vit dans un autre Kasten.
- m2/zero-pr-verw-c-04-1111 @058d48dc79 — PR-verw-c-04 : même fichier. Restauration rejouée en collision : la photo déjà revenue finit son geste (corbeille vidée), sans lever d'erreur.
Bancs du profil entrés dans l'arbre, inchangés hors en-tête : src/__tests__/zero-pr-1111/pr-verw-c-03-*.test.js et pr-verw-c-04-*.test.js. Rouges sur la prod, verts sur le wagon (rejeu 31q, 37 interrupteurs EIN).
Contrôles : vitest src/modules/dateien + zero-pr-1111, 45 fichiers / 427 tests verts. eslint propre. Aucun skip, aucune borne touchée.

