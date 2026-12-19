# I150e/02c — 02b rebasé (lot I130f, compte 2, 19.12.2026)

> **REFUSÉ par C1 (07:45Z)** : `MaPlan.jsx` importe la paie. 02, 02b, 02c et 02d ne sont PAS à poser ; I163b/02 est BLOQUÉ
> (sa fiche vient de 02b). Les patchs restent ici pour mémoire.

`02c-maplan-std.patch` **remplace 02b** (et 02). Même contenu qu'02b : fiche `docs/schalter/fix-ma-plan-std-1219.md`, banc
`scripts/c2-maplan-std/maplan-std.chromium.test.mjs`, `src/modules/maDesign2/plan/Plan.jsx` l.177 (« Std. » sous
`schalterAn("fix:ma_plan_std_1219") === true`, AUS = page identique à l'octet), et la clé dans `LECTEUR` de
`src/modules/v2/__tests__/c2-cles-2bis-1219.test.js`.

- **Pourquoi** : 02b n'est PAS dans la tête (ni la fiche ni le banc ; `git apply -R --check` échoue) et ne s'applique plus :
  seul `c2-cles-2bis-1219.test.js` l.91 est en conflit (la liste a grandi). Refait par `git am --exclude` + une ligne LECTEUR,
  compteur = celui de la tête + 1 (72 → 73 sur 7f29601cca ; d’abord 71 → 72 sur 4a74b6a282).
- **Pose** : `git am 02c-maplan-std.patch` (auteur COMPTE2 gardé : la fiche est c2, la clé est dans LECTEUR → vert), puis
  `node scripts/zwilling-fichen-index.mjs` (sinon c2-cles-2bis ④ « fiche indexée » rouge pour cette clé), puis
  `../I163b/02-stunden-std.patch` (git am, inchangé).
- **Avec c2-seul-i161b-1219d** : les deux ajoutent une ligne LECTEUR et le compteur → conflit d'une ligne ; prendre les deux
  lignes et compteur = tête + 2.

**Preuve** (arbre jetable 7f29601cca + 02c + fichenIndex par script ; puis + I163b/02), chaque banc seul, `--maxWorkers=1`,
UTC = Berlin : I163b/02 posé ensuite : stunden-std chromium 4/4,
maplan-std 4/4, c2-cles-2bis 162/162, pruefen 8/8. Stunden.jsx importe des modules de paie (cités dans ../I163b/LISEZ-MOI.md) :
non ouverts.

**02d** (`02d-maplan-std-apres-i161b.patch`) : le même 02c, pour un arbre où `reprise/c2-seul-i161b-1219d` est déjà fusionnée
(sa clé `fix:v2_bestaetigt_ungelesen_1219` est dans LECTEUR : compteur 73 → 74). Preuve (7f29601cca + i161b-1219c + 02d +
fichenIndex + I163b/02, UTC = Berlin) : c2-cles-2bis 164/164, pruefen 8/8, maplan-std 4/4, stunden-std 4/4.
Poser **02c OU 02d**, jamais les deux.
