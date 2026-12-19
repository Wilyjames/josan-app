# PROD-MAECHT — Terrain MA (« Heute ») plante en prod si deux clés sont AN (I150b, compte 2, 19.12.2026)

Méthode : lecture et mesure seulement, aucun accès à la prod réelle ni à une base.

**Prod = 0cfa530676** (HOTFIX V2 Lage `fix:v2_lage_null_1219`, sur 3da90656fb).

## 1. Le correctif est-il en prod ? NON

- `git merge-base --is-ancestor 37181e7807 0cfa530676` donne **faux**.
- `git cherry -v 0cfa530676 37181e7807` donne `+ 37181e7807…` : aucun équivalent par patch-id.
- Le code de la prod garde les deux lignes fautives de `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` :
  - l.53 : `if (!sicht) return null;`, sans garde `meldungen` ;
  - l.115 : `}), [w0, w1, …]` sans `.daten`. MaEcht passe donc l'enveloppe `{ daten, echt, grund }` de `datenWahl` à la carte.
- Entre 3da90656fb et 0cfa530676, rien ne change sous `terrain/`.

## 2. Les clés sont-elles AN en prod ? AUS au dernier relevé ; état actuel inconnaissable depuis le dépôt

Le plantage demande **les deux** clés AN :
- `concept:v2_ecran_terrain_1217`, qui monte `v2TerrainHeld` ;
- `concept:v2_echte_daten_1217`, qui fait rendre `MaEcht`.

Ce que dit le dépôt :
- `docs/v2-1216/registre/read_from.json` (relevé `public.app_config read_from` du 18.12 à 15:40) : `prod["concept:v2_echte_daten_1217"] = null`, donc absente, donc AUS ; staging aussi `null`.
- `scripts/visuel-v2-1219/pakete.mjs` (sur 0cfa530676) liste `echte_daten` et `ecran_terrain` parmi les clés « lues par le code de PROD… **encore AUS au relevé 02:20** » (19.12).
- Le paquet S23, prévu pour passer en prod, est allumé en staging « **sans echte_daten ni terrain** ».
- Les défauts du code : clé absente = AUS (`docs/schalter/concept-v2-echte-daten-1217.md`).
- Aucun commit ni document postérieur (`git log --all --since 19.12 02:00`) ne note l'allumage en prod de l'une ou l'autre.

**Conclusion** : AUS au dernier relevé connu. L'état réel en ce moment ne peut pas se lire dans le dépôt, il faut lire `read_from` en prod (C1). Tant que les deux clés restent AUS, les utilisateurs ne voient rien. Le danger est l'allumage : P1/P2 de `pakete.mjs` les allument **ensemble**.

## 3. Reproduction dans Chromium

Banc : `src/modules/v2/ansicht/terrain/__tests__/prod-maecht-1219-chromium.test.jsx`.
- Il monte le vrai `v2TerrainHeld(<Heute de l'hôte>)` pour un profil Mitarbeiter inventé, à 390 en tactile.
- Toutes les requêtes sont interrompues.
- La porte A61 n'existe pas sur 0cfa530676 (`kern/appTor.js` absent). Sur la pose, V2TerrainMa ne l'utilise pas. Rien à remplir.

Chaque banc est lancé seul, avec `--maxWorkers=1` ; UTC = Berlin partout.

| Code | prod-maecht (scène) | ma-echt-1218 |
|---|---|---|
| **0cfa530676 (prod)** | **1/2 ROUGE** : `pageerror` « Cannot read properties of undefined (reading 'length') », React démonte tout (écran blanc) ; contrôle (AUS, terrain seul, echte_daten seule) vert | 2/4 rouge |
| 0cfa530676 + **37181e7807** | **2/2** | **4/4** |
| pose d3a0217aac (cette branche) | 2/2 | — |

Sur 0cfa530676 + 37181e7807, les bancs voisins sont verts en UTC et en Berlin : am-datum-1219 9/9, terrain-1218 24/24, terrain-1218-chromium 4/4.

## 4. BESOIN COMPTE 1 — URGENT (avant tout allumage de echte_daten + terrain en prod)

**Hotfix = `37181e7807ab90bb43613ab328d01fca84a2a96f`** (REPRISE, « V2-TERRAIN MaEcht : … `.daten` + garde nicht gelesen ; banc ma-echt-1218 »).

- `git cherry-pick 37181e7807` sur 0cfa530676 est **net**, sans conflit. Il touche 2 fichiers : `V2TerrainMa.jsx` (2 lignes complétées, 0 ajoutée) et le banc `ma-echt-1218.test.jsx`.
- Avec les clés AUS, l'app reste identique : `v2TerrainHeld` rend l'élément de l'hôte tel quel, et la garde n'agit qu'en MaEcht.
- À joindre au hotfix : le banc de cette branche, qui doit passer de rouge à vert.
- Si le hotfix ne peut pas partir avant : ne pas allumer `concept:v2_echte_daten_1217` tant que `concept:v2_ecran_terrain_1217` est AN, ou l'inverse.
