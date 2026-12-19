# I154n · lage-f12 — BESOIN COMPTE 1 : le reste de C2-ZUGANG F12 (d5ad28b54b) dans la Lage voll

**Constat** (recensement `docs/plan-1217/compte2/audit/CSS-SANS-CLE.md`) : la correction C1 `9f027c75d4` a sorti F12/F17 de
`V2E_CSS` (ansicht/stil.js), mais F12 avait AUSSI touché, sans clé, deux fichiers du compte 1 :

| Fichier | Ce que F12 a posé sans clé | Prod (0cfa530676, 0cf942c777, 3da90656fb, 1ec2cda549) | Tête reprise/pose-1218-n-essai @ acc4708ade |
|---|---|---|---|
| `src/modules/v2/ansicht/lage/stil.js` (V2L_CSS) | `.v2l-seg button`, `.v2l-umfang summary`, `.v2l-chip` : `min-height` 2.5 → 2.75rem (au bureau aussi) ; `.v2l-kette` + `list-style:none;margin:0;padding:0` | blob `c21185d428` | blob `9d56e299a7` (F12) |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx:127` | `<ol className="v2l-kette">` : style en ligne `{ listStyle: "none", margin: 0, padding: 0 }` retiré | avec le style | sans le style |

Visible dès que `concept:v2_ecran_lage_voll_1218` (clé du compte 1) est AN, **toutes les clés c2 AUS** : le CSS rendu et le DOM
de la Lage voll changent. Le banc global `c2-aus-octet-global-1219` ne le voit pas : sa référence est écrite sur la tête, qui contient F12.

**Correctif** (`01-lage-f12-sous-cle.patch`, 7 fichiers, à poser par le compte 1 : `git apply` sur la tête) :
1. `lage/stil.js` → l'octet de la prod (blob `c21185d428`, sha256 de V2L_CSS `db86485d…53bf71`).
2. `V2LageVoll.jsx` : 2 lignes existantes complétées, 0 ligne ajoutée — l'import `ZugangC1Stil` reçoit `lageKetteStil`
   (déjà exporté par `zugangc1/ZugangC1Stil.jsx`, jamais branché) ; `<ol className="v2l-kette" style={lageKetteStil()}>`.
   Clé `concept:v2_zugang_c1_1219` AUS → `LAGE_KETTE_ALT` = le style de la prod ; AN → pas de style, la classe `.v2l-kette`
   de `ZUGANG_C1_CSS` porte le reset. Les cibles 2.75rem au téléphone sont déjà couvertes clé AN par
   `:root .v2e :is(button,summary,[role=button])` de `ZUGANG_C1_CSS` (les trois cibles sont des `button` / `summary`) ;
   au bureau, rien ne change (comme le dit la fiche `concept-v2-zugang-c1-1219.md`).
3. Bancs dont la référence EST F12 (base prise après d5ad28b54b) : le style de la prod reporté littéralement dans la base —
   `karte/__tests__/liste-karte-1219.test.jsx` (C1_NACH_BASIS, une entrée « I154n ») et
   `lage/__tests__/erfunden-experte-1219.test.jsx` (base 65399fc859, une substitution vérifiée unique).
4. `_montagesFremd.js` régénéré par SON script `node scripts/c2-montages-fremd.mjs` (2 paires de lignes).
5. `zugangc1/__tests__/zugang-c1-aus-1219.json` : une entrée `essai-acc4708ade-I154n-lage-f12-prod` écrite par
   `ZC1_AUS_SCHREIBEN=…` sur l'arbre patché ; seule l'empreinte `lageVoll` diffère de l'entrée C1 `essai-ad8ba85aea-terrain-aus-octet`
   (lage, dossier, krise : identiques).
6. Banc neuf `src/__tests__/c2-css-cle-1219/lage-f12-aus-octet.test.jsx` : ① V2L_CSS = prod (sha256), plus de 2.75rem ;
   ② clé zugang AUS : `<ol class="v2l-kette" style="list-style:none;margin:0;padding:0">`, pas de `data-zugang-c1` ;
   ③ clé AN : liste sans style, feuille ZUGANG_C1 posée.

**Après la pose** (C1) : réécrire la référence du banc global par sa seule commande
`node scripts/c2-aus-octet/referenz-schreiben.mjs` (la Lage voll de la scène B revient à la prod). NB : ce banc est DÉJÀ rouge
sur la tête nue acc4708ade (6 échecs / 10 en UTC, dont la contre-épreuve prod 3da90656fb) : sa référence n'a pas été réécrite
après la dernière pose — écart antérieur au patch, constaté, non causé par lui.

**Bancs rejoués (arbre patché, chaque fichier seul, --maxWorkers=1, UTC ET Europe/Berlin)** : voir le rapport, § Bancs.

**Rückweg** : `git apply -R 01-lage-f12-sous-cle.patch`.
