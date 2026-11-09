# ÉTAT B (coordinateur des lots) — 09.11.2026 09:09Z

## Fenêtres
- Aucune fenêtre B vivante : toutes sont archivées. B travaille dans sa propre session.

## Lot en cours : audit-decisions (demande kzwp de A, jeton mnwf)
- Branche b/audit-decisions-0911 @ 3f7cc50d74, poussée : G40, G41, G31, G25, G9, G17 et le correctif chat. Fusionnée avec train-ecrans-2 @ 4e8d (la prod).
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
- Suite complète en 4 tranches en cours. Le RENDU à A suivra.

## Audit fonctions (demande de Wilfrid, 08:50Z)
- Écrans masqués : aucun. NAVG 67 = 67, onglets MA identiques ; seul retrait : lohnauto pour l'EL (G40).
- Course LAUF 4 (28 jours) sur la nouvelle version ET sur l'ancienne prod, en cours. Jour 26.11 : 0 écart.
- Parcours au navigateur (agent), en cours.
- Lesefehler chat:* chez l'Administrator (A gltn) :
  · ce n'est pas un droit (vérifié en local) ;
  · le repli se fait maintenant en file de 6 (3f7cc50d74) ;
  · Q1–Q4 demandées à A (cfwk).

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
