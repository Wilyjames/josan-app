# PREUVE css-mobile — T1 (première relecture, C.rel-css, 07.11 ~05:00Z)

Tête relue : d9215430d (coord/css-mobile-f05, base f05ae3cac). Têtes antérieures 572c46783 / 4f83e4e08 : même diff (patch-id identique), couvertes.
VERDICT : ACCEPTÉ avec 2 mineurs.

## Vérifié
- patch-id --stable `git diff f05ae3cac d9215430d` = bd4f0bb723ba81ac9928ea2238b97146909cc451 (= annoncé, = 4f83e4e08/230b15964).
- Fichiers : src/styles/mobilFein.js (neuf), src/styles/qualitaet.js (branchement, chargé en dernier), scripts/css-mobil/sonde.mjs, TABLEAU, 3 PNG démo.
- Invariants : App.jsx 22520 / roles.js 1901 / styles.js 21440 sur la tête (= base). Aucun jeton.
- Portes : liens.mjs --plan --controle 0 · refus-motif-leer 0 · ESLint (3 fichiers) 0 · vite build 0.
- merge-tree : f05ae3cac 0 ; k3/deploy-t24d 0. Aucune branche coord/* ne touche qualitaet.js/mobilFein.js.
- Sonde Mitteilungen tête (360/390/412 × clair/sombre) : 0 rouge, code 0.
- Bureau : toutes les règles sous @media ≤620 / ≤430. Sonde 1280 tête = base (mêmes 3 relevés préexistants zaehler 2 / doppelt 1, borne Wortlaut 437/442 gardée au bureau comme décidé).
- Captures mitteilungen-360-light : avant/après conformes (titre entier, KW entière, badges en rangée, pastilles dans le bouton, plus de lucarne).
- App.jsx l.5550-5576 : « Abmelden » = dernier .mbt ; Tutorial et Abmelden existent dans le tiroir ☰ (l.5268, l.3979, ce dernier avec la garde « obwohl noch etwas wartet »).

## Mutants (sonde, clair ; 360,412 sauf mention)
| # | mutation | résultat |
|---|---|---|
| M1 | débrancher MOBIL_FEIN_CSS | TUÉ 38 rouges (7 sortes) |
| M2 | retirer hyphens:manual (l.63) | SURVIT à 360/412 et à 480/560/620 |
| M3 | retirer scroll-padding Dispo | TUÉ klebend 10 |
| M4 | rendre la lucarne mz-liste | TUÉ doppelt 2 |
| M5 | nom pas sur sa ligne | TUÉ reihe 13 |
| M6 | pastille hors du bouton | TUÉ zaehler 4 |
| M7 | ne pas replier Tutorial/Abmelden | TUÉ kopf-zeile 1, abgeschnitten 1 |
| M8 | KW non réduite | TUÉ abgeschnitten 1 |
| M9 | marge -6 px des .chk Unterkunft (tour --rollen Unterkunft 360) | TUÉ ueberlappung 12 |

## Mineurs (non bloquants)
- m1 mobilFein.js:63 — hyphens:manual n'est prouvé par aucune mesure (M2 survit de 360 à 620 px) : une fois les gestes repliés le titre démo tient. Ajouter à la sonde un titre long d'un mot (≥ 431 px, gestes non repliés) ou documenter que la règle est défensive.
- m2 mobilFein.js:83 — « Abmelden » visé par la position (.mbt:last-child) : un bouton ajouté après lui serait masqué à sa place. Préférer un attribut (data-anker) au prochain jeton App.jsx.
