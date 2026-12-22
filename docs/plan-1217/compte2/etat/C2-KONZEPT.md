# ÉTAT — C2-KONZEPT · 22.12.2026 04:45 UTC

## 1. Identité / mission
Fenêtre C2-PLANSPIEL-KONZEPT-ABDECKUNG (compte 2). Mission : (1) carte de couverture du concept par le Planspiel ; (2) boucher les trous
(simulations « Wenn? », Machbarkeit par Baustelle, puis T7, T5), chaque paquet derrière une clé AUS + fiche ; (3) ordre du Chef : tous les rouges corrigés.

## 2. Statut + heure
EN COURS (fixes P1/P2 dans l'app réelle : bancs voisins) — 04:45 UTC.

## 3. Passé (fait)
- Carte : compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md (rendue).
- P1 wenn_simulation (dfc86192c1, clé planspiel:wenn_simulation_1221) : EN PROD.
- P2 Machbarkeit (60ef9d4807, clé planspiel:machbarkeit_1221) : EN PROD h81, clé AN.
- Rouges h79 (aa5a2d59f4) : EN PROD h85 (59a908adc3). c2/rouges-h81-1222 et c2/rouges-h79-tous-1222 : REMPLACÉES, ne pas poser.
- c2/rouges-h85-1222 @ 640981b161 : registre LIENS LAUF 4 regénéré (liens ⑦ rouge sur h85 propre ; 111/111 branche UTC+Berlin).

## 4. En ce moment
Branche c2/planspiel-wenn-mb-fix-1222 @ 86877845bb (base h85, poussée) : (a) Machbarkeit monday Berlin (2fe98057ee, sans clé) ; (b) fix:szenarien_ausfall_fenster_1222 AUS (86877845bb). Les deux vérifiés dans Chromium (script scratchpad/cap/p1p2-cap.mjs). Véhicules : pas de défaut (le monde de banc n'a pas de Fuhrpark ; avec un véhicule inventé, il est listé et calculé). Voisins h85 vs branche UTC+Berlin en cours (scratchpad/fx.sh → fx.log), puis lot_fini, PRÊT, COORD2.

## 5. Prochaines étapes
1. Fin de la comparaison des 61 bancs lecteurs de LIENS (h85 vs branche, UTC+Berlin) → lot_fini → PRÊT compte2/PRETS.md → message COORD2.
2. Capture Chromium de la ville P1/P2 AN : script prêt src/modules/planspiel1215/__tests__/flux2-1221/p1p2-cap.mjs (worktree rgh, non commité) ;
   build dist adresses factices puis node … --dist dist --cles <CLES-AN-PROD.txt> --an --aus <dir>.

## 6. Reste
T7 « Baustelle fällt weg » (simulation, clé AUS + fiche) ; T5 brouillons Einstellen → Wenn? (avec C2-PLANSPIEL-EINGESTELLT-2).
Rouges restants de prod : à C2-ROUGES-URGENT (n301, ablaeufe), ROUGES-SUITE (post-pose), GARDES-RETRAIT-4 (gardes), p7 — ne pas doubler.

## 7. Comment reprendre
Lire compte2/REMISE-KONZEPT-ABDECKUNG.md puis ce fichier. Base = dernière prod (PROD-SHA du bus). Worktrees scratchpad : rgh (branche), prodh (prod propre).
Pièges : un seul vitest lourd à la fois (mémoire) ; sicht-1218/n447 rougissent sous charge (relancer seuls) ; LIENS à regénérer sur chaque base
(node scripts/v10/lauf4/liens.mjs puis --plan) ; Machbarkeit seulement depuis host/ par import() (lesen/ et gesten/ restent purs).
