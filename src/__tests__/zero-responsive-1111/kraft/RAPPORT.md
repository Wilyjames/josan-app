# RAPPORT · M1.zero-responsive · responsive-planung (b) — Kraftstoff

FAUTE reçue : A.l-zero → M1.c-kraft, `20261111T181551Z-A_l-zero-M1_c-kraft-fxo8` (prod @ce9a01c266).
Banc : `src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx` « (b) aucun composant ne fixe une largeur ou une hauteur en px dans le JSX ».

## Corrections (les cinq lignes de la FAUTE, rien d'autre)
| ligne | avant (en ligne) | après |
|---|---|---|
| KraftstoffAusgabeRueckgabe.jsx:23 | `minWidth: 0` | classe `kar-spalte` → `.lnp-gruppe.kar-spalte{min-width:0}` (le reste du style en ligne inchangé) |
| KraftstoffAusgabeRueckgabe.jsx:38 | `minHeight: 0` | classe `kar-titel` → `.lnp-titel.kar-titel{min-height:0}` |
| KraftstoffAusgabeRueckgabe.jsx:72 | `minWidth: 150, textAlign: "center"` | classe `kar-periode` → `{min-width:150px;text-align:center}` |
| KraftstoffAusgabeRueckgabe.jsx:76 | `minWidth: 200` (JosanWahl) | classe `kar-baustelle` → `.jw.kar-baustelle{min-width:200px}` |
| KraftstoffMaEingang.jsx:60 | `minHeight: 0` | `.kme .lnp-titel.kme-titel{min-height:0}` |

Règles posées dans la feuille du module (`src/modules/kraftstoff/ma-eingang.css`, celle du HOTFIX-KRAFT-CSS), désormais importée aussi par KraftstoffAusgabeRueckgabe.jsx.

**Écart à la proposition de la FAUTE, motivé :** `.w150` n'est PAS employé pour la période. `.w150` = `width:150px` fixe ; le libellé « KW 46 · 09.11.–15.11.2026 » mesure 203 px au bureau et se serait cassé en deux lignes. Une largeur NOMMÉE dans la feuille (minimum 150 px, comme avant) garde le rendu. Idem pour la Baustelle (minimum 200 px, aucune classe maison n'a cette valeur).

## Bancs
- responsive-planung : (b) VERT ; (a) reste rouge sur CETTE branche — moitié Material, branche `m1/zero-responsive-material-1111`. Les deux ensemble (essai à blanc) : **11/11**.
- `src/modules/kraftstoff`, `design.klassen-existieren`, `hotfix-kraft-css-1111` (navigateur) : verts.
- build : vert.

## À l'œil (Playwright local 127.0.0.1, scène hors commit, données fictives)
| largeur | défilement horizontal de page avant | après |
|---|---|---|
| 390 px | non (390/390) | non (390/390) |
| 1440 px | non (1440/1440) | non (1440/1440) |

Différence d'image avant/après : **aucun pixel** à 390 comme à 1440. Captures avant (gauche) / après (droite) : `kraft-cote-390.png`, `kraft-cote-1440.png`.
