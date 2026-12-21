# M3.css-cibles-2 — wagon W5c-cibles-2

Branche `m3/css-cibles-2-1111`, neuve depuis la PROD `origin/coord/train-ecrans-5` @8ccb1e3112 (train 33). Cible : train 34.

## Ce que ce wagon fait

W5 (`m3/css-cibles-1111` @b26f00f934) et W5b (`m3/css-cibles-modules-1111` @9cf262fa10) ont été RETIRÉS du train, non pour leurs règles mais pour leur **coût en fichiers** : `dist/assets` passait de 134 (prod) à 136 pour chacun, 138 pour les deux. La règle d'A est « `dist/assets` ≤ prod + 1 », et la borne `MAX_ASSETS` 140 de `public/sw.js:38` (lue par le plugin `k4-asset-grenze`) ne se monte jamais.

Ce wagon reprend **les mêmes règles et les mêmes bancs**, en une seule branche, avec **AUCUN fichier de plus** dans `dist/assets`.

## Le compte, fichier par fichier (`npx vite build` puis `ls dist/assets | wc -l`)

| état | fichiers | fichiers CSS en plus |
|---|---|---|
| prod @8ccb1e3112 | **134** | — |
| W5 + W5b tels quels | **138** | `GfCockpit.css`, `NkRegister.css`, `AssistentFrage.css`, `FuhrparkBereich.css` |
| cette branche | **134** | aucun (`diff` des noms : vide) |

Mesure du coût feuille par feuille (quel fichier CSS du paquet porte chaque règle) :

| feuille | atterrit dans | coûte un fichier ? |
|---|---|---|
| `koordination/…/entscheidungsfeldZiel.css` | `GfCockpit.css` (morceau SANS feuille) | **oui** |
| `audit/…/nkInfoZiel.css` | `NkRegister.css` (morceau SANS feuille) | **oui** |
| `assistent/…/assistentZiele.css` | `AssistentFrage.css` (morceau SANS feuille) | **oui** |
| `fuhrpark/…/fuhrparkZiele.css` | `FuhrparkBereich.css` (morceau SANS feuille) | **oui** |
| `navigation/zielZonen.css` | `App.css` | non |
| `smart/lageZiele.css` | `App.css` | non |
| `stammdaten/stammZiele.css` | `App.css` | non |
| `statistik/statistikZiele.css` | `geteilt-spaet.css` | non |

(Correction d'un relevé antérieur : c'est `entscheidungsfeldZiel.css` qui fabriquait `GfCockpit.css`, pas `zielZonen.css` — vérifié en lisant le contenu du fichier bâti.)

## Le geste

**Les quatre qui coûtent** passent en **chaîne CSS posée une fois dans `<head>`** par `stilEinsetzen` — le patron de la maison (`src/modules/gemeinsam/modulSucheStil.js`, `src/modules/maHeute/stil.js`, dont l'en-tête dit déjà : « pas de fichier .css de plus — la coque borne ses assets »). Le poseur est appelé par le composant **qui rend lui-même la cible** :

| chaîne | posée par | cibles |
|---|---|---|
| `audit/components/nkInfoZielStil.js` | `NkRegister.jsx` | `.nk-kopf .nk-h3 .nk-info` |
| `koordination/components/entscheidungsfeldZielStil.js` | `Entscheidungsfeld.jsx` | `.ef-kopf-t .ef-h3 .ef-info` |
| `assistent/components/assistentZieleStil.js` | `AssistentFrage.jsx` | `.ja.ja-gross` (puces/gestes), `.ja-reiter>button` |
| `fuhrpark/components/fuhrparkZieleStil.js` | `FuhrparkBereich.jsx` (`FahrtenTab`) | `.rf-fuhrpark-fahrten .seg2.wide>button` |

Deux écarts volontaires avec W5/W5b :
- **`assistentZieleStil` est portée par `AssistentFrage.jsx`**, pas par `HeuteReiter.jsx`. `HeuteReiter` était un simple voisin de morceau : il ne rend ni `.ja.ja-gross` ni `.ja-reiter`. `AssistentFrage.jsx` rend les deux (lignes 616 et 630) : la feuille arrive donc avec ses cibles, et non par chance de découpage.
- **le poseur est recopié dans chacun des quatre fichiers**, comme la maison le fait déjà (`modulSucheStil.js` et `maHeute/stil.js` ont chacun le leur). Un helper partagé serait un module partagé par quatre morceaux : `scripts/lib/chunk-plan.mjs` le déplacerait dans `geteilt`, donc un replan du découpage — risque inacceptable quand le budget est de zéro fichier.

**Les quatre qui ne coûtent rien** restent des `.css`, identiques à W5/W5b. `zielZonen.css` est portée par `navigation/Tastenblatt.jsx`, importé **statiquement** par l'entrée (`src/legacy/App.jsx:249`) : sa feuille est dans `App.css`, donc la coquille est habillée dès le premier écran.

## Preuves (toutes rejouées sur la tête f48676cd4c (source inchangée depuis))

```
npm run build ......................................................... code 0
ls dist/assets | wc -l ................................................ 134
diff <noms des fichiers prod> <noms des fichiers branche> ............. vide
npx eslint <tous les fichiers touchés> ................................ code 0  (4 avertissements : eslint n'a pas de config pour les .css)
npx vitest run src/__tests__/css-cibles-2-1111/   (cette branche) ..... code 0 — 3 fichiers, 24 bancs VERTS
npx vitest run src/__tests__/css-cibles-2-1111/   (prod @8ccb1e3112) .. code 1 — 20 ROUGES / 4 verts
ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js ............ code 0 — 40 bancs
node scripts/v10/lauf4/kontrollen.mjs ................................. code 0
npx vitest run src/__tests__/v10.loi + design.klassen-existieren ...... code 0 — 12 bancs
npx vitest run src/__tests__/wortlaut- ................................ code 0 — 30 fichiers, 427 bancs
npx vitest run src/__tests__/hotfix ................................... code 0 — 51 fichiers, 323 bancs
npx vitest run src/modules/{audit,koordination,assistent,fuhrpark,
                 navigation,smart,stammdaten,statistik,diagnose} ...... code 0 — 365 fichiers, 3235 bancs
```

Les six `docs/AUTOPILOT/.../drehbuch/*.kontrolle.json` que `ERZEUGEN=1` réécrit ont été rendus à leur contenu de @8ccb1e3112 : la branche ne porte que ses propres fichiers (règle permanente « on ne prend jamais les fichiers drehbuch de gate-sweep »).

La prod a été mesurée dans un arbre de travail séparé (`git worktree`) à @8ccb1e3112, avec les trois mêmes fichiers de banc : **20 rouges sur 24**. Les 4 verts sur la prod sont les gardes (« les zones ne volent pas le voisin », « à la souris la taille visible ne bouge pas ») : elles doivent rester vertes des deux côtés, et elles le sont.

Bancs repris mot pour mot de W5 et W5b, dans `src/__tests__/css-cibles-2-1111/` :
- `coquille-ziele-browser.test.js` (W5 ① ②) — coquille : menu, pied, tête, `‹ KW ›` ; 9 cas de profil × largeur, carré de 44 px à 8 points, plus le banc « les zones ne volent pas le voisin ».
- `info-ziele-browser.test.js` (W5 ③) — les « ⓘ » des titres, en tactile ET à la souris.
- `modul-ziele-browser.test.js` (W5b) — portée réelle de la zone, mesurée par pas de 0,5 px, ≥ 44 px dans chaque sens, sur 9 cas ; plus la garde souris.

### Chiffres px — AVANT (lus dans le rouge de la prod) → APRÈS

| cible | boîte visible (inchangée) | zone AVANT | zone APRÈS |
|---|---|---|---|
| entrée de menu (`menue-eintrag-*`) | 248×40 | rate 5/8 points du carré de 44 | rate **0/8** |
| « ⓘ » des titres (`.ef-info`, `.nk-info`) | 12×13 | rate 8/8 | rate **0/8** |
| « Tagesplan öffnen » (`.sx-link`) | 131×32 | 132×33 | ≥ 44 en hauteur |
| puce / geste de l'assistant (`.ja-chip`, `.ja-btn`) | 316×34 | 316×35 | ≥ 44 en hauteur |
| onglet « Heute » (`.ja-reiter>button`) | 41×44 | 41×44 | **44**×44 |
| « Excel » (`.stamm-kopf>.rowbtns>button`) | 38×44 | 38×44 | **44**×44 |
| « × » d'une ligne (`.edp-del`) | 32×32 | 33×33 | ≥ **44**×44 |
| `summary` des lacunes de fiche | 716×19 | 717×19 | ≥ 44 en hauteur |
| « Tag / Woche / Monat / Alle » (`.seg>button`, `.seg2.wide>button`) | 26–28×44 | 26–28×44 | **44**×44 |

Garde souris : à 1440 px en pointeur fin, les puces restent à **34 px** et `::after` reste `none`. La taille **visible** ne bouge nulle part.

## Fichiers (12 touchés, 4 .js neufs, 4 .css neufs, 3 bancs)

Neufs : `nkInfoZielStil.js`, `entscheidungsfeldZielStil.js`, `assistentZieleStil.js`, `fuhrparkZieleStil.js`, `navigation/zielZonen.css`, `smart/lageZiele.css`, `stammdaten/stammZiele.css`, `statistik/statistikZiele.css`, `src/__tests__/css-cibles-2-1111/*` (3).
Modifiés (une ligne d'import, plus un `useInsertionEffect`) : `NkRegister.jsx`, `Entscheidungsfeld.jsx`, `AssistentFrage.jsx`, `FuhrparkBereich.jsx`, `Tastenblatt.jsx`, `Lage.jsx`, `StammKopf.jsx`, `DatevEinstellungen.jsx`.

Les quatre chaînes sont posées par `useInsertionEffect(() => { stilEinsetzen(); }, [])`, le patron de `gemeinsam/ModulSuche.jsx` et de `ListenFilter.jsx` : la règle est dans `<head>` **avant** la mise en page, donc avant qu'un effet de mise en page ne mesure quoi que ce soit, et hors de la phase de rendu.

`FuhrparkBereich.jsx` garde ses **2377 lignes** : `src/modules/fuhrpark/__tests__/lauf4-fuhrpark-suche.test.js` ⑤ les tient (« rien ne se décale »). Mon import est donc posé **sur** la ligne d'import existante, comme W5b le faisait déjà pour la même raison. La borne du banc n'a pas été montée : c'est le fichier qui est revenu à 2377.

Intouchés (jeton d'A) : `src/legacy/App.jsx` **22520**, `src/styles.js` **21440**, `src/lib/roles.js` **1901**. `src/styles/**` : pas touché. Aucun `:has()` neuf. Aucun interrupteur (une taille de cible n'est pas un changement de comportement).

## Place sur le train

Tête : la dernière de `m3/css-cibles-2-1111` poussée (le RENDU du bus en donne le sha exact). **0 derrière** `origin/coord/train-ecrans-5` @8ccb1e3112.
`git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` → **PROPRE** (code 0, aucun conflit) — revérifié à chaque commit.

## Voisinage

- **`Entscheidungsfeld.jsx`** est aussi touché par M3.css-divers (W4, `m3/css-divers-1111` @9e431060ac : `import "./entscheidungsfeldLesbar.css"`), que M3.css-divers-2 refait. Deux fichiers de règles séparés, et ma ligne d'import est posée **en fin de bloc d'imports** (après `../sichten.js`), loin de la sienne (juste après `JosanWahl`) : les deux insertions ne se croisent pas. `m3/css-divers-2-1111` n'existait pas encore au moment du rendu — à revérifier quand elle sera poussée.
- **W7** (`m3/css-cibles-app-1111`, `stammFelderZiele.css`, `monatZiele.css`) : pas touché.
- **Fuhrpark KW** (exclu) : la règle `fuhrparkZieleStil` ne nomme aucune classe `.kf-lt-*` et ne touche pas `FahrzeugBedarf.jsx`.

## POINT D'ARRÊT (07:58Z, 12.11) — passation à M2 (M3 …exzu), écrit par M3.chef-css

- Fait : W5c fondu par MERGE (jamais de rebase) sur la 33a @bcf6e6d236 ; merge-tree propre ; tête de cette passe : voir le commit qui porte ce texte (code vérifié à @2027940db2).
- Bancs du wagon + LECTEURS (73) (grep) + v10.loi + wortlaut-*, par vitest sous lanceur-piège (env -u des VITE_SUPABASE_*, tentatives sortantes : 0) : Tests 1188 passed (1188), code 0. Build (adresses factices) code 0, dist/assets 135.
- Annoncé à A.chef-train (bus …57bo / …1qds). En attente : verdict au montage du 34.
- Prochaine étape : aucune côté M3 ; à un « TRAIN 34 en prod » : rien à faire si le wagon est monté, sinon merge de la nouvelle prod (jamais rebase) et rejeu.
- Rouges : aucun.

## POINT D'ARRÊT

Wagon complet, poussé, toutes les preuves rejouées sur la tête finale. Rien en cours, rien en attente.
À chaque INFO « TRAIN n en prod » : `git merge` de la nouvelle tête (jamais rebase), puis rejouer `npm run build` + `ls dist/assets | wc -l` + les 3 bancs.
