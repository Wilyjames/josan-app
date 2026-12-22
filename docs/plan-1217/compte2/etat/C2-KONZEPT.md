# ÉTAT — C2-PLANSPIEL-KONZEPT-ABDECKUNG (C2-KONZEPT) · 22.12.2026 03:26 UTC

## Mission reçue
1. Carte de couverture du concept par le Planspiel (FAITE : compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md).
2. Boucher les trous : simulations « Wenn? » (P1), Machbarkeit par Baustelle (P2), puis T7, T5… Chaque paquet derrière une clé AUS + fiche.
3. Ordre du Chef : tous les rouges corrigés (jamais en affaiblissant un banc).

## FAIT
- P1 wenn_simulation : c2/planspiel-wenn-simulation-1221 @ dfc86192c1, clé planspiel:wenn_simulation_1221 — EN PROD (h75+).
- P2 Machbarkeit : c2/planspiel-machbarkeit-1221-h79 @ 60ef9d4807, clé planspiel:machbarkeit_1221 — EN PROD h81, clé AN.
- Rouges h79 : c2/rouges-h79-tous-1222 @ aa5a2d59f4 — EN PROD h85 (59a908adc3), n301 pris en --ours par COORD2.
- Rouges h81 : c2/rouges-h81-1222 @ 3776b81df3 — REMPLACÉE par c2/rouges-h85-1222 (le reste est déjà en h85).

## EN COURS
- c2/rouges-h85-1222 @ 640981b161 (base h85 59a908adc3, worktree scratchpad/rgh) : SEUL manque après la pose de aa5a2d59f4 = registre LIENS LAUF 4 regénéré (liens ⑦ rouge sur h85 propre, 111/111 sur la branche en UTC). Comparaison des 61 bancs lecteurs de LIENS (prod h85 vs branche, UTC+Berlin) en cours : scratchpad/lv.sh → lv.log. Puis lot_fini, PRÊT, message COORD2.
- Capture Chromium P1/P2 : script prêt (src/modules/planspiel1215/__tests__/flux2-1221/p1p2-cap.mjs dans rgh, non commité), à lancer après les bancs (build dist adresses factices requis).

## RESTE (ordre de COORD2)
1. Capture Chromium de la ville avec P1/P2 AN (non prouvé aujourd'hui).
2. T7 « Baustelle fällt weg » (simulation, clé AUS + fiche).
3. T5 brouillons Einstellen → Wenn? (avec C2-PLANSPIEL-EINGESTELLT-2).

## Décisions et pourquoi
- Hook P1/P2 par accesseurs non énumérables posés dans host/spaet.js (le banc des flux épingle ses lignes).
- Machbarkeit seulement depuis host/ par import() (elle tire supabase ; lesen/ et gesten/ restent purs).
- n301 / ablaeufe laissés à C2-ROUGES-URGENT ; post-pose → ROUGES-SUITE ; gardes → GARDES-RETRAIT-4.

## Pièges connus
- sicht-1218 et n447 rougissent sous charge parallèle (fichier temporaire partagé) : relancer seuls.
- Bancs lourds : un seul vitest à la fois (mémoire/disque). Scripts : scratchpad/voisins.sh, d2.sh (paie UTC), d2b.sh (paie Berlin).
- LIENS-LAUF-4.json / LIENS-PLAN.json : regénérer (node scripts/v10/lauf4/liens.mjs [--plan]) sur chaque nouvelle base.

## Comment reprendre
Lire compte2/REMISE-KONZEPT-ABDECKUNG.md puis ce fichier ; base = dernière prod (PROD-SHA du bus).
