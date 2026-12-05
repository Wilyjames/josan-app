# Clé `fuhrpark:glocke_lot3_1205` — audit Glocke, lot 3 (M12, 05.12.2026)

État livré : **AUS** (clé absente de `read_from`). Rien ne change à la pose des migrations.

| Défaut | Sous la clé AN | Où |
|---|---|---|
| D10 (30/7) | Permis, paliers 30 / 7 : sans `state:verwaltung.maDokumente`, l'ancienne fiche `state:fuhrpark.fuehrerscheine` est lue seule (même règle que le lot 2 D10). Une lecture illisible reste `unlesbar`. | 20261205100930 (`fuhrpark_fristen_ticken`) |
| D9 | Cloche Mietmaterial : ziel `{view: material, matSeg: miete}`. | 20261205100940 (`_mat_miete_soll`) ; côté navigateur : arbitrage App.jsx de M3 |
| F4 | Module Fuhrpark : les emoji remplacés par les icônes du système (`LinienIcon`). Composants communs non touchés (liste au rapport). Badges d'impression QR (🚗) laissés. | `src/modules/fuhrpark/fzIkon.jsx` |
| F5 | Onglet ADAC : la couleur suit la liste (orange jusqu'à J-30, `FUHRPARK_WARN_STUFEN[1]`), « · in N Tagen ». Le compteur « ADAC gültig » reste sur `adacGilt`. | `fzIkon.jsx#adacStufe`, `FuhrparkBereich.jsx` |

## Gestes (M3)
1. Poser APRÈS 20261205100920 (lot 2) : 100930, puis 100940.
2. Contrôler les md5(prosrc) des corps de base AVANT chaque pose : `fuhrpark_fristen_ticken` 852cbf9be657beb880192d6887f18877 ; `_mat_miete_soll` 89baf11b23ed233bf384d6603bf977c0. Après pose : 7c1948c50688edd093c1d88bc3ff014e ; 549699d02adc182082270080d2714c45.
3. Allumer : `read_from["fuhrpark:glocke_lot3_1205"] = "an"` (staging, puis prod), cmp paie.

## Retour arrière
Éteindre la clé (AUS = hier à l'octet). Les inverses refusent (55000) tant que la clé est AN ; ordre : 100940, 100930.

Bancs : `src/__tests__/m12-audit-glocke-1205/` (lot3-serveur-pglite, lot3-fuhrpark-browser).
