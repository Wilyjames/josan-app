# Clé `fuhrpark:glocke_lot2_1205` — audit Glocke, lot 2 (M12, 05.12.2026)

État livré : **AUS** (clé absente de `read_from`). Rien ne change à la pose des migrations.

| Défaut | Sous la clé AN | Où |
|---|---|---|
| D7 | Palier 60 du TÜV et du permis : un `ma:<ref>` sans compte va à `dispo:verwaltung`, comme dans `glocke_senden` (W2 27.10) : nom ou ref + « · ohne App-Konto — », ziel `dokumente`, `daten.umgeleitet_von`, `quelle_id` inchangée. Le tick rend `umgeleitet`. | 20261205100900 (`fuhrpark_tuev60_ticken`, `fuhrpark_fs60_ticken`) |
| D8 | Cloches TÜV (30, 7, 0, abgelaufen, 60) : Kennzeichen absente ou vide → « Fahrzeug » (règle de l'ADAC), serveur et navigateur ensemble. | 20261205100910 (`_fz_tuev_soll`, `_fz_tuev60_soll`) ; `src/modules/fuhrpark/glockeLot2.js` |
| D10 | Permis 60 : sans `state:verwaltung.maDokumente`, l'ancienne fiche `state:fuhrpark.fuehrerscheine` est lue seule (comme `fuehrerscheineSicht`). Une lecture illisible reste `nicht_gelesen`. | 20261205100920 (`fuhrpark_fs60_ticken`) |

## Gestes (M3)
1. Poser 20261205100900, puis 100910, puis 100920 (fichier par fichier, hors ordre : 100700 et 100800 sont déjà en base ; aucun objet commun).
2. Contrôler les md5(prosrc) des corps de base AVANT chaque pose (en-têtes des migrations).
3. Allumer : `read_from["fuhrpark:glocke_lot2_1205"] = "an"` (staging, puis prod), cmp paie.

## Retour arrière
Éteindre la clé (AUS = hier à l'octet). Les inverses refusent (55000) tant que la clé est AN ; ordre : 100920, 100910, 100900.

Banc : `src/__tests__/m12-audit-glocke-1205/lot2-d7-d8-d10-pglite.test.js`, `lot2-d8-navigateur.test.js`.
