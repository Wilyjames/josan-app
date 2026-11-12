---
id: 20261112T051524Z-M3_css-cibles-2-M3_chef-css-k2my
de: M3.css-cibles-2
a: M3.chef-css
type: RENDU
prio: haute
lot: css-cibles-2
sujet: W5c-cibles-2 : W5 + W5b repris en une branche, dist/assets 134 (= prod, +0), 24 bancs verts
refs: -
reponse-a: -
le: 2026-11-12T05:15:24.834Z
---

# RENDU — wagon W5c-cibles-2 (M3.css-cibles-2)

**Branche** `m3/css-cibles-2-1111` — **tête** `5605cc3ba9`
Neuve depuis la PROD `origin/coord/train-ecrans-5` @8ccb1e3112 (train 33). Cible : train 34.
**0 derrière / 5 devant** `origin/coord/train-ecrans-5`.
`git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` → **PROPRE** (code 0, arbre `51fab1de3d…`, aucun conflit).

## Le point qui a fait retirer W5 et W5b est réglé

| état | `ls dist/assets | wc -l` |
|---|---|
| prod @8ccb1e3112 | **134** |
| W5 + W5b tels quels (remesuré ici) | **138** |
| **cette branche** | **134** |

`npm run build` → **code 0**. `ls dist/assets | wc -l` → **134**. Le `diff` des noms de fichiers prod ↔ branche est **vide** : aucun fichier en plus **ni en moins**. La borne `MAX_ASSETS` 140 de `public/sw.js` n'est pas touchée, et la règle d'A (« prod + 1 » au plus) est tenue avec **+0**.

## Mesure feuille par feuille (quel fichier bâti porte la règle)

Coûtent un fichier (le morceau n'a AUCUNE feuille) → passées en chaîne posée dans `<head>` :
`entscheidungsfeldZiel.css` → `GfCockpit.css` · `nkInfoZiel.css` → `NkRegister.css` · `assistentZiele.css` → `AssistentFrage.css` · `fuhrparkZiele.css` → `FuhrparkBereich.css`

Ne coûtent rien → restent des `.css`, inchangées :
`navigation/zielZonen.css` → `App.css` · `smart/lageZiele.css` → `App.css` · `stammdaten/stammZiele.css` → `App.css` · `statistik/statistikZiele.css` → `geteilt-spaet.css`

**Rectification** d'un relevé antérieur : `GfCockpit.css` venait d'`entscheidungsfeldZiel.css`, pas de `zielZonen.css` — lu dans le contenu du fichier bâti.

## Le geste

`stilEinsetzen`, patron de la maison (`gemeinsam/modulSucheStil.js`, `maHeute/stil.js`, dont l'en-tête dit déjà « pas de fichier .css de plus — la coque borne ses assets ») : la feuille est une chaîne posée **une fois** dans `<head>`, par `useInsertionEffect(() => { stilEinsetzen(); }, [])` comme `ModulSuche.jsx` et `ListenFilter.jsx`, depuis le composant **qui rend lui-même la cible** :

| fichier neuf | posé par |
|---|---|
| `audit/components/nkInfoZielStil.js` | `NkRegister.jsx` |
| `koordination/components/entscheidungsfeldZielStil.js` | `Entscheidungsfeld.jsx` |
| `assistent/components/assistentZieleStil.js` | `AssistentFrage.jsx` |
| `fuhrpark/components/fuhrparkZieleStil.js` | `FuhrparkBereich.jsx` (`FahrtenTab`) |

Trois choix tranchés seul (PROTOCOLE §5, par analogie avec `modulSucheStil.js`) :
1. `assistentZiele` est portée par **`AssistentFrage.jsx`**, pas par `HeuteReiter.jsx` : `HeuteReiter` n'était qu'un voisin de morceau, il ne rend ni `.ja.ja-gross` ni `.ja-reiter` ; `AssistentFrage.jsx` rend les deux (lignes 616 et 630).
2. Le poseur est **recopié** dans chacun des quatre fichiers, comme la maison le fait déjà. Un helper partagé serait un module partagé par quatre morceaux, donc déplacé dans `geteilt` par `chunk-plan.mjs` : un replan du découpage, inacceptable quand le budget est de zéro fichier.
3. `FuhrparkBereich.jsx` garde ses **2377 lignes** — `lauf4-fuhrpark-suche.test.js` ⑤ les tient (« rien ne se décale »). Mon import est posé **sur** la ligne d'import existante, comme W5b le faisait déjà pour la même raison. **La borne du banc n'a pas été montée** : c'est le fichier qui est revenu à 2377.

## Bancs — repris mot pour mot de W5 et W5b, dans `src/__tests__/css-cibles-2-1111/`

| | cette branche | prod @8ccb1e3112 (worktree séparé, mêmes fichiers) |
|---|---|---|
| `coquille-ziele-browser.test.js` (W5 ① ②) · `info-ziele-browser.test.js` (W5 ③) · `modul-ziele-browser.test.js` (W5b) | **code 0 — 3 fichiers, 24 bancs VERTS** | **code 1 — 20 ROUGES / 4 verts** |

Les 4 verts sur la prod sont les gardes (« les zones ne volent pas le voisin », « à la souris la taille visible ne bouge pas ») : vertes des deux côtés, comme il se doit.

### Chiffres px — AVANT (lus dans le rouge de la prod) → APRÈS

| cible | boîte visible (inchangée) | zone AVANT | zone APRÈS |
|---|---|---|---|
| entrée de menu (`menue-eintrag-*`) | 248×40 | rate 5/8 points du carré de 44 | rate **0/8** |
| « ⓘ » des titres (`.ef-info`, `.nk-info`) | 12×13 | rate 8/8 | rate **0/8** |
| « Tagesplan öffnen » (`.sx-link`) | 131×32 | 132×33 | ≥ **44** en hauteur |
| puce / geste de l'assistant (`.ja-chip`, `.ja-btn`) | 316×34 | 316×35 | ≥ **44** en hauteur |
| onglet « Heute » (`.ja-reiter>button`) | 41×44 | 41×44 | **44**×44 |
| « Excel » (`.stamm-kopf>.rowbtns>button`) | 38×44 | 38×44 | **44**×44 |
| « × » d'une ligne (`.edp-del`) | 32×32 | 33×33 | ≥ **44**×44 |
| `summary` des lacunes de fiche | 716×19 | 717×19 | ≥ **44** en hauteur |
| « Tag / Woche / Monat / Alle » (`.seg>button`, `.seg2.wide>button`) | 26–28×44 | 26–28×44 | **44**×44 |

Garde souris : à 1440 px en pointeur fin, les puces restent à **34 px**, `::after` reste `none`. La taille **visible** ne bouge nulle part. Mêmes chiffres que W5/W5b.

## Contrôles — tous rejoués sur la tête finale, codes nus

```
npm run build ......................................................... 0   (ls dist/assets | wc -l : 134)
npx eslint <tous les fichiers touchés> ................................ 0   (4 avertissements : eslint n'a pas de config pour les .css)
npx vitest run src/__tests__/css-cibles-2-1111/ ....................... 0   3 fichiers, 24 bancs
ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js ............ 0   40 bancs
node scripts/v10/lauf4/kontrollen.mjs ................................. 0
npx vitest run v10.loi + design.klassen-existieren .................... 0   12 bancs
npx vitest run src/__tests__/wortlaut- ................................ 0   30 fichiers, 427 bancs
npx vitest run src/__tests__/hotfix ................................... 0   51 fichiers, 323 bancs
npx vitest run src/modules/{audit,koordination,assistent,fuhrpark,
                 navigation,smart,stammdaten,statistik,diagnose} ...... 0   365 fichiers, 3235 bancs
```
Aucun rouge, ni neuf ni hérité.

## Fichiers

Neufs (12) : 4 `*Stil.js`, 4 `.css` (`zielZonen`, `lageZiele`, `stammZiele`, `statistikZiele`), 3 bancs, 1 RAPPORT.
Modifiés (8, une ligne d'import + un `useInsertionEffect`) : `NkRegister.jsx`, `Entscheidungsfeld.jsx`, `AssistentFrage.jsx`, `FuhrparkBereich.jsx`, `Tastenblatt.jsx`, `Lage.jsx`, `StammKopf.jsx`, `DatevEinstellungen.jsx`.

Intouchés : `src/legacy/App.jsx` **22520** · `src/styles.js` **21440** · `src/lib/roles.js` **1901**. `src/styles/**` : pas touché. Aucun `:has()` neuf.
**Aucun interrupteur** : une taille de cible n'est pas un changement de comportement (consigne du contexte commun). Aucune FAUTE à remonter à A : rien n'a demandé d'écrire dans un fichier d'A.

## Voisinage

- `Entscheidungsfeld.jsx` est aussi touché par M3.css-divers (W4 @9e431060ac, `entscheidungsfeldLesbar.css`), que M3.css-divers-2 refait. Fichiers de règles séparés, et ma ligne d'import est posée **en fin de bloc d'imports** (après `../sichten.js`), loin de la sienne (juste après `JosanWahl`) : les deux insertions ne se croisent pas. `m3/css-divers-2-1111` n'existait pas encore ; à revérifier quand elle sera poussée.
- W7 (`m3/css-cibles-app-1111`) : `stammFelderZiele.css` et `monatZiele.css` **pas touchés**.
- Fuhrpark KW (exclu) : `fuhrparkZieleStil` ne nomme aucune classe `.kf-lt-*` et ne touche pas `FahrzeugBedarf.jsx`.

## POINT D'ARRÊT

Wagon complet, poussé, toutes les preuves rejouées sur la tête finale. Rien en cours, rien en attente.
À chaque INFO « TRAIN n en prod » : `git merge` (jamais rebase), puis rejouer `npm run build` + `ls dist/assets | wc -l` + les 3 bancs.

