# Porte — pose 3, quart 2/4, delta ff39579eb3..781ac1517d

Bancs navigateur exclus. TMPDIR hors du dépôt.

| Lot | Tête | Fichiers | Tests | UTC | Berlin |
|---|---|---|---|---|---|
| Delta : bancs touchés ou citant un fichier touché, plus p016 | e67134a2f5 | 305 | 3721 | 0 échec | 0 échec |
| Bancs qui lisent supabase/migrations (migrations neuves 760000 et 775000) | e67134a2f5 | 669 | 8223 | 1 échec | 2 échecs |
| Bancs stufe5 (Stufe5Zeile.jsx, stand.js) | 311fd3d800 | 4 | 58 | vert | vert |
| eine-hand ③ et gardes de migrations voisines | 781ac1517d | 11 | 99 | vert | vert |

Rouges, chacun rejoué seul :
- `n1-reseau-1213/reseau-n1-eine-hand-einmal-pglite` ③ : **NOUVEAU** sur e67134a2f5 (457 lectures d'app_config au lieu de 9 au plus). Vert sur ff39579eb3. Lot : 40c396f806, fusion A5, migration 20261213775000_zwilling_stufe5. **Corrigé** par 1c91c885fe (migration 20261214110000_stufe5_cle_une_fois) : vert sur 781ac1517d en UTC et en Berlin.
- `lohn-1117/sakra-zeitbefunde-tempo-pglite` (ii), en Berlin seulement : rapport de durée 1,38 pour une borne de 1,2 sous charge. Vert seul (3/3) : CHARGE.

## Verdict
CONFORME sur 781ac1517d.
