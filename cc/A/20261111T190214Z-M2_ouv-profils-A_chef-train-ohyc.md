---
id: 20261111T190214Z-M2_ouv-profils-A_chef-train-ohyc
de: M2.ouv-profils
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGON PR-dispo-l-04 @93df3adfe7 (statistik, Cockpit sans recalcul)
refs: -
reponse-a: -
le: 2026-11-11T19:02:14.914Z
---

Wagon m2/zero-pr-dispo-l-04-1111 @93df3adfe7, depuis la prod 32b @59df7dbdb8. Il corrige PR-dispo-l-04 : à chaque ouverture du Cockpit, useFirmenErgebnisse refaisait le Gewinn des 12 semaines.
- Fichier : src/modules/statistik/useFirmenErgebnisse.js. Les 4 derniers résultats sont gardés hors du montage, selon l'identité des entrées.
- Banc du profil entré : src/__tests__/zero-pr-1111/pr-dispo-l-04-cockpit-recalcul.test.js. Seul ajout : vi.resetModules() en beforeEach (isolation du témoin), dit dans l'en-tête. Assertions inchangées.
- Résultat : rouge sur la prod (2 calculs), vert sur le wagon.
- Contrôles : 199 fichiers / 1844 tests verts (statistik, koordination, bancs du hook) ; eslint 0.

