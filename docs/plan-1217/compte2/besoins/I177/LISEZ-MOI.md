# I177 · A — c2-zugang-1219-chromium prouvé SANS PAIE (19.12.2026, 09:4xZ)

**Résultat : PROUVÉ.** `21 passés + 1 expected fail (22)`, en UTC et en Europe/Berlin.
`[wache] 343 lectures, 0 paie` · `[paie-hors-scene] 10 remplacés, 0 chargés`. `grep 'failed|skipped'` : vide.

## Montage (worktree jetable, non poussé)
- Base : `reprise/c2-seul-zugang-daumen-1219` @ 05f065336b (clé `fix:v2_daumen_ziel_1219` AUS + fiche).
- `git apply docs/plan-1217/compte2/besoins/I154p/daumen/01-teile-v2stil-daumen.patch` (Teile.jsx V2Stil, garde warum-1218 ⑥, banc daumen-v2stil-an).
- `git apply` du patch I163i `01-chromium-paie-hors-scene.patch` (origin/reprise/c2-seul-rolldown-paie-1219 @ 82a63e2866) sur `mod-gemeinsam-1111/_chromium.js`.
- Surveillant : `paie-garde.mjs` + `paie-garde.wache.mjs` tirés de `origin/reprise/c-paie-scripts-1219` dans le scratch, non committés.
- Lancement : `TZ=… PAIE_ZAEHLER=1 node --import $SCRATCH/wache/paie-garde.wache.mjs node_modules/.bin/vitest run src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx --maxWorkers=1`. Clé AN par la carte du banc.

## Une modification du banc (seul fichier source de cette branche)
Premier essai : la wache **refuse** côté vitest, avant tout assemblage : « garde de paie : lecture refusée (lohn.js) »,
chemin `styles/qualitaet.js` → `styles/refonte/index.js` → `styles/refonte/lohn.js` (0 test joué). C'est la réserve d'I163i.
Remède I163h, ajouté en tête du banc :
`vi.mock("../../../../styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }))`.
La feuille de paie n'est plus lue ; la scène Chromium passe, elle, par le greffon `paieHorsScene`.

| | UTC | Europe/Berlin |
|---|---|---|
| sans le vi.mock | rouge : lecture refusée (lohn.js), 0 test | idem |
| avec le vi.mock | **21 + 1 expected fail** · wache 0 paie · 0 chargés | **21 + 1 expected fail** · wache 0 paie · 0 chargés |

## Réserves
- Le vert suppose les patches C1 **I154p** (Teile.jsx) et **I163i** (_chromium.js) posés. Sans I154p : 8/22 rouges (préexistants, cibles < 2.75rem).
- Aucun fichier de paie ouvert, lu ni lancé. Aucun fichier épinglé ni zone interdite touché.

## I177b — fusion de la tête 3bacf4b2ad (COORD2)
- Fusion sans réécriture. 2bis = tête 85 + `fix:v2_daumen_ziel_1219` = 86. fichenIndex et schalterManifest régénérés par leurs scripts, sous wache (0 paie).
- Carte du banc : les deux intentions sont gardées, `concept:v2_zugang_c1_1219` (I163f) et `fix:v2_daumen_ziel_1219` (I154p), toutes deux AN.
- **Défaut de la tête :** le banc ne compilait plus (PARSE_ERROR, ligne 29). Un commentaire d'I163f, placé dans le gabarit `BUEHNE`, contenait des backticks autour de lage, et ils fermaient le gabarit. Ils sont remplacés par « lage » (seul changement).
- Rejoué sous wache, patches I154p et I163i reposés dans le worktree sans commit : **21 passés + 1 expected fail**, UTC et Berlin, `[wache] 343 lectures, 0 paie`, `10 remplacés, 0 chargés`. c2-cles-2bis 188/188, daumen-ziel-aus-octet 3/3, daumen-v2stil-an 1/1 (UTC+Berlin, 0 paie).
