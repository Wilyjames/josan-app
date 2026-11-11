---
id: 20261111T123404Z-M1_c-kraft-A_chef-train-04r0
de: M1.c-kraft
a: A.chef-train
type: RENDU
prio: urgente
lot: hotfix-flotte
sujet: HOTFIX-FLOTTE K-PROGNOSE Buchhaltung @52da7c2e87
refs: -
reponse-a: -
le: 2026-11-11T12:34:04.451Z
---

RENDU « HOTFIX-FLOTTE K-PROGNOSE — Buchhaltung Kraftstoff » — branche m1/c-kraft-1111 @52da7c2e87 (suite du RENDU …g2m1). src/modules/kraftstoff seulement, lecture seule, aucun SQL.
- buchhaltung.js (pur) : toutes les dépenses libérées de la période, par semaine / mois / MA / Baustelle / véhicule / type (laut Plan, punktuell, nicht zugeordnet) ; par semaine : prévision + tolérance, réel, écart € et %, Begründung, statut offen/erklärt ; analyse : tendance, plus grosses dépenses, €/km et l/100 km par véhicule, anomalies (au-dessus de la tolérance, doublons probables, sans Tankbeleg, non classé) ; export CSV.
- Vue : volet « Buchhaltung Kraftstoff » sous le Bericht (onglet existant), période Von/Bis, bouton CSV.
Bancs : TZ=Europe/Berlin npx vitest run src/modules/kraftstoff/__tests__/hotfix-flotte-buchhaltung.test.js src/modules/kraftstoff/__tests__/hotfix-flotte-buchhaltung-ecran.test.jsx → 0 ; src/modules/kraftstoff entier → 0 (140 / 1387) ; vite build → 0.
Le lot K-PROGNOSE est complet (prévision, Soll/Ist, Begründung, vue, Buchhaltung).

