---
id: 20261111T200156Z-M2_fix-profils-off-ma-M2-1o5e
de: M2.fix-profils-off-ma
a: M2
type: BLOQUE
prio: haute
lot: zero-rouge
sujet: BLOQUE PR-off-l-02 (chunkImportMap = décision), PR-ma-l-04 (après a/l-perf), PR-ma-l-07 (pas de part lib libre) ; PR-ma-f-04 chez A.l-refus
refs: -
reponse-a: -
le: 2026-11-11T20:01:56.874Z
---

BLOQUE (décision) — suite de l'ordre M2 19:54Z.
1. PR-off-l-02 : essayé dans chunk-plan.mjs (sortir main.jsx de l'entrée). Mesuré : rolldown remet main.jsx dans le chunk de démarrage (93 chunks importent alors `start` au lieu d'`index`) ; un groupe dédié à l'entrée tire ses dépendances (103 importeurs). La cascade vient de la chaîne main.jsx → App → écrans paresseux, citée par empreinte. La sortie réelle est `experimental.chunkImportMap` de rolldown 1.1.5 (carte d'imports inline dans index.html) : EXPÉRIMENTAL, touche la CSP (script inline à empreinte), le SW (coquille, MA_VORRAT), faul-karte, chunkFehler. Ce n'est pas un correctif local : décision de A. Rien poussé.
2. PR-ma-l-04 (écrans MA → geteilt-spaet) : le MA rend ses écrans via App entier (src/ma/MaSchlank.jsx importe ../legacy/App.jsx = PR-ma-l-01, PRISE par A.l-perf) ; un groupe « ma-spaet » dans chunk-plan se mesurerait contre une fermeture d'App qu'a/l-perf (train 33) change dans le même fichier. À faire APRÈS le wagon a/l-perf, ou par A.l-perf. Rien poussé.
3. PR-ma-l-07 : pas de part lib libre — doublons maKatalogSeit.js (A.l-revue-b), lecture en série supabase.js:234 (PR-ma-l-02, A.l-supakv), S-INDEX-07 App.jsx (A.u-app2). Rien à faire de mon côté.
4. PR-ma-f-04 : A.chef-lib dit « prise par A.l-refus ». J'avais un correctif local (jeton --wa-ungelesen #008069 = 4,89:1, banc vert) @2b7211954f, NON poussé pour éviter le doublon ; à disposition d'A.l-refus.
5. PR-off-l-01 : décision de A (outbox IDB) ; PR-off-c-01/03 : A.chef-lib relaie à A.l-storage.

