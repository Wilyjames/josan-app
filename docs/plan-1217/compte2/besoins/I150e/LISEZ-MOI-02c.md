# I150e/02c — 02b rebasé (lot I130f, compte 2, 19.12.2026)

`02c-maplan-std.patch` **remplace 02b** (et 02). Même contenu qu'02b : fiche `docs/schalter/fix-ma-plan-std-1219.md`, banc
`scripts/c2-maplan-std/maplan-std.chromium.test.mjs`, `src/modules/maDesign2/plan/Plan.jsx` l.177 (« Std. » sous
`schalterAn("fix:ma_plan_std_1219") === true`, AUS = page identique à l'octet), et la clé dans `LECTEUR` de
`src/modules/v2/__tests__/c2-cles-2bis-1219.test.js`.

- **Pourquoi** : 02b n'est PAS dans la tête (ni la fiche ni le banc ; `git apply -R --check` échoue) et ne s'applique plus :
  seul `c2-cles-2bis-1219.test.js` l.91 est en conflit (la liste a grandi). Refait par `git am --exclude` + une ligne LECTEUR,
  compteur = celui de la tête + 1 (71 → 72 sur 4a74b6a282).
- **Pose** : `git am 02c-maplan-std.patch` (auteur COMPTE2 gardé : la fiche est c2, la clé est dans LECTEUR → vert), puis
  `node scripts/zwilling-fichen-index.mjs` (sinon c2-cles-2bis ④ « fiche indexée » rouge pour cette clé), puis
  `../I163b/02-stunden-std.patch` (git am, inchangé).
- **Avec c2-seul-i161b-1219c** : les deux ajoutent une ligne LECTEUR et le compteur → conflit d'une ligne ; prendre les deux
  lignes et compteur = tête + 2.

**Preuve** (arbre jetable 4a74b6a282 + 02c + fichenIndex par script ; puis + I163b/02), chaque banc seul, `--maxWorkers=1`,
UTC = Berlin : maplan-std chromium 4/4, c2-cles-2bis 160/160, c2-fichen/pruefen 8/8 ; avec I163b/02 : stunden-std chromium 4/4,
maplan-std 4/4, c2-cles-2bis 160/160, pruefen 8/8. Stunden.jsx importe des modules de paie (cités dans ../I163b/LISEZ-MOI.md) :
non ouverts.
