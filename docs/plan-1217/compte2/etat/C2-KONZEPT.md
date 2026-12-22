# ÉTAT — C2-KONZEPT · 22.12.2026 11:11 UTC

## 1. Identité / mission
Fenêtre C2-PLANSPIEL-KONZEPT-ABDECKUNG (compte 2), session session_013TyqLE93iATeduKDoPb35D. Mission : (1) carte de couverture du
concept par le Planspiel ; (2) boucher les trous (simulations « Wenn? », Machbarkeit par Baustelle, T7 ; T5 → C2-PS-KONZEPT-T5),
chaque paquet derrière une clé AUS + fiche ; (3) ordre du Chef : tous les rouges corrigés. (4) NOUVEAU 22.12 07:06Z (COORD2) :
chapitre 09, fin financière (Rechnung verfolgen, storniert, bezahlt) = un Ablauf du Planspiel jouable en automatique jusqu'au
niveau 4, clé planspiel:krise_finanzende_1222 (AUS), aucune écriture, rien d'inventé ; branche c2/planspiel-krise-finanzende-1222,
base h89 96f4924f755 ; voisins UTC+Berlin ; PRÊT. Coordination avec T5 (session_013TyqLFqSMU5tqpZSYxjHB2).

## 2. Statut + heure
PRÊT D3+D9 (1906f581d39) — 11:11 UTC.

## 3. Passé (fait)
- Carte : compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md (rendue).
- P1 wenn_simulation (dfc86192c1, clé planspiel:wenn_simulation_1221) : EN PROD.
- P2 Machbarkeit (60ef9d4807, clé planspiel:machbarkeit_1221) : EN PROD h81, clé AN.
- Rouges h79 (aa5a2d59f4) : EN PROD h85 (59a908adc3). c2/rouges-h81-1222 et c2/rouges-h79-tous-1222 : REMPLACÉES, ne pas poser.
- c2/rouges-h85-1222 @ 640981b161 : COUVERTE PAR h87 (COORD2 regénère LIENS à chaque pose).
- c2/planspiel-wenn-mb-fix-1222 @ 86877845bb : Machbarkeit monday Berlin + fix:szenarien_ausfall_fenster_1222 — PRÊT, part dans h91.
- T7 c2/planspiel-baustelle-weg-1222 @ fe49c9b926 (contient le fix) : planspiel:baustelle_weg_1222 — PRÊT, part dans h91.
- Fin financière 18af337ee7c : PRÊT, dans h93. D3+D9 c2/ville-d3-d9-1222 @ 1906f581d39 : PRÊT.
- Liste des clés T3/T6/T8 à allumer : écrite dans compte2/PRETS.md (07:10Z).

## 4. En ce moment
Tests voisins de la carte + T9 (7944d96aa14), puis D8+D13 (fb984bad566), recette B (aa9ceaf6763) et exercice (89823bbe4cd).

## 5. Prochaines étapes
1. Livrer dans l ordre : carte + T9 (kj), D8+D13 (km), recette B (kb, c2/ville-recette-b-1222), exercice (ku, base SIM-KERN).
   Tests voisins : scratchpad/nq.log puis nr.log.
2. Outil de capture Chromium : docs/plan-1217/compte2/outils/p1p2-cap-1222.mjs (+ .md).

## 6. Reste
T5 : chez C2-PS-KONZEPT-T5.
Rouges restants de prod : à C2-ROUGES-URGENT (n301, ablaeufe), ROUGES-SUITE (post-pose), GARDES-RETRAIT-4 (gardes), p7 — ne pas doubler.

## 7. Comment reprendre
Lire compte2/REMISE-KONZEPT-ABDECKUNG.md puis ce fichier. Base = dernière prod (PROD-SHA du bus). Worktrees scratchpad : rgh (branche), prodh (prod propre).
Pièges : un seul vitest lourd à la fois (mémoire) ; sicht-1218/n447 rougissent sous charge (relancer seuls) ; LIENS à regénérer sur chaque base
(node scripts/v10/lauf4/liens.mjs puis --plan) ; Machbarkeit seulement depuis host/ par import() (lesen/ et gesten/ restent purs).
