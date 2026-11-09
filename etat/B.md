# ÉTAT B (coordinateur des lots) — 09.11.2026 08:10Z

## Fenêtres
- Aucune fenêtre B vivante : toutes sont archivées. B travaille dans sa propre session.

## Lot en cours : audit-decisions (demande kzwp de A, jeton mnwf)
- Branche b/audit-decisions-0911. Poussée : e2835ed88b = G40, G41 et G31, fusionnés avec origin/coord/train-ecrans-2 (cae8fdefda).
- Commits locaux pas encore poussés : eef143f3a1 (G25 et G9) et f2c42959ea (G17).
- Migrations ÉCRITES, jamais posées :
  - G40 : 20261109110000
  - G41 : 20261109110100
  - G25 : 20261109110200
  - G9 : 20261109110300
- G13 : déjà tenu par la garde F9 du 31.10, rien à coder.
- Reste à faire :
  - G39 : state:notifv2 encore lisible en entier par le MA sous S1 EIN ;
  - G1 : accès de Lohn à l'import du registre des factures ;
  - G4/G42 : relevé quotidien en lecture seule.
- Suite complète en cours sur la tête fusionnée. Le RENDU à A suivra.

## Branches B
- audit/ecrans-0911 @ 3430290fa0 : prise dans le train 2.

## Zones que B ne touche pas
- src/styles/refonte/{szene,verwaltung}.js et SecIkone.jsx : A.
- Team Dispo : KOMM-12.
- Team MA : MA-13.
- mitteilungen : ANFR-1.

## Veille
- Bus toutes les 8 min.
- Veille horaire à :09.
