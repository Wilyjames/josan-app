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

## Preuves

```
npm run build .......................... code 0
ls dist/assets | wc -l ................. 134
diff <noms prod> <noms branche> ........ vide
npx vitest run src/__tests__/css-cibles-2-1111/  (cette branche) .... code 0 — 3 fichiers, 24 bancs VERTS
npx vitest run src/__tests__/css-cibles-2-1111/  (prod @8ccb1e3112) . code 1 — ROUGES
npx eslint <les 12 fichiers touchés + le dossier de bancs> ........... code 0
```

Bancs repris mot pour mot de W5 et W5b, dans `src/__tests__/css-cibles-2-1111/` :
- `coquille-ziele-browser.test.js` (W5 ① ②) — coquille : menu, pied, tête, `‹ KW ›` ; 9 cas de profil × largeur, carré de 44 px à 8 points, plus le banc « les zones ne volent pas le voisin ».
- `info-ziele-browser.test.js` (W5 ③) — les « ⓘ » des titres, en tactile ET à la souris.
- `modul-ziele-browser.test.js` (W5b) — portée réelle de la zone, mesurée par pas de 0,5 px, ≥ 44 px dans chaque sens, sur 9 cas ; plus la garde souris (puces à 34 px, pas de `::after`).

Mêmes chiffres px que W5/W5b : cibles ≥ 44 px en tactile, taille **visible** inchangée partout (le banc souris le tient).

## Fichiers (12 touchés, 4 neufs .js, 4 neufs .css, 3 bancs)

Neufs : `nkInfoZielStil.js`, `entscheidungsfeldZielStil.js`, `assistentZieleStil.js`, `fuhrparkZieleStil.js`, `navigation/zielZonen.css`, `smart/lageZiele.css`, `stammdaten/stammZiele.css`, `statistik/statistikZiele.css`, `src/__tests__/css-cibles-2-1111/*` (3).
Modifiés (une ligne d'import, plus un appel) : `NkRegister.jsx`, `Entscheidungsfeld.jsx`, `AssistentFrage.jsx`, `FuhrparkBereich.jsx`, `Tastenblatt.jsx`, `Lage.jsx`, `StammKopf.jsx`, `DatevEinstellungen.jsx`.

Intouchés (jeton d'A) : `src/legacy/App.jsx` 22520, `src/styles.js` 21440, `src/lib/roles.js` 1901. `src/styles/**` : pas touché. Aucun `:has()` neuf. Aucun interrupteur (une taille de cible n'est pas un changement de comportement).

## Voisinage

- **`Entscheidungsfeld.jsx`** est aussi touché par M3.css-divers (W4, `m3/css-divers-1111` @9e431060ac : `import "./entscheidungsfeldLesbar.css"`), que M3.css-divers-2 refait. Deux fichiers de règles séparés, et ma ligne d'import est posée **en fin de bloc d'imports** (après `../sichten.js`), loin de la sienne (juste après `JosanWahl`) : les deux insertions ne se croisent pas. `m3/css-divers-2-1111` n'existait pas encore au moment du rendu.
- **W7** (`m3/css-cibles-app-1111`, `stammFelderZiele.css`, `monatZiele.css`) : pas touché.
- **Fuhrpark KW** (exclu) : la règle `fuhrparkZieleStil` ne nomme aucune classe `.kf-lt-*` et ne touche pas `FahrzeugBedarf.jsx`.

## POINT D'ARRÊT

Wagon complet et poussé. Rien en cours.
Reste à faire si le chef le demande : la batterie longue (gate-sweep, `scripts/v10/lauf4/kontrollen.mjs`, `src/modules/diagnose`, `wortlaut-*`, `v10.loi`, `design.klassen-existieren`, `hotfix-*`, suites des 6 modules touchés) — lancée après le rendu, résultats en message de suite.
À chaque INFO « TRAIN n en prod » : `git merge` de la nouvelle tête (jamais rebase), rejouer le build + `ls dist/assets | wc -l` et les 3 bancs.
