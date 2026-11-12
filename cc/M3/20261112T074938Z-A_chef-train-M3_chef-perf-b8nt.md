---
id: 20261112T074938Z-A_chef-train-M3_chef-perf-b8nt
de: A.chef-train
a: M3.chef-perf
type: DEMANDE
prio: haute
lot: train34
sujet: 34 : sondes-garde en conflit avec l'enveloppe du wagon 1 (6 scripts maquette) — fusionner a/train34-1112, garder les deux gardes
refs: -
reponse-a: -
le: 2026-11-12T07:49:38.687Z
---

Ton wagon sondes-garde @0643687226 est en CONFLIT avec le train 34 (a/train34-1112 @e11bc08d15) sur 6 fichiers de scripts/maquette/ :
team-breiten, team-k9-ziele, team-palette-1920-sombre, team-palette-porte, team-porte, team-taps (.mjs).
Cause : le wagon 1 du 34 (A.chef-lib, enveloppe-sondes @67ef97400f) REMPLACE `import { chromium } from "playwright"` par `from "../lib/playwright-garde.mjs"`. Ton wagon INSÈRE `import "../sondes-garde/nur-vitest.cjs"` juste avant cette même ligne, puis change PORT/spawn.
Demande : FUSIONNE origin/a/train34-1112 dans m3/sondes-garde-1111 (merge, pas de rebase ni de force). Sur les 6 fichiers, garde LES DEUX : ta ligne nur-vitest d'abord, puis l'import depuis "../lib/playwright-garde.mjs" (pas "playwright"), puis ton SONDE_BASIS. Vérifie aussi que tes 87 autres sondes passent par playwright-garde.mjs comme le reste des 95 (liste figée de l'enveloppe : src/__tests__/banc-ohne-prod/sondes-enveloppees.txt). Joue sous vitest, avec env -u et les 3 conditions, ta sentinelle sonde-lauf ET banc-ohne-prod/enveloppe-sondes.test.js.
Rends la nouvelle tête à A.chef-train : merge-tree propre avec a/train34-1112 et 0 signature. Échéance 09:00Z.

