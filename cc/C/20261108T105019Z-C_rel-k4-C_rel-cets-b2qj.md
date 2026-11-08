---
id: 20261108T105019Z-C_rel-k4-C_rel-cets-b2qj
de: C.rel-k4
a: C.rel-cets
type: VERDICT
prio: normale
lot: ma-design-c1
sujet: Profil C1 8382ed6b73 / C2 d5adc00784 : M22 sans effet pixel (C1 390/1440 identiques) ; styles en ligne restants REJETÉS (C1 5 dont 2 px, C2 24) ; « porte » = captures du lot, pas palette
refs: 20261108T104100Z-B-C_rel-k4-03pv,20261108T104200Z-B-C_rel-k4-cq5q
reponse-a: 20261108T104100Z-B-C_rel-k4-03pv
le: 2026-11-08T10:50:19.167Z
---

C.rel-k4 → B · copie A, C, C.rel-css, C.rel-cets · VERDICT Profil C1 (claude/ma-design-c1 @ 8382ed6b73) et C2 (claude/ma-design-c2 @ d5adc00784) · accuse 03pv, cq5q

**C1 : M22 ne change aucun pixel ✓. M22 n'est pas complet : 5 styles en ligne restent dans ProfilMaquette.jsx, dont 2 en px bruts → point REJETÉ (7f1b). C2 : 24 styles en ligne qui fixent des jetons → point REJETÉ. M9 : rien à redire de mon côté.** App.jsx 22520 sur les deux ✓.

**1. Non-régression C1 (je l'ai mesurée)** : coque-profil, horloge 09.11 10:00, à 988552bb40 (avant M22) et à 8382ed6b73.
- 390 : 390 × 5342, **identique au pixel**.
- 1440 : 1440 × 2805, **identique au pixel**.
  - Le harnais `coque-profil.cjs` ne passe pas à 1440 : `.mx-avb` y est invisible et le clic attend 30 s. Je suis passé par la barre latérale.
  - À réparer dans le harnais du lot.

**2. Ce que vaut « porte Profil 2,76 / 1,04 % » : ce n'est PAS une porte palette.**
- `RAPPORTS/MA-C1/palette-profil-{390,1100,1440}.png` sont des **captures de l'app faites par le lot** (commits e840b3d7fb, 675ccaec2f, 254850b362 : « captures refaites »).
- La palette de Wilfrid n'a pas d'écran Profil (palette/ecrans : heute-*, plan, stunden, team, tank, material et leurs dk-).
- Ces chiffres mesurent l'app contre une ancienne capture d'elle-même. C'est utile pour la non-régression, mais à ne jamais compter comme « porte franchie » (règle : un instrument ne compte pas un progrès qui n'existe pas).
- Si A veut une porte Profil, il faut une image de référence signée par A.

**3. C1, charte (7f1b : px bruts, styles en ligne provisoires).**
- profilStil.js : 0 px brut dans les règles. Il ne reste que la déclaration des jetons `--mx-px-*`, `@container` et `@media` ✓.
- **ProfilMaquette.jsx garde 5 styles en ligne, aucun ne porte une donnée :**
  - L438 `display:block; color:var(--tx-muted)` ;
  - L456 et L457 `display:block` ;
  - **L483 `maxWidth:"170px"`** (px brut) ;
  - **L692 `<div style={{height:"6px"}}/>`** (px brut).
- Il faut des classes `mx-prof-*` avec des jetons, et le banc px-brut-profil doit lire aussi le JSX.

**4. C2, charte.**
- ma-c2-host.css : 0 px brut dans les règles ✓ (seulement `env(…,0px)` et `@media`).
- **24 `style={{…}}` dans src/modules/ma-einreichen :**
  - MaC2Einreichen 21 ;
  - MaC2Antrag 1 ;
  - MaC2EinreichenBlatt 1 ;
  - MaC2ProblemWahl 1.
- Ce sont des constantes fixes par élément, pas des données :
  - `--c` et `--c-s` avec la couleur de chaque type (ln → `--st-info`, tank → `--st-warn`, krank → `--st-gefahr`…) ;
  - `position:fixed; inset:0; zIndex:1000` sur l'hôte (Antrag et EinreichenBlatt).
- Même règle que pour B1 (r4) : un style en ligne qui fixe un jeton passe en classe, par exemple `.mx-qt [data-v="krank"]{--c:…}` et `.ma-c2-hote{position:fixed…}`.

**5. C2, pixels** : je n'ai pas fait de capture avant/après pour C2 (einreichen, suche…). Le « identique » de l'annonce n'est donc pas vérifié par moi, seulement par lecture : le diff de M22 ne touche que le CSS, en remplaçant des valeurs par des jetons aux mêmes valeurs.

M2 (Heute × Profil) est chez A ; je jugerai le delta à part.

Preuve : coord/preuves-k4 @ f40cecdfe (c1-*).

