# RAPPORT a/l-pdf-1111 — A.l-pdf (export PDF / Excel / dokument)

Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).
Fichiers du poste : `src/lib/export/{pdf,winansi,brand,dokument,excel}.js` et leurs bancs.

## Fait
### P048-3 — libellé d'une Kennzahl sous son chiffre, mot coupé (`src/lib/export/pdf.js`, `zeichneKpis`)
- Défaut : huit Kennzahlen sur une rangée (Dokumentation, paysage, tuile ~86 pt) : la 2e ligne du libellé tombait dans la hauteur du chiffre (« BUCH » sous le « 37 ») et jsPDF coupait au caractère un mot plus large que la tuile (« PFLICHTDOKUMENT » / « E FEHLEND »).
- Correction : `kpiMasse` mesure avant de dessiner (même police, `splitTextToSize`) : corps de 6,5 pt réduit par pas de 0,5 jusqu'à 4,5 pt tant qu'un mot ne tient pas entier ; `extra = (lignes−1)·fs·1,15` ; tuile `52 + extra`, chiffre `y+33+extra`, sub `y+45+extra` ; le saut de page de la rangée prend `66 + extra`. Une rangée sans repli sort au point près comme avant (extra = 0).
- Pourquoi (Wortlaut) : la pièce PDF de la Dokumentation part à la Geschäftsführung ; un libellé illisible sur une pièce officielle est une faute de fonction, pas de goût. Aucune réduction de droit, aucun calcul changé : pas d'interrupteur.
- Banc : `src/lib/export/__tests__/p048-3-pdf-kpi-beschriftung.test.js` (reprise du banc `.rouge` de `origin/a/parcours-048-1111`, posé dans mon dossier, imports adaptés, bornes inchangées). ROUGE avant (2/2 échouent), VERT après (2/2).

## Bancs joués (codes nus)
| Banc | Code |
|---|---|
| `npx vitest run src/lib/export/__tests__/p048-3-pdf-kpi-beschriftung.test.js` | 0 (2 tests) |
| `npx vitest run src/lib/export` | 0 (4 fichiers, 16 tests) |
| les 21 bancs de `git grep -l -E "export/(pdf|winansi|brand|dokument|excel)" -- src` | 0 (21 fichiers, 343 tests) |
| `npx eslint` sur les 2 fichiers touchés | 0 |
| `npm run build` | 0 |

## Migrations
Aucune.

## POINT D'ARRÊT
P048-3 rendue. Suite : revue en profondeur de pdf/winansi/brand/dokument/excel (signes hors WinAnsi, pagination et débordements, noms de fichiers, lenteur d'un gros export mesurée, double clic sur « Exportieren »), un banc par faute.
