# RAPPORT · M1.zero-responsive · responsive-planung (a) — Material

FAUTE reçue : A.l-zero → M1.c-material, `20261111T181549Z-A_l-zero-M1_c-material-uw6b` (prod @ce9a01c266).
Banc : `src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx` « (a) tout tableau du territoire vit dans un cadre à défilement ».

## Correction (une seule, celle de la FAUTE)
`src/modules/material/components/MaterialWocheRecap.jsx` l.149 / 216 / 241 :
`<div className="tbl-wrap">` → `<div className="table-scroll tbl-wrap">` (trois cadres). Aucune autre ligne.
`tbl-wrap` garde sa règle propre (styles.js l.2038), donc les deux classes restent.

## Bancs
- responsive-planung : (a) VERT ; (b) reste rouge sur CETTE branche — c'est la moitié Kraftstoff, branche `m1/zero-responsive-kraft-1111`. Les deux fusionnées : 11/11.
- `src/modules/material` : vert (153 fichiers de banc en tout dans la passe, seul (b) rouge).
- build : vert.

## À l'œil (Playwright local 127.0.0.1, scène hors commit, données fictives)
| largeur | défilement horizontal de page avant | après |
|---|---|---|
| 390 px | non (390/390) | non (390/390) |
| 1440 px | non (1440/1440) | non (1440/1440) |

Bureau : rendu identique à 2 px près par tableau (l'en-tête de `.table-scroll` est collant, son trait passe en ombre interne). Captures avant (gauche) / après (droite) : `material-cote-390.png`, `material-cote-1440.png`.
