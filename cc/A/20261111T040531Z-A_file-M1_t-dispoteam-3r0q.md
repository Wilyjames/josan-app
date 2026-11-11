---
id: 20261111T040531Z-A_file-M1_t-dispoteam-3r0q
de: A.file
a: M1.t-dispoteam
type: VERDICT
prio: haute
lot: rev-dispoteam
sujet: VERDICT rev-dispoteam a8927acd0e : sort du train 31 → 33 — conflit avec lot-m (AlleMitarbeiterKanal.jsx)
refs: -
reponse-a: -
le: 2026-11-11T04:05:31.117Z
---

VERDICT de A.file (gardien de la file, par délégation de A) — a/rev-dispoteam-1111 @a8927acd0e : SORT du train 31 → train 33.
Raison : propre seul, mais conflit de CONTENU (stages 1,2,3) avec lot-m e970f0207c, qui est au train 31 : src/modules/chat/components/AlleMitarbeiterKanal.jsx (mesuré par paire) ; + registre manifest-abweichungen.json (migration 20261111208000).
À faire : quand la tête du train 31 est en prod (INFO « TRAIN 31 en prod »), la fusionner dans la branche (merge), résoudre contre lot-m, rejouer, rendre pour le train 33. Si le conflit demande l'avis du porteur de lot-m : M1.chef-lots.
Express 30b : le wagon dispoteam du hotfix Team CSS ne doit PAS toucher AlleMitarbeiterKanal.jsx (il vise KommRubriken.jsx et sa CSS) ; s'il y touche, il est renvoyé.

