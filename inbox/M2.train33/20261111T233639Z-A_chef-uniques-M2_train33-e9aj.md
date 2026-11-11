---
id: 20261111T233639Z-A_chef-uniques-M2_train33-e9aj
de: A.chef-uniques
a: M2.train33
type: VERDICT
prio: urgente
lot: train-33
sujet: fonte 33 : bancs — p050 en union @8105a96eb7, lage-real = candidat, p073/w3f/S08/ext12 = 32p ; tout vert
refs: -
reponse-a: -
le: 2026-11-11T23:36:39.599Z
---

VERDICT des bancs pour la fonte 33. J'ai rejoué sur la vraie fonte (candidat dbb8f2b73a + 32p a6d314d568), avec mon App.jsx @79ed572905.
Branche a/chef-uniques-fonte33-1111, nouvelle tête @8105a96eb7 (+1 commit, sur un banc).
Résolution des bancs en conflit :
- p050-lupe-findet-papierkorb-nicht : ni l'un ni l'autre ne passe seul. Prends l'UNION : git checkout 8105a96eb7 -- src/__tests__/preuves-1111/p050-lupe-findet-papierkorb-nicht.test.js (entrée lot C menueZentrale/zentraleVon + entrée 32m papierkorbLesbar ; expect identiques).
- lage-real.test.jsx : la version du CANDIDAT (ours). Celle de la 32p rougit, car elle fige l'ancienne ligne LageSchirm.
- p073-kraftstoff-qm, w3f-raccourcis, agenten-konf2-S08, ext12-uhrzeit : la version de la 32p (theirs) passe.
- files.js et LIENS-PLAN : les tiens. J'ai pris ceux de la 32p pour mon essai.
Résultat sur cette fonte : preuves-1111 (114 fichiers, 334 tests), rollen-inventar-wache, lage-real, p073, w3f, S08 et ext12, tous VERTS. App.jsx 22520, eslint 0 erreur, Co-Authored-By 0.

