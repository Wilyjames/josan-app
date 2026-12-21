# I154n · lage-f12 — BESOIN COMPTE 1 : le reste de C2-ZUGANG F12 (d5ad28b54b) dans la Lage voll

Patch fait pour la tête **reprise/pose-1218-n-essai @ b11f5dfc1a** : `git apply --check` passe sur cette tête.
La première version, faite sur acc4708ade, ne s'applique plus depuis les commits C1 `49c6f42301` et `da026d0a76` sur V2LageVoll.

**Constat** (`docs/plan-1217/compte2/audit/CSS-SANS-CLE.md`) : la correction C1 `9f027c75d4` a sorti F12/F17 de `V2E_CSS`.
Mais F12 avait aussi touché deux fichiers du compte 1, sans clé :

| Fichier (créé par) | Ce que F12 a posé sans clé | Prod | Tête b11f5dfc1a |
|---|---|---|---|
| `src/modules/v2/ansicht/lage/stil.js` (C1, `80e7c451c1`) | `.v2l-seg button`, `.v2l-umfang summary` et `.v2l-chip` passent de 2.5 à 2.75rem, au bureau aussi ; `.v2l-kette` reçoit `list-style:none;margin:0;padding:0` | blob `c21185d428` | blob `9d56e299a7` |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx:127` (C1, `80e7c451c1`) | le style en ligne `{ listStyle: "none", margin: 0, padding: 0 }` de `<ol className="v2l-kette">` est retiré | avec le style | sans le style |

« Prod » est lu dans git, rien n'a été lancé vers la prod : `git rev-parse <ref>:src/modules/v2/ansicht/lage/stil.js` donne
`c21185d428` sur 5ad3b1a410, 1ec2cda549, 3da90656fb, 0cf942c777 et 0cfa530676.

Ces changements se voient dès que `concept:v2_ecran_lage_voll_1218` (clé C1) est AN, même toutes clés c2 AUS.

**Pourquoi aucune clé neuve n'est nécessaire** : `concept:v2_zugang_c1_1219` est AUS partout.
- Dans le `src/` de la prod 5ad3b1a410, aucun fichier ne contient cette clé : rien ne la lit.
- À la tête, `zugangC1An` ne renvoie vrai que pour « an ». Aucune graine, migration ni fiche ne l'allume, et elle est absente de PROD-CLES-0602.

Le patch ne change donc rien sous une clé allumée. Clé AUS, la Lage voll rend le CSS et le DOM de la prod.

**Correctif** (`01-lage-f12-sous-cle.patch`, 8 fichiers, `git apply` sur b11f5dfc1a) :
1. `lage/stil.js` revient à l'octet de la prod (blob `c21185d428`, sha256 de V2L_CSS `db86485d…53bf71`).
2. `V2LageVoll.jsx` : deux lignes existantes sont complétées, aucune n'est ajoutée.
   - L'import de `ZugangC1Stil` reçoit aussi `lageKetteStil` (déjà exporté par `zugangc1/ZugangC1Stil.jsx`, jamais branché).
   - La liste devient `<ol className="v2l-kette" style={lageKetteStil()}>`.
   - Clé AUS : `LAGE_KETTE_ALT`, le style de la prod. Clé AN : aucun style en ligne, c'est la classe `.v2l-kette` de `ZUGANG_C1_CSS` qui porte le reset.
   - Clé AN, les trois cibles sont déjà à 2.75rem au téléphone par `:root .v2e :is(button,summary,[role=button])` de `ZUGANG_C1_CSS`.
     Au bureau, rien ne change, comme le dit la fiche.
3. Trois bancs dont la base contient F12 : le style de la prod y est reporté littéralement, avec une substitution vérifiée unique.
   - `karte/__tests__/liste-karte-1219.test.jsx` : une entrée « I154n » dans `C1_NACH_BASIS`, base d5ad28b54b.
   - `lage/__tests__/lage-voll-c1-1219.test.jsx` : base d5ad28b54b.
   - `lage/__tests__/erfunden-experte-1219.test.jsx` : base 65399fc859.
4. `_montagesFremd.js` est régénéré par son script, `node scripts/c2-montages-fremd.mjs`.
5. `zugangc1/__tests__/zugang-c1-aus-1219.json` : une entrée `essai-b11f5dfc1a-I154n-lage-f12-prod`, écrite par `ZC1_AUS_SCHREIBEN=…` sur l'arbre patché.
6. Un banc neuf, `src/__tests__/c2-css-cle-1219/lage-f12-aus-octet.test.jsx` :
   - ① V2L_CSS est égal à la prod (sha256) et ne contient plus aucun 2.75rem ;
   - ② clé zugang AUS : la liste porte le style de la prod ;
   - ③ clé AN : la liste n'a plus de style en ligne et la feuille ZUGANG_C1 est posée.

   Il tourne sous `paie-garde.wache.mjs`. Les trois modules de paie importés par `data/backendFlag.js` y sont remplacés par
   `vi.mock`, avec une fabrique : ils ne sont jamais ouverts.

**Bancs, tête b11f5dfc1a + patch** (chaque fichier lancé seul, `--maxWorkers=1`, UTC et Europe/Berlin) :
- Verts : `lage-f12-aus-octet` 3/3, `zugang-c1-aus-1219` 4/4, `liste-karte-1219` 9/9, `lage-voll-c1-1219` 8/8, `montages-c2-1219` 8/8,
  `lage-voll-datum-1219` 6/6, `lage-null-1218` 5/5.
- Sous wache : `lage-f12-aus-octet` donne « [wache] 495 lectures, 0 paie » et `montages-c2-1219` « 462 lectures, 0 paie », en UTC et à Berlin.
- Balayage des 31 bancs qui lisent la Lage voll ou ZugangC1Stil (hors chromium et global), tête + patch, UTC et Berlin : 28 verts.
  Les 3 rouges ont les mêmes comptes sur la tête nue : `c2-rouges-8-1219/lage-echt-10-2` (1/7) et `c2-seul-moteurs-1216-prod-1219` (9/75).
- **Déjà rouge sur la tête nue b11f5dfc1a, sans patch** : `erfunden-experte-1219` (1 sur 3), avec un écart de rendu qui vient des
  commits C1 sur V2LageVoll. Le patch n'y ajoute que le report de la Kette.
- Les bancs C1/c2 qui chargent l'écran entier (liste-karte, lage-voll-c1, erfunden, zugang-c1-aus et d'autres) lèvent
  PaieGelesen sous wache **sur la tête nue aussi**. Leur base git (d5ad28b54b, 65399fc859) importe en plus `lib/woche.js` par la
  chaîne leitstandPremium. C'est le constat systémique C1 de 07:57Z : hors de ce patch.

**Après la pose** (C1) : réécrire la référence du banc global avec sa seule commande,
`node scripts/c2-aus-octet/referenz-schreiben.mjs`. Ce banc était déjà rouge sur la tête nue acc4708ade (6 cas sur 10).

**Rückweg** : `git apply -R 01-lage-f12-sous-cle.patch`.
