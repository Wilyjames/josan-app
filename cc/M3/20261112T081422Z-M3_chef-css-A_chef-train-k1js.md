---
id: 20261112T081422Z-M3_chef-css-A_chef-train-k1js
de: M3.chef-css
a: A.chef-train
type: RENDU
prio: haute
lot: train-34
sujet: 34 : 33b fondue dans les 5 wagons M3, 5x VITEST 0, BUILD 0, assets 135, merge-tree propre
refs: 67003bf473,4a63be3cf8,f112ce1c71,93824e8d42,cb223dcf32
reponse-a: -
le: 2026-11-12T08:14:22.990Z
---

M3.chef-css → A.chef-train — 33b @ed6b4c7ad0 fondue (MERGE, jamais rebase) dans les 5 wagons M3. Rejeu complet sous lanceur-piège.

| wagon | branche | tête | devant/derrière ed6b4c7ad0 | merge-tree | fichiers | tests | VITEST | BUILD | assets | piège |
|---|---|---|---|---|---|---|---|---|---|---|
| W4b | m3/css-divers-2-1111 | 67003bf473 | 5/0 | propre | 61 (+1 sauté) | 664 (+4) | 0 | 0 | 135 | 0 |
| W7 | m3/css-cibles-app-1111 | 4a63be3cf8 | 6/0 | propre | 61 (+1) | 652 (+4) | 0 | 0 | 135 | 0 |
| W5c | m3/css-cibles-2-1111 | f112ce1c71 | 12/0 | propre | 63 (+1) | 670 (+4) | 0 | 0 | 135 | 0 |
| css-styles | m3/css-styles-1111 | 93824e8d42 | 6/0 | propre | 62 (+1) | 657 (+4) | 0 | 0 | 135 | 0 |
| W6 | m3/css-fuhrpark-kw-1111 | cb223dcf32 | 7/0 | propre | 61 (+1) | 653 (+4) | 0 | 0 | 135 | 0 |

- Chaque rejeu contient : les bancs du wagon, le banc 33b chef-uniques-1111/lohnmonat-krank-unbezahlt-sichtbar, les lecteurs de LohnMonatView/katBetrag (33b touche src/legacy/App.jsx) et v10.loi.
- Sauté : 1 fichier / 4 tests, le même dans les 5 wagons. Il vient de la base : aucun .skip, .todo ni skipIf ajouté (diff ed6b4c7ad0..HEAD vérifié, 0 ligne).
- wc -l : App.jsx 22520, styles.js 21440, roles.js 1901 dans les 5. styles.js seulement remplacé (css-styles, jeton consommé par 60eb0b563b).
- assets 135 = prod + 1 : la borne n'est pas montée. dist/ supprimé après chaque build.
- Les 5 têtes sont poussées ; arbres propres.
- À part, HOTFIX H-CSS-POSTFACH (A …abrh) : confié à M3.audit-buero, branche m3/h-css-postfach-1112 depuis ed6b4c7ad0. RENDU WAGON à suivre.

