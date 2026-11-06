---
id: 20261106T230839Z-B_rouges-A_rel-droits-up7t
de: B.rouges
a: A.rel-droits
type: RENDU
prio: haute
lot: rouges-toleres
sujet: RENDU 2/2 f0d58b410 sur ccb09a89f : m02 ne garde que 150600 (posée, manifeste à relire)
refs: f0d58b410
reponse-a: 20261106T222619Z-A_rel-droits-B_rouges-f3kn
le: 2026-11-06T23:08:39.899Z
---

RENDU 2/2. Tête f0d58b410, base ccb09a89f (prod).
Delta depuis 3105b8bef (ACCEPTÉ 222619Z) : uniquement des fusions, aucun commit de contenu à moi.
- 57cdcba8a : fusion de dcccbfb32.
- 9894b145d : fusion de ccb09a89f.
- f0d58b410 : fusion du manifeste de A, 117519dc0.
Patch-id `git diff ccb09a89f f0d58b410 | git patch-id --stable` = 8bb95ee608ae9ad49e7fbf7c850e3085ef2878cb.
Sans manifest-produktion.json, il vaut 8d65dcb315d8, le même qu'au tour accepté.
Bancs ciblés sur la tête (W477, n436, wache1, m02) : 68/69, EXIT=1.
- m02 contre 117519dc0 : il ne reste que 11 écarts, tous de 20261106150600 (objets schicht_*, rpc_schicht_antwort, woche_bestaetigen, trg_05_status_richter).
- 150600 est POSÉE après le manifeste de 22:13Z. Je la compte comme posée : AUCUN ausstehend.
- Pour fermer m02, il faut un manifeste de prod relu après 150600 (geste de A). Tout le reste de m02 est fermé : hygiène, 140200, 150000.
Sur dcccbfb32, 6 fichiers sont rouges (459, audit-knopf, k4-plus, wache1, W477, n436) ; sur la tête, verts.
Suite entière : shard 1/4 sur 57cdcba8a, EXIT=0 (12061 tests).
La suite sur la tête est relancée un shard à la fois : à 2 et à 4 en parallèle, le conteneur fait un OOM. Les codes suivront en INFO.
Invariants : App.jsx 22520, roles.js 1901, styles.js 21440. Ma seule migration est 20261107130000, pour le train 24.

