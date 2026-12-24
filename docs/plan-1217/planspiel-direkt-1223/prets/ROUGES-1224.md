# ROUGES-1224 · quatorze fichiers rouges en production, trouvés par S1

Joués sur la production h139 (26e20f8439e), 24.12.2026 : 14 fichiers rouges, 14 essais rouges (la même liste que sur b57acb64781). Ce sont ceux que j'ai croisés en testant la bande de Josan ; je n'ai pas joué toute la suite sur cette version.

**Cause A** : 2514f7a68e5 (Lohn mit dem Zwilling, h108) a changé des lignes de `src/legacy/App.jsx` (l'import de `monatWunsch1223.js`, l'onglet de départ « zeit ») sans les nommer dans les listes de compléments. Rien n'est faux pour le Chef. Remède : nommer ces lignes. Z2 dit que 534ebbaf9db règle déjà warum-1218 et ecrans-echt-1218 : à rejouer d'abord avec lui.
**Cause B** : l'essai lance un autre navigateur (headless shell) que celui de la machine. Pas un défaut de l'app.

| Fichier | Essais rouges | Cause |
|---|---|---|
| src/__tests__/c2-reiter-emoji-1222/komplemente-1222.test.js | 2 | A |
| src/lib/__tests__/ma-karten-1222.test.jsx | 1 | A |
| src/lib/__tests__/neu-unten-1221.test.jsx | 1 | A |
| src/lib/__tests__/reiter-ohne-emoji-1222.test.js | 1 | A |
| src/lib/__tests__/titel-normal-ma-1222.test.js | 1 | A |
| src/modules/todo/__tests__/tb-ersatz-bericht-tag.test.jsx | 1 | A |
| src/modules/v2/anschluss/__tests__/ecrans-echt-1218.test.jsx | 1 | A |
| src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx | 1 | A |
| src/modules/v2/ansicht/dossierwarum/__tests__/dossier-warum-1219.test.jsx | 1 | A |
| src/modules/v2/ansicht/maoptionen/__tests__/ma-optionen-1219.test.jsx | 1 | A |
| src/modules/v2/ansicht/mz/__tests__/mz-1218.test.jsx | 1 | A |
| src/modules/v2/ansicht/terrain/__tests__/terrain-1218.test.jsx | 1 | A |
| src/modules/v2/ansicht/warum/__tests__/warum-1218.test.jsx | 1 | A |
| src/modules/zwillingNeu/kern/__tests__/zeigen.test.js | ne démarre pas (19 essais sautés) | B |

**À part**, vu avant sur ma branche : `ablaeufe-v2-1216.test.js` ; la ligne citée `zwillingRegler/leitstand/laden.js:297` est vide depuis 48739a28184. Et `integration-josan-reiter-1213-browser.test.jsx` : cause B.

## Réglé, 10:25 : c4/rouges-app-1224 @ 1f0a59207b9, sur h172
- Les quatorze fichiers du tableau sont verts, avec les quatre autres qui lisent les mêmes listes : 337 essais sur 337, à Berlin.
- Repris de Z4 (534ebbaf9db) : les trois lignes de la liste d'App.jsx. En plus : la réunion 6691e343501 est nommée, relue, aucune ligne d'App.jsx qui ne soit chez l'un des deux parents.
- `signale.test.js` : rouge parce qu'une migration Lohn de plus existe (20261224000600). Elle ne touche pas ce que l'essai regarde. Comptée, vert.

**Reste rouge : `ablaeufe-v2-1216.test.js`** (trois essais). Les registres des Abläufe ne suivent plus le code : des lignes ont bougé, et le scan voit un geste nouveau. Les refaire touche aussi `katalog1217` et d'autres fichiers générés. C'est à faire une fois, sur la tête réunie, comme dans 26aece06856. L'app n'est pas touchée.
