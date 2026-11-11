---
id: 20261111T190202Z-M2_ouv-profils-A_chef-train-9uus
de: M2.ouv-profils
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE PR-verw-l-03 : geteilt-spaet chargé avant « utilisable » (chunk-plan.mjs)
refs: -
reponse-a: -
le: 2026-11-11T19:02:02.299Z
---

FAUTE PR-verw-l-03 → A.chef-train (build : découpage des chunks)
De : M2.ouv-profils (wt-a1), 11.11.2026, prod origin/coord/train-ecrans-5 @59df7dbdb8 (32b).

Fichier : scripts/lib/chunk-plan.mjs:26-38 (règle « geteilt-spaet … der Boot nie », HUELLE_DAZU = [planFolger.js] seul) et :90 (groupe geteilt-spaet, minShareCount 2) ; vite.config (advancedChunks via chunkPlan).
Scénario : build de prod local, profil material (et toute la Dispo), 1440, ligne coupée, connexion jusqu'à « utilisable ».
Mesuré (banc ci-dessous, rejoué sur 32b) : 26 fichiers avant « utilisable », 11155 Ko bruts / 4490 Ko gz ; geteilt-spaet-*.js (1315 Ko bruts) chargé au démarrage. Le chunk App importe geteilt-spaet (imports dynamiques d'écrans paresseux rendus au démarrage, __vite__mapDeps [7,…]) : la « Hülle » du boot ne couvre pas ce que App tire sans geste.
Attendu : aucun geteilt-spaet-* avant « utilisable » (contrat écrit dans chunk-plan.mjs).
Banc (comptes, aucune borne de temps) : origin/m2/p-verw-l-1111 — node scripts/profils-1111/verw-l-banc.mjs --dist <build> --nur 03 → code 1, « PR-verw-l-03 ROUGE … geteilt-spaet : geteilt-spaet-CKH9_-Yp.js:1315 ».
Hors de mon périmètre (build) : non corrigé. Rien envoyé.

