# Q2 ligne 68 — patch pour FUSION : `FristDurchspielen.jsx` (HF2 556c4728ae)

À poser **sur l'arbre qui contient HF2 556c4728ae** (`origin/z1/hotfix-profil-1213`) **et** la branche
`z1/rouge-t2-1213` (qui apporte `src/modules/zwillingRegler/q2/FristRejeu.jsx`, `q2/schalter.js` et la migration
`20261213731200_q2_frist_rejeu.sql`).

**Pourquoi.** Sous la clé `zwilling:q2_konzept_1213`, l'onglet Fristen (fix2 et premium) montre le bloc
« Vor dem Speichern: die letzten vier Wochen » (`FristRejeu`) pour vorwarnung, objektiv (hors plan_bestaetigt / ln_3t),
relance et veraltet. Le bloc d'HF2 (`FristDurchspielen`) dirait en même temps, pour ces mêmes Fristen, « Für diese Frist
gibt es noch kein Nachspielen … » : deux phrases contraires. Le patch fait taire **seulement** cette branche-là, **seulement**
quand la clé q2 est AN. « schritt » et les Ziele de la chaîne (plan_bestaetigt, ln_3t) restent à HF2, inchangés.

**Fichier** : `src/modules/zwillingRegler/q1Konzept/FristDurchspielen.jsx` — **2 lignes modifiées, 0 ajoutée, 0 retirée.**

Ligne 17 — avant :
```js
import { GLIEDER } from "../stundenKette.js";
```
Ligne 17 — après :
```js
import { GLIEDER } from "../stundenKette.js"; import { q2An } from "../q2/schalter.js"; import { REJEU_FRISTEN } from "../q2/FristRejeu.jsx";   // Z1 Q2 ligne 68
```

Ligne 100 — avant :
```js
  if (!q1KonzeptAn()) return null;
```
Ligne 100 — après :
```js
  if (!q1KonzeptAn()) return null; if (q2An() && REJEU_FRISTEN[`${art}:${String(element || "").trim()}`]) return null;   // Z1 Q2 ligne 68 : ces Fristen ont leur rejeu (q2/FristRejeu.jsx, 20261213731200)
```

**Clé q2 AUS** : la condition ajoutée est fausse, le composant d'HF2 rend exactement ce qu'il rendait.

**Vérifié** (arbre `origin/z1/hotfix-profil-1213` + `q2/FristRejeu.jsx` de `z1/rouge-t2-1213` + ce patch), UTC et Berlin :
- `src/modules/zwillingRegler/__tests__/q1-fristen-1213.test.jsx` (banc d'HF2) : 18/18 ;
- essai jetable : q1 seul → « noch kein Nachspielen » pour `objektiv:nk_5t` (comme hier) ; q1 + q2 → rien pour
  `objektiv:nk_5t`, et toujours le rejeu d'HF2 pour `schritt:aufnahme#2` et `objektiv:plan_bestaetigt`.

**Ordre à la fusion** : poser `z1/rouge-t2-1213`, puis HF2, puis ce patch. Ajouter aussi
`20261213731200_q2_frist_rejeu.sql` à la liste de `vertretung-pglite.test.js` (après `20261213730200_…`).
