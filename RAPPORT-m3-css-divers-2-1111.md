# RAPPORT — M3.css-divers-2 · wagon W4b-divers-2

Branche `m3/css-divers-2-1111`, neuve depuis la PROD ACTUELLE `origin/coord/train-ecrans-5 @8ccb1e3112` (train 33). Cible : train 34.

## Le poste

Le wagon **W4** (`m3/css-divers-1111 @9e431060ac`) est sorti du 33a : build ROUGE.
`k4-asset-grenze` comptait **142** fichiers dans `dist/assets` pour `MAX_ASSETS 140`
(`public/sw.js:38` ; prod 33 = 134). Cause : ses **huit** feuilles `.css` de module,
importées par des composants chargés à part, faisaient **sept morceaux CSS de plus**
(DiagnoseView, DispoTeamLeiste, GfCockpit, KatalogSchirm, LnManagementView,
VerlaufView, VerwaltungBereich).

Ce wagon reprend **les mêmes règles CSS** et **les mêmes chiffres**, **sans aucun
fichier de plus** dans `dist/assets`.

## Le correctif — voie (a) : une seule feuille-texte, aucun fichier d'asset

`src/modules/gemeinsam/diversLesbarStil.js` (NEUF) — les douze règles des huit
feuilles du W4, en **un seul texte**, posé une fois dans `<head>` par
`stilEinsetzen` (patron de `modules/gemeinsam/modulSucheStil.js` et de
`modules/maHeute/stil.js`). Un fichier `.js` n'émet aucun asset : il entre dans le
morceau de son seul importeur.

Appelée depuis **un endroit déjà chargé** : `src/modules/dispoteam/components/DispoTeamLeiste.jsx`,
que la coque monte à CHAQUE écran de bureau (`src/legacy/App.jsx:5719`) et que le plan
des morceaux garde dans la coquille de démarrage (`scripts/lib/chunk-plan.mjs`,
`HUELLE_DAZU`). L'appel est dans le CORPS du composant, **avant** son `return null`
(la barre ne s'affiche que dans la Kommunikation-Zentrale, mais son corps s'exécute
partout), donc **pendant le rendu, après `<AppStil/>`** (`App.jsx:3079`, qui pose
`<style id="josan-app-stil">`) : à spécificité égale, cette feuille l'emporte —
exactement la place qu'avait une feuille de module chargée avec son écran
(le constat d'ordre de cascade d'`App.jsx:388`).

`src/components/KpiKachel.jsx` — le seul changement JS du W4, repris tel quel :
l'or clair `C.prim` n'a que 2,36:1 sur blanc pour le chiffre ; comme la Kpi
d'App.jsx, le chiffre et l'icône prennent l'or profond `C.primDeep`, le liseré
garde `C.prim`.

Jetons seulement (`--tx-muted`, `--akzent-tx`, `--hd-nacht-1`) : le clair et le
sombre suivent `:root`. Aucune couleur en dur, **aucun `:has()`**, aucune classe
neuve. Ni `src/styles.js`, ni `src/styles/**`, ni `src/legacy/App.jsx` ne sont
touchés. Le patch FAUTE du W4 (`m3-css-divers/FAUTE-css-divers.patch`, qui attend
un jeton de A) **n'est pas** repris : il suit son chef.

## Les huit défauts, avant → après

| # | Écran | Défaut | Avant | Après (seuil) |
|---|---|---|---|---|
| ① | diagnose | libellés des mini-cartes qui débordent (768 px) | **+11 px** | **0 px** (≤ 0) |
| ② | dispoteam | « Team online » qui déborde (320 px) | **+24 px** | **0 px** (≤ 0) |
| ③ | durchführung | tiret « — » d'un écart vide | **2,64:1** clair · **3,86:1** sombre | **≥ 4,5:1** |
| ④ | koordination (G3) | « ⓘ » d'un titre d'Entscheidungsfeld, sombre | **3,05:1** | **≥ 4,5:1** |
| ⑤ | ln | période d'une carte, sombre | **2,99:1** | **≥ 4,5:1** |
| ⑤ | ln | compteur du bereich ACTIF, sombre | **1,53:1** | **≥ 4,5:1** |
| ⑥ | smart (G3) | marques / avis / porteurs du catalogue | **2,58:1** clair · **3,98:1** sombre | **≥ 4,5:1** |
| ⑦ | verlauf | flèche « → » d'un changement | **2,36:1** | **≥ 4,5:1** |
| ⑦ | verlauf | heure « JJ.MM.AAAA, hh:mm » qui déborde (320 px) | **+3 px** | **0 px** (≤ 0) |
| ⑧ | verwaltung | icône d'une liste vide | **1,94:1** clair · **2,90:1** sombre | **≥ 3:1** |
| — | KpiKachel | chiffre d'une Kpi en or (écran LN) | **2,36:1** | **≥ 3:1** (grand texte) |

## Les preuves

Le banc du W4, repris dans `src/__tests__/css-divers-2-1111/css-divers-browser.test.js`
(Chromium + vite, monde `?dev=dispo&welt=komm`, réseau bloqué hors 127.0.0.1) —
mêmes sélecteurs, mêmes seuils, mêmes chiffres.

```
AVANT, sur la tête prod @8ccb1e3112 (worktree) :  13 failed | 2 passed (15)   code 1
APRÈS, sur m3/css-divers-2-1111 :                 15 passed (15)              code 0
```

```
npm run build                      code 0
ls dist/assets | wc -l             134        (prod 134 ; MAX_ASSETS 140)
eslint (fichiers du wagon)         code 0
```

Rejeux (codes nus) :

| Banc | Code | Détail |
|---|---|---|
| `src/__tests__/css-divers-2-1111/` | 0 | 15 passed (15) |
| `src/modules/dispoteam`, `src/components`, `src/modules/diagnose` | 1 | 997 passed, **1 failed** — `dispoteam/__tests__/p047-team-schirm-browser.test.js` ① : **DÉJÀ ROUGE EN PROD** (rejoué sur @8ccb1e3112 : même `TimeoutError: page.waitForSelector 30000ms`). Pas de mon fait. |
| `src/modules/verlauf ln smart koordination durchfuehrung verwaltung gemeinsam` | 0 | 4585 passed (426 fichiers) |
| `ERZEUGEN=1 … gate-sweep.test.js` | 0 | 40 passed (aucun drehbuch/BEWEIS repris) |
| `node scripts/v10/lauf4/kontrollen.mjs` | 0 | — |
| `src/__tests__/wortlaut-*`, `v10.*`, `design.*` (dont `design.klassen-existieren`), `audit2-perf`, `lenteur-0611` | 0 | 1508 passed (113 fichiers) |
| `src/__tests__/hotfix-*`, `k4-chunk-plan`, `r35-chunk-gruppen` | 0 | 307 passed (51 fichiers) |

## Fichiers

| Fichier | État |
|---|---|
| `src/modules/gemeinsam/diversLesbarStil.js` | NEUF (91 lignes) |
| `src/modules/dispoteam/components/DispoTeamLeiste.jsx` | +10 lignes (import + appel) |
| `src/components/KpiKachel.jsx` | +5 / −2 |
| `src/__tests__/css-divers-2-1111/css-divers-browser.test.js` | NEUF (162 lignes) |

Fichiers du compte A, **inchangés** : `src/legacy/App.jsx` **22520**,
`src/styles.js` **21440**, `src/lib/roles.js` **1901**.

Propriété vérifiée (`git diff origin/coord/train-ecrans-5...<branche>` sur toutes les
branches `a/*`, `m1/*`, `m2/*`, `m3/*`) : `DispoTeamLeiste.jsx` et `KpiKachel.jsx` ne
sont touchés par **aucun** poste vivant (seul le W4 mort les portait).
**`Entscheidungsfeld.jsx` n'est PAS touché** : il est pris par le poste vivant
`m3/css-cibles-1111` (W5 ③, qui y ajoute `entscheidungsfeldZiel.css`) — la règle ④ du
wagon passe par la feuille-texte, sans toucher le fichier. **Constat pour le chef :**
`m3/css-cibles-1111` ajoute une feuille `.css` de module de plus ; sur un `dist/assets`
à 134 pour `MAX_ASSETS 140`, chaque wagon qui fait de même rapproche la borne.

## Train

```
branche     m3/css-divers-2-1111
tête        ab31fc1781d33b15d01b11cb7eeeb7c242db92f0
base        8ccb1e3112  (origin/coord/train-ecrans-5, train 33)
devant 1 · derrière 0
git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD
  → b1ac2e17db8e1f34f69b99dc911be3c344f7d3ea   PROPRE (aucun conflit)
```

## POINT D'ARRÊT (07:58Z, 12.11) — passation à M2 (M3 …exzu), écrit par M3.chef-css

- Fait : W4b fondu par MERGE (jamais de rebase) sur la 33a @bcf6e6d236 ; merge-tree propre ; tête de cette passe : voir le commit qui porte ce texte (code vérifié à @09576e46d4).
- Bancs du wagon + LECTEURS (8) (grep) + v10.loi + wortlaut-*, par vitest sous lanceur-piège (env -u des VITE_SUPABASE_*, tentatives sortantes : 0) : Tests 824 passed (824), code 0. Build (adresses factices) code 0, dist/assets 135.
- Annoncé à A.chef-train (bus …57bo / …1qds). En attente : verdict au montage du 34.
- Prochaine étape : aucune côté M3 ; à un « TRAIN 34 en prod » : rien à faire si le wagon est monté, sinon merge de la nouvelle prod (jamais rebase) et rejeu.
- Rouges : aucun.

## POINT D'ARRÊT

Wagon **complet et rendu**. Rien en cours.
À une INFO « TRAIN n en prod » : `git merge` de la nouvelle tête (jamais rebase),
puis rejouer le banc du wagon, `npm run build` et `ls dist/assets | wc -l`.
