# ÉTAT — C2-KONZEPT · 22.12.2026 07:26 UTC

## 1. Identité / mission
Fenêtre C2-PLANSPIEL-KONZEPT-ABDECKUNG (compte 2), session session_013TyqLE93iATeduKDoPb35D. Mission : (1) carte de couverture du
concept par le Planspiel ; (2) boucher les trous (simulations « Wenn? », Machbarkeit par Baustelle, T7 ; T5 → C2-PS-KONZEPT-T5),
chaque paquet derrière une clé AUS + fiche ; (3) ordre du Chef : tous les rouges corrigés. (4) NOUVEAU 22.12 07:06Z (COORD2) :
chapitre 09, fin financière (Rechnung verfolgen, storniert, bezahlt) = un Ablauf du Planspiel jouable en automatique jusqu'au
niveau 4, clé planspiel:krise_finanzende_1222 (AUS), aucune écriture, rien d'inventé ; branche c2/planspiel-krise-finanzende-1222,
base h89 96f4924f755 ; voisins UTC+Berlin ; PRÊT. Coordination avec T5 (session_013TyqLFqSMU5tqpZSYxjHB2).

## 2. Statut + heure
EN COURS — Krise-Finanzende ch. 09 : voisins — 07:26 UTC.

## 3. Passé (fait)
- Carte : compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md (rendue).
- P1 wenn_simulation (dfc86192c1, clé planspiel:wenn_simulation_1221) : EN PROD.
- P2 Machbarkeit (60ef9d4807, clé planspiel:machbarkeit_1221) : EN PROD h81, clé AN.
- Rouges h79 (aa5a2d59f4) : EN PROD h85 (59a908adc3). c2/rouges-h81-1222 et c2/rouges-h79-tous-1222 : REMPLACÉES, ne pas poser.
- c2/rouges-h85-1222 @ 640981b161 : COUVERTE PAR h87 (COORD2 regénère LIENS à chaque pose).
- c2/planspiel-wenn-mb-fix-1222 @ 86877845bb : Machbarkeit monday Berlin + fix:szenarien_ausfall_fenster_1222 — PRÊT, part dans h91.
- T7 c2/planspiel-baustelle-weg-1222 @ fe49c9b926 (contient le fix) : planspiel:baustelle_weg_1222 — PRÊT, part dans h91.
- Liste des clés T3/T6/T8 à allumer : écrite dans compte2/PRETS.md (07:10Z).

## 4. En ce moment
c2/planspiel-krise-finanzende-1222 poussée (base h89 96f4924f75), worktree scratchpad/kf. Clé planspiel:krise_finanzende_1222 (AUS), partie 9 de « Krise durchspielen » : host/kriseFinanzende1222.js + KriseFinanzende1222.jsx + 1 ligne et composant dans KonzeptKrise1221.jsx. Bancs 38/38 UTC+Berlin (avec la crise). Chromium (scripts/planspiel-konzept-1221/krise-fin-cap.mjs, non commité, registre inventé) : 390 et 1280 OK (zuordnen 4, verfolgen 1, Storno lu, Zahlung 1, Ergebnis Prognose, aucun €). Prochain : voisins h89 vs branche UTC+Berlin, lot_fini, PRÊT.

## 5. Prochaines étapes
1. Krise-Finanzende (ch. 09) : exploration (concept, modèle des Abläufe, lecteurs de Rechnung) → Ablauf + clé + fiche + banc → générés → voisins UTC+Berlin → lot_fini → PRÊT.
   Worktree scratchpad/kf (branche c2/planspiel-krise-finanzende-1222, base h89).
2. Outil de capture Chromium : docs/plan-1217/compte2/outils/p1p2-cap-1222.mjs (+ .md).

## 6. Reste
Krise-Finanzende (ch. 09). T5 : chez C2-PS-KONZEPT-T5.
Rouges restants de prod : à C2-ROUGES-URGENT (n301, ablaeufe), ROUGES-SUITE (post-pose), GARDES-RETRAIT-4 (gardes), p7 — ne pas doubler.

## 7. Comment reprendre
Lire compte2/REMISE-KONZEPT-ABDECKUNG.md puis ce fichier. Base = dernière prod (PROD-SHA du bus). Worktrees scratchpad : rgh (branche), prodh (prod propre).
Pièges : un seul vitest lourd à la fois (mémoire) ; sicht-1218/n447 rougissent sous charge (relancer seuls) ; LIENS à regénérer sur chaque base
(node scripts/v10/lauf4/liens.mjs puis --plan) ; Machbarkeit seulement depuis host/ par import() (lesen/ et gesten/ restent purs).
