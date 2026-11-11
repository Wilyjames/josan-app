# RAPPORT a/u-app3-c-1111 — 2e fenêtre App.jsx, wagon c (audit material, part App.jsx)

Branche neuve tirée de la prod 32i @c15b37dde7. App.jsx en remplacements seuls (22520 lignes). Audit : docs/AUDIT-1111/material.md (m2/audit-material-1111).
Écarts tenus avec les lignes d'A.u-app1 (15754, 1484, 3020) : 7, 12 et 12 lignes.

## Fait
| Faute | Correction (App.jsx) |
|---|---|
| E1 (MAJEURE) | l.15409 et l.15761, `onPlanMengeAendern` : le plan garde son TOTAL. `m.menge = max(0, ancien total + (quantité sortie − reste de la vorgabe))`. Contrat avec la part composants (M1) : la feuille continue de passer (vorgabe, quantité sortie) ; M1 y ajoute la comparaison de `vorgabe.baustelle`. |
| D7 (MAJEURE) | l.15766 : MaterialLage reçoit une ligne par Material et Baustelle (la plus récente, planVerlauf est trié du plus neuf), plus une par jour planifié. |
| C7 (MINEURE) | l.3008 (`useDemo`, async) : `await seedeDemoMaterial()`. l.1472 (`useEffect`, pas async, donc pas d'`await` possible) : `.catch(...)`, comme ses voisins seedeDemoChat et seedeDemoDateien. |

Banc : `src/__tests__/u-app3-1111/audit-material-e1-d7-c7-app.test.js`, 4 rouges sur la prod, 5/5 ici.
Transposition (commit séparé 2cec8e0cf9) : témoin de sim5-x04 (« l'écriture est toujours là ») sur la nouvelle forme de l'écriture.

## POINT D'ARRÊT
Wagon rendu. 025-F4 (wagon 7, reporté) se posera sur la prod qui contiendra lotc-fusion (ligne voisine de P067-3).
