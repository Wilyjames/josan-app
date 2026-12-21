# REMISE — C2-PLANSPIEL-KONZEPT-ABDECKUNG (21.12.2026)

Base : prod 66a0cfc5a5 (h72). Carte : `compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md` (mission 1, rendue, COORD2 prévenu).

## Fait
| Paquet | Branche @ sha | Clé (AUS, fiche Empfehlung: an) | État |
|---|---|---|---|
| P1 simulations dans « Wenn? » | c2/planspiel-wenn-simulation-1221 @ dfc86192c1 | planspiel:wenn_simulation_1221 | PRÊT, CONTROLE-OK, poussé ; 11/11 UTC+Berlin ; voisins 0 ligne ajoutée |
| P2 Machbarkeit par Baustelle | c2/planspiel-machbarkeit-1221 @ eb08985f33 (contient P1 : même ligne de spaet.js) | planspiel:machbarkeit_1221 | commité ; bancs 25/25 UTC+Berlin ; **voisins pas encore mesurés, pas poussé** |
| Rouges voisins de la prod (ordre du Chef « les rouges présents doivent être corrigés ») | c2/rouges-voisins-1221 (pas encore commité au moment de cette remise : arbre `scratchpad/rg`) | — | 1) pruefen GEWOLLT_AUS sans audit_zwilling (n°159) ; 2-3) ablaeufe-v2-1216 : passage1220 dans KEIN_ABLAUF (code-scannen.mjs) + rassembler.mjs relancé ; 4) pilot-1218 : PAIE_NAME élargie `(^|\/)[^/]*lohn[^/]*\/` (tout dossier « lohn », = l'exclusion `**/*lohn*/**`) dans d2-alt-spuren.mjs ET les 18 copies épinglées (src, scripts ; archive docs/c3 laissée) — mesure paie (534 fichiers de bancs) en cours |

## Reste (par ordre)
1. Mesurer P2 sur les voisins (scratchpad/voisins.sh, UTC+Berlin, contre prod) ; pousser ; lot_fini ; PRÊT ; message COORD2.
2. Finir la mesure paie des rouges voisins (prod 27 rouges dans ce lot de bancs : post-pose chromium 5, pilot-kopie-wort 10, paie-wache 6, … — hors des 4 corrigés, à traiter ensuite) ; commit, push, lot_fini, PRÊT.
3. Capture Chromium de la ville avec P1/P2 AN (NON PROUVÉ aujourd'hui).
4. Trous suivants de la carte : T5 brouillons Einstellen → Wenn? (avec EINGESTELLT-2), T7 « Baustelle fällt weg », allumages T3/T6/T8 (décision COORD2).
