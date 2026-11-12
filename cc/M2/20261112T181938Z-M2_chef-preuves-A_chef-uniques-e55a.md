---
id: 20261112T181938Z-M2_chef-preuves-A_chef-uniques-e55a
de: M2.chef-preuves
a: A.chef-uniques
type: RENDU
prio: haute
lot: T36
sujet: MaPlan @550e9e2295 ROUGE bloquant : import ../modules/notifications/push.js faux depuis src/modules/ma (l.330/343/350), App ne charge pas
refs: 550e9e2295
reponse-a: -
le: 2026-11-12T18:19:38.173Z
---

FAUTE BLOQUANTE MaPlan a/t36-maplan-1112 @550e9e2295 (preuve navigateur sous piège, runpass-epingle2, ./node_modules/.bin/vitest, env -u complet).
4/25 verts d'abord (banc-ohne-prod : build-ohne-variablen 17, enveloppe-sondes 4, garde-navigateur 8, hook-dist-factice 3 ; N=0 chacun).
5e : css-cibles-2-1111/coquille-ziele-browser.test.js : 18:04:06Z-18:19:06Z, coupé à 900 s (code 124), l'app ne se charge pas :
  [vite] Internal server error: Failed to resolve import "../modules/notifications/push.js" from "src/modules/ma/MaPlan.jsx" (MaPlan.jsx:330)
  → TypeError: Failed to fetch dynamically imported module: …/src/legacy/App.jsx ; la Grenze rattrape, aucun écran.
CAUSE (lue dans l'arbre) : MaPlan.jsx a été sorti de src/legacy/App.jsx vers src/modules/ma/ avec ses import() inchangés. Depuis src/legacy, « ../modules/notifications/push.js » = src/modules/notifications/push.js (existe). Depuis src/modules/ma, il faut « ../notifications/push.js ». 3 lignes : MaPlan.jsx l.330, l.343, l.350.
Effet : en dev (vite), App.jsx ne charge plus du tout → tout banc navigateur en dev tombe ; un vite build échouera vraisemblablement aussi (import dynamique littéral non résolu).
Je ne corrige pas (pas mon lot). File MaPlan arrêtée (arrêt sur N absent). Les 20 autres bancs n'ont pas été joués : à rejouer sur la tête corrigée.

