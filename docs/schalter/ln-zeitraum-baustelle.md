# Interrupteur `ln:zeitraum_baustelle` (train 41, P3 P74, 14.11.2026)

Reprise de m2/hotfix-ln-zeitraum-1111 @6da4d2d25e (LN-Zeitraum réglé par Baustelle). Les deux autres interrupteurs du lot : `ln:auf_kommando` (fiche ln-auf-kommando.md) et `ln:menage` (fiche ln-menage.md).

- Où : `app_config.read_from["ln:zeitraum_baustelle"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/lib/lnZeitraumSchalter.js` (`lnZeitraumBaustelleAn`) ; lu par `src/lib/lnwPlanEingaben.js` (le réglage n'entre dans la grappe que sous AN) et `src/modules/ln/components/LnwTab.jsx` (le réglage n'est offert que sous AN). `src/lib/lnZeitraum.js` reste pur.

## AUS (défaut) : comme aujourd'hui.
Un réglage déjà posé dans les Stammdaten (`lnZeitraeume`) n'est pas lu ; l'écran LNW ne l'offre pas.

## AN
- L'écran LNW offre « LN-Zeitraum » par Baustelle : jour, Baustelle entière, semaine, 2 semaines, mois, 2 mois, période libre.
- LN vorbereitet et Checkliste naissent par période (une Checkliste par période, toutes A-Nummern de la période).
- Aucun droit changé, aucune migration (le réglage vit dans les Stammdaten).

## Bancs
`src/__tests__/t41-ln-a-1114/p74-zeitraum-aus.test.js` ; `src/__tests__/hotfix-ln-zeitraum-1111/` (forcés AN).

## Écran
LN › LNW-Vorbereitung d'une Baustelle (réglage), puis Checkliste d'une période.

## Ordre d'allumage
`ln:zeitraum_baustelle` d'abord ; `ln:auf_kommando` ensuite si on veut la naissance sur commande ; `ln:menage` seulement après l'inventaire en lecture (scripts/ln-menage-inventar.mjs, sur un export donné par M4).

## Retour arrière
Retirer la valeur. Allumage par M4 seul, staging d'abord.
