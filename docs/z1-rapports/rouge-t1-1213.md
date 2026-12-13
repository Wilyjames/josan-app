# Rouge t1 (13.12.2026) — tranche 1 sur 8 de la suite complète

Liste : `git ls-tree -r --name-only 60650ad04d | grep -E '\.test\.(js|jsx|mjs|ts|tsx)$' | grep -v browser | sort | split -n l/8` → `sh_01`, **1372 fichiers**.
Bancs lancés par lots de 50 : `TZ=UTC` puis `TZ=Europe/Berlin`, avec `--exclude '**/*-browser.test.*' --exclude '**/browser/**'`.

## Verdict

**Tranche 1 verte sur la candidate `c3f1920597`, en UTC et à Berlin.** Aucun rouge ne reste.

## Compteurs

| Passage | Arbre | UTC | Berlin |
|---|---|---|---|
| 1er passage complet | `f8a23b79e8` (fusion) | 11484 verts, 11 rouges, 220 sautés, 9 fichiers rouges | (fusion en cours) |
| Passage complet | `48d55d3d5d` (rouge-t1) | 11660 verts, 5 rouges, 50 sautés | 11669 verts, 5 rouges, 41 sautés |
| Passage complet | `087661f800` (candidate) | 11643 verts, 6 rouges, 66 sautés, 8 fichiers | **11673 verts, 1 rouge, 41 sautés** |
| 8 rouges rejoués seuls | `c3f1920597` (candidate) | 8/8 fichiers verts | 8/8 fichiers verts |
| 109 bancs touchés depuis `087661f800` (fichiers changés + bancs qui lisent toutes les sources) | `c3f1920597` | **1371 / 1371** | **1371 / 1371** |

Le passage UTC sur `087661f800` a été fait pendant que je lançais aussi `lauf4` à côté. Le noyau a tué un processus faute de mémoire, d'où les rouges « charge » ci-dessous. Les 6 rouges de charge sont verts dans le passage Berlin et verts quand on les lance seuls dans les deux fuseaux.

## Rouges trouvés, leur cause, la correction

| Banc | Cause réelle | Correction (fichier:ligne) | sha |
|---|---|---|---|
| `lauf4/banc-last`, `lauf4/banc-spielen` | Le joueur exige le fuseau de Berlin (`scripts/v10/lauf4/banc/spieler.mjs`, `zeitzonePruefen`) ; sous `TZ=UTC`, le banc tombait sur ce refus | import de `_berlin.js` en première ligne, et rendu du fuseau en `afterAll` (`banc-last.test.js:1`, `banc-spielen.test.js:1`) ; sur la candidate, même chose avec `_tz-berlin.js` de HF4 | `6c162613a5` ; candidate `e86aebb913` |
| `lauf4/kontrollen` ①⑦ | Les citations de lignes du générateur étaient décalées : une ligne ajoutée dans `LeitstandBelege.jsx`, puis l'import de t3 (`3acba9ec10`) et le bloc J2 dans `bestaetigung/repository.js` | `kontrolle.json` régénérés ; `scripts/v10/lauf4/kontrollen.mjs` : 58 citations recalées sur les vrais hunks | `83c5fe3c5a`, `f12b29b9fd` (candidate : recalage de t4 `03a3522583`) |
| `lauf4/leser-anker-poser` ⑬ | `ANKER-APP-A-POSER.md` en retard sur le code | régénéré | `dd046f71a6` |
| `lauf4/liens` ⑦⑧ | registres `LIENS-LAUF-4.json` / `LIENS-PLAN.json` en retard sur le code (déjà rouge en prod) | régénérés (`liens.mjs`, `liens.mjs --plan`) | `eae089a9bf`, `7d9146c040`, `b280feaece` ; candidate `f42a0b6030` |
| `lot-d-feld-merge/feld-merge-klassen-104000` ①②③, `m2-audit-serveur/aus-06-08` (AUS-08, werksreset 23514) | tables `zwilling_*` sans classe dans `tabellen_klassen` | j'avais d'abord écrit ma propre migration ; c'était un **doublon** de t4, retiré par `git rm` (`7189ea1496`) ; la migration de t4 `20261213114400` est reprise (cherry-pick), puis celle de la fusion N5 `20261213500610` | `4183740baf`, merge `d11a94e64a` |
| `m2-t12/t12-etat-cible` | `docs/schalter/ETAT-CIBLE.json` ne couvrait pas toutes les gardes lues par les migrations | 17 entrées ajoutées, `null` = AUS, aucune clé allumée | `fe7d1f9ac1`, `a7430e12b1`, `b44810eeb2`, `d6b3660ebb` |
| `lot-f-lesen-1111/dokumente-seit` ① GEWINN | La mesure comptait le coût du banc (5 requêtes par `W.rpc`, environ 2,6 ms), du même ordre que le temps mesuré | la mesure porte sur la fonction seule (`fnMedian`) ; seuils ×3/×2 et `expect` inchangés, réécriture **déclarée** comme pour `44888a841f` ; encore rouge 7/7 sans la migration (`LOTF_OHNE=1`) | `48d55d3d5d` |
| `interaktion.invalidation-clefs` (n°39) | `useBestaetigungRisiko.js` lisait `state:conf2` sous une clé que personne n'invalide : le risque ne se mettait à jour qu'au balayage des 15 s | `src/modules/zwillingRegler/verhalten/useBestaetigungRisiko.js:14` : clé `["bestaetigung", tag, "zwilling-risiko-conf2"]`, racine que chaque écriture de `conf2` invalide déjà. Sur la candidate, Z1 a régénéré `echtzeitKarte.js` à cause de ce changement | `a30b077a63` |
| `lot-h/pglite-modell` ①② (Berlin seulement, 3/3 quand on le lance seul) | **Défaut de l'outillage des bancs.** PGlite écrit le fuseau dans la configuration de la base qu'il crée, et l'image modèle en cache le gardait. Une image fabriquée sous UTC, servie à Berlin, donnait une base en `Etc/GMT0` (au lieu de `Etc/GMT-1`). Les bancs PGlite « Berlin » tournaient donc parfois en UTC côté base | `src/__tests__/_pglite-modell.js` (`modellZone`, `zeigerKurz`, `kettenStart`, registre) et `_pglite-modell-bau.mjs` (pointeur, verrou, nettoyage) : une image par fuseau | `ac3cc9cf57` |
| `lauf4/heritage` ⑤ | lignes d'héritage des bancs `n1-reseau-1213` manquantes | déjà réglé par la fusion `095a96c556` | — |
| `m10-t45` ×4, `l-storage off-c-01` ③, `m13 zwei-tote-important-chromium`, `lot-f datei-kopf` ④, `m2-ketten ketten-einmal-vorher` ③ | **Charge seule** (mesures de temps et manque de mémoire) | aucune : verts seuls 3/3 dans chaque fuseau, et verts dans les passages non chargés | — |

## Ce qui reste rouge

Rien dans la tranche 1.

Hors de ma liste, vus en passant (signalés à Z1, pas corrigés ici) :
- `audit-knopf-ohne-grund` (tranche sh_00) : des boutons premium du Regler étaient désactivés sans dire pourquoi. Corrigé depuis par Z1 sur la candidate (`a75371d610`).
- `t01-arbeitsunfall-pglite` (sh_04) et `tagesbericht/vertretung-pglite` (sh_07) : rouges dans le rejeu des voisins du 13.12 matin.

## Règles tenues

- Rien de touché sous `src/modules/lohn/**`, `src/lib/lohn*.js`, `lohn.js`, `lohnsaetze.js`, `AbwesenheitenView.jsx` ; aucun calcul de paie changé.
- `src/App.jsx` et `AssistentFrage.jsx` non touchés. Aucune clé interdite allumée ; les entrées ETAT-CIBLE valent `null` (AUS).
- Aucun banc sauté, désactivé ou affaibli. La seule mesure réécrite (lot-f) est déclarée, et ses seuils ne changent pas.
- Pas de PR, pas de force-push, pas de rebase. Je n'ai poussé que sur `z1/rouge-t1-1213`. Les commits faits pour la candidate (`34c6190ab2`, `f42a0b6030`, `e86aebb913`) y sont joignables par des fusions `-s ours`, qui ne changent pas l'arbre de la branche.

## À retenir pour la suite

Chaque nouvelle tête de fusion rend périmés les artefacts LAUF-4 (kontrollen, ancres, liens, plan) et `ETAT-CIBLE.json`. Celui qui fusionne doit les régénérer avec les outils, sur l'arbre final.
