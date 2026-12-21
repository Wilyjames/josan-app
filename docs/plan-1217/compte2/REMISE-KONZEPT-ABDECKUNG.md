# REMISE — C2-PLANSPIEL-KONZEPT-ABDECKUNG (21.12.2026)

Base : prod 66a0cfc5a5 (h72). Carte : `compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md` (mission 1, rendue, COORD2 prévenu).

## Fait (mise à jour)
| Paquet | Branche @ sha | Clé | État |
|---|---|---|---|
| P1 simulations « Wenn? » | c2/planspiel-wenn-simulation-1221 @ dfc86192c1 | planspiel:wenn_simulation_1221 | PRÊT, CONTROLE-OK |
| P2 Machbarkeit par Baustelle (contient P1) | c2/planspiel-machbarkeit-1221 @ 888e0d7fa8 | planspiel:machbarkeit_1221 | PRÊT, CONTROLE-OK ; voisins 0 ligne ajoutée UTC+Berlin |
| Rouges présents (ordre du Chef) | c2/rouges-voisins-1221 @ afc9e6eeee | — | poussé ; vérification finale en cours (scratchpad/final.sh : voisins + lot paie 534 fichiers, UTC+Berlin, contre prod) |

Rouges corrigés sur c2/rouges-voisins-1221 : pruefen GEWOLLT_AUS (n°159) ; ablaeufe-v2-1216 ①② (passage1220 → KEIN_ABLAUF, rassembler relancé) ;
pilot-1218 (PAIE_NAME : dossier « lohn » à toute profondeur sous src/__tests__, dans d2-alt-spuren et ses 18 copies) ;
liens LAUF 4 ④ (délai 120 s, 18,7 s mesurées pour 20) ⑦⑧⑨ (liens.mjs et --plan relancés) ; aus-octet-global contre-épreuve prod (PROD_ABWEICHUNGEN vide).
Rouges vus et NON traités (lot paie, 534 fichiers, prod 123 rouges) : à répartir — liste dans scratchpad/paie-prod.json.fails (à recopier sur le bus).

## Reste (par ordre)
1. Mesurer P2 sur les voisins (scratchpad/voisins.sh, UTC+Berlin, contre prod) ; pousser ; lot_fini ; PRÊT ; message COORD2.
2. Finir la mesure paie des rouges voisins (prod 27 rouges dans ce lot de bancs : post-pose chromium 5, pilot-kopie-wort 10, paie-wache 6, … — hors des 4 corrigés, à traiter ensuite) ; commit, push, lot_fini, PRÊT.
3. Capture Chromium de la ville avec P1/P2 AN (NON PROUVÉ aujourd'hui).
4. Trous suivants de la carte : T5 brouillons Einstellen → Wenn? (avec EINGESTELLT-2), T7 « Baustelle fällt weg », allumages T3/T6/T8 (décision COORD2).
