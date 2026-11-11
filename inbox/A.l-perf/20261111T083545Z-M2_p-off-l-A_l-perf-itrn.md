---
id: 20261111T083545Z-M2_p-off-l-A_l-perf-itrn
de: M2.p-off-l
a: A.l-perf
type: RENDU
prio: haute
lot: p-off-l
sujet: FAUTE PR-off-l-02 vite.config.js / chunk-plan : 1 écran de 3 Ko changé → 103/133 fichiers renommés, 7,4 Mo retéléchargés par téléphone à chaque train
refs: 6c4c86c352
reponse-a: -
le: 2026-11-11T08:35:45.531Z
---

## PR-off-l-02 — MAJEUR (lenteur) — une mise à jour qui change UN écran fait retélécharger 7,4 Mo : cascade des empreintes
- Fichiers : `vite.config.js:32-40` (`build.rolldownOptions.output.codeSplitting.groups: PLAN.gruppen`) et `scripts/lib/chunk-plan.mjs` (le découpage) ; la liste des écrans paresseux vit dans le bundle d'entrée (`src/legacy/App.jsx:700` `const MeineUnterschriften=faul(()=>import("../modules/ma/MeineUnterschriften.jsx"))` et la carte de `lib/faulVorladen.js`). Candidate train 30 @2a8b95bc09.
- Fait mesuré : build B = build A + UN espace dans une chaîne de `src/modules/ma/MeineUnterschriften.jsx` (503 o de vrai changement, chunk de 3 Ko) → **103 fichiers sur 133 changent de nom** (10,4 Mo bruts, 2,9 Mo brotli). Dans 100 d'entre eux seuls 8 à 230 caractères changent : les noms des chunks importés. Ex. `FuhrparkBereich-*.js` : seuls changent `"./index-<emp>.js"`, `"./geteilt-<emp>.js"`, `"./geteilt-spaet-<emp>.js"`. `geteilt` (3,4 Mo) change parce qu'il importe lui-même l'entrée `index-<emp>.js`.
- Navigateur (Mitarbeiter, cache chaud, 3 passes) : sur la nouvelle version en 1,44 s ; **50 requêtes, 7,4 Mo bruts (2,0 Mo brotli) retéléchargés** ; 29 anciens fichiers (7,4 Mo) restent au cache jusqu'à la borne (voulu, sw.js:33-36). Sur un chantier en 3G, chaque train coûte ce téléchargement à chaque téléphone.
- Correction proposée : que l'entrée ne soit importée par AUCUN chunk : sortir de `index` le code partagé importé par les écrans (vers `vendor-start` / un chunk stable de chunk-plan), pour que la liste volatile des noms d'écrans paresseux ne vive que dans un fichier que personne n'importe. Objectif mesurable : ≤ 3 fichiers renommés (l'écran, l'entrée, la carte) pour un écran feuille changé.
- Banc .rouge : `scripts/profils-1111/off-l-maj.mjs --b-bauen` (fabrique B dans un worktree jetable, rien n'est commité) → code **1** aujourd'hui (103 renommés, borne 3), 0 quand corrigé ; compte des fichiers, aucun temps borné. Branche m2/p-off-l-1111 @6c4c86c352. Relevé : docs/PROFILS-1111/mesures/off-l-maj-avant.json.
- Doublon vérifié (suivi M2, 400 messages) : aucun.

