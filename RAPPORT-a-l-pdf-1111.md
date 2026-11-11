# RAPPORT a/l-pdf-1111 — A.l-pdf (export PDF / Excel / dokument)

Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).
Fichiers du poste : `src/lib/export/{pdf,winansi,brand,dokument,excel}.js` et leurs bancs.

## Fait
### P048-3 — libellé d'une Kennzahl sous son chiffre, mot coupé (`src/lib/export/pdf.js`, `zeichneKpis`)
- Défaut : huit Kennzahlen sur une rangée (Dokumentation, paysage, tuile ~86 pt) : la 2e ligne du libellé tombait dans la hauteur du chiffre (« BUCH » sous le « 37 ») et jsPDF coupait au caractère un mot plus large que la tuile (« PFLICHTDOKUMENT » / « E FEHLEND »).
- Correction : `kpiMasse` mesure avant de dessiner (même police, `splitTextToSize`) : corps de 6,5 pt réduit par pas de 0,5 jusqu'à 4,5 pt tant qu'un mot ne tient pas entier ; `extra = (lignes−1)·fs·1,15` ; tuile `52 + extra`, chiffre `y+33+extra`, sub `y+45+extra` ; le saut de page de la rangée prend `66 + extra`. Une rangée sans repli sort au point près comme avant (extra = 0).
- Pourquoi (Wortlaut) : la pièce PDF de la Dokumentation part à la Geschäftsführung ; un libellé illisible sur une pièce officielle est une faute de fonction, pas de goût. Aucune réduction de droit, aucun calcul changé : pas d'interrupteur.
- Banc : `src/lib/export/__tests__/p048-3-pdf-kpi-beschriftung.test.js` (reprise du banc `.rouge` de `origin/a/parcours-048-1111`, posé dans mon dossier, imports adaptés, bornes inchangées). ROUGE avant (2/2 échouent), VERT après (2/2).

### Wagon 2 — revue en profondeur de pdf / winansi / brand / excel (11.11)
Chaque faute a été MESURÉE sur une vraie pièce relue par pdfjs (ou un vrai classeur relu par ExcelJS), puis son banc écrit ROUGE sur la version d'avant, VERT après.

| # | Faute (mesure avant) | Fichier | Correction | Banc |
|---|---|---|---|---|
| R1 | Titre long du bandeau : posé à droite sans mesure, sort de la feuille (x = −8) et passe sur la marque ; le sous-titre aussi | pdf.js `rahmen` | `einzeilig` : corps 13→8 pt (9→6,5 pour le sous-titre) dans la place à droite de la marque, puis coupe « … » | `r1111-pdf-kopfband-titel.test.js` |
| R2 | Titre d'Abschnitt replié : n'avance que d'une ligne, le sous-titre et le paragraphe suivant sont écrits par-dessus ; titre de table / de grille d'images sans largeur, file au bord (x 40→595) | pdf.js | repli mesuré (`splitTextToSize`), y descend d'autant ; `blockTitel` replie dans les marges | `r1111-pdf-abschnitt-umbruch.test.js` |
| R3 | `text` / `absatz` / Hinweis plus haut qu'une page : posé d'un bloc, descend sur le pied puis sous le bord (lignes perdues, y min = 8) | pdf.js `zeilenSeiten` | réparti ligne à ligne sur les pages ; un bloc qui tient sur une page passe toujours ENTIER à la suivante | `r1111-pdf-langer-text.test.js` |
| R4 | Chiffre d'une Kennzahl plus large que la tuile (« 123.456,78 € » sur 8 tuiles) : replié « 123.456,7 » / « 8 € » sur le `sub` | pdf.js `zeichneKpis` | `einzeilig` 15→7 pt (sub 7→5) | `r1111-pdf-kpi-wert.test.js` |
| R5 | Poids : pages non compressées | pdf.js | `compress: true` | `r1111-pdf-groesse.test.js` |
| R6 | Pictogrammes et signes invisibles : « ⚠️ Achtung » → « ?? Achtung », « 👷‍♂️ Kolonne » → « ???? Kolonne », « Gleis\u200Bbau » → « Gleis?bau » | winansi.js | signes invisibles tombent ; pictogramme sans forme ASCII tombe (sauf s'il est tout le texte : « ? ») ; ⚠ ✅ ❌ ➜ et espaces typographiques ont une forme ASCII ; la règle R34 des lettres ne bouge pas | `r1111-winansi-emoji.test.js` |
| R7 | `exDatum(null)` → « 01.01.1970 » ; `exDatum("2026-07-18")` → « 17.07.2026 » sur un poste à l'ouest d'UTC ; `exEuro(-0.004)` → « -0,00 € », `exZahl(-0.001)` → « -0,00 » | brand.js | date absente → « — » ; jour civil ISO lu tel qu'écrit ; le signe tombe quand tous les chiffres sont nuls (l'arrondi ne change pas) | `r1111-brand-format.test.js` |
| R8 | Nom d'onglet Excel avec « \ / ? * [ ] : » ou deux onglets homonymes (aussi après la coupe à 31) : ExcelJS LÈVE, « Exportieren » ne rend rien | excel.js `blattName` | signes interdits → « - », homonyme → « (2) », vide → titre | `r1111-excel-blattnamen.test.js` |
| R9 | Double clic sur « Exportieren » pendant la composition : 2 compositions, 2 téléchargements du même fichier | pdf.js `erzeugePremiumPdf`, excel.js `erzeugePremiumExcel` | un fichier du même nom déjà en cours n'est pas recomposé (même promesse) ; pas un verrou : après le rendu ou l'échec, on exporte de nouveau | `r1111-export-doppelklick.test.js` |

Pourquoi sans interrupteur : rien ne réduit ce qu'un profil voit ou peut faire, aucun calcul de paie ne change (R7 ne touche que l'ÉCRITURE de −0 et d'une date absente ; les montants et l'arrondi sont identiques, banc « les vrais montants ne bougent pas »). Wortlaut (brand.js en tête) : « tout les export de l'app doivent etre retravailler de façon très premium … cohérence totale » : une pièce coupée, recouverte ou perdue hors page est une faute de fonction.

#### Chiffres avant / après (même machine, table de 6 colonnes, paysage)
| Mesure | Avant | Après |
|---|---|---|
| PDF 1 000 lignes — poids | 1 667 984 o | 149 484 o (−91 %) |
| PDF 5 000 lignes (193 pages) — poids | 8 101 220 o | 637 122 o (−92 %) |
| PDF 5 000 lignes — composition | ~1 535 ms | ~1 530–1 590 ms |
| PDF 5 000 lignes — sortie des octets | 51 ms | ~225 ms (prix de la compression) |
La pièce part aussi en `data:` (base64, +33 %) dans le magasin et avec la cloche (`pdfDatenUrl`) : 10,8 Mo → 0,85 Mo pour 5 000 lignes.

#### Vu, non corrigé (pas à moi, ou pas une faute)
- `agenten-11-09-rezepte-dokumentation.test.js` lit la source de `erzeugePremiumPdf` mot pour mot : la signature et la ligne `doc.save(dok.dateiname || "Josan_Export.pdf");` sont gardées telles quelles (la garde du double clic est posée autour).
- Les noms de fichiers passent par `dateiName` → `dateiSicher` (format.js, A.l-f12) : « Lohn/Monat: März? » → `Josan_Lohn-Monat-Maerz-_…` — correct, rien à faire.
- Les BOUTONS « Exportieren » (désactivation pendant l'export) sont dans les écrans des modules (pas mes fichiers) : la garde est posée dans le moteur, elle vaut pour tous les écrans.

## Bancs joués (codes nus) — tête du wagon 2
| Banc | Code |
|---|---|
| `npx vitest run src/lib/export` | 0 (13 fichiers, 47 tests) |
| les 22 bancs de `git grep -l -E "export/(pdf|winansi|brand|dokument|excel)" -- src` | 0 (345 tests) |
| 17 autres bancs qui nomment exDatum / exEuro / exZahl / winAnsi / erzeugePremium / pdfBytes / kopfband | 0 (210 tests) |
| `npx eslint src/lib/export` | 0 |
| `npm run build` | 0 |
| rouge avant : les 9 bancs `r1111-*` joués sur la version d'avant | 11 + 7 + 4 tests rouges, tous verts après |

## Migrations
Aucune.

## POINT D'ARRÊT
P048-3 rendue (wagon 1, afd6929f8). Wagon 2 (R1–R9) rendu. Suite : `dokument.js` (modèle : entrées invalides, `tabelleBlock` aux lignes de longueur inégale), Excel d'un gros export (mesure), `kopfband` avec 1 colonne, puis les fautes que M1/M2 routeront vers ces fichiers.
