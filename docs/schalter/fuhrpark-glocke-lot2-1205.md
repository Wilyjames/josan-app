# Clé `fuhrpark:glocke_lot2_1205` — audit Glocke, lot 2 (M12, 05.12.2026)

État livré : **AUS** (clé absente de `read_from`). Rien ne change à la pose des migrations.

| Défaut | Sous la clé AN | Où |
|---|---|---|
| D1 | ADAC et Mietmaterial : le palier remplacé ou le fait disparu retire sa cloche (zurueckgezogen_am, jamais effacée ; jamais sur une liste vide). | 20261205100100 (`fuhrpark_adac_ticken`, `material_miete_ende_ticken`) |
| D3 | Permis : la date en JJ.MM.AAAA, serveur et navigateur. | 20261205100200 (`_fz_fs_soll`, `_fz_fs60_soll`) ; `glockeLot2.js#fsDatum` |
| D4 | Mindestbestand : `dispo:material` (tous les profils Material), plus le seul porteur du jour. | 20261205100300 (`material_bestand_ticken`) |
| D5 | Mindestbestand : la cloche se rouvre (non lue, en tête, push remis à zéro) quand sa priorité monte. | 20261205100400 |
| D6 | Mindestbestand : la nuit (20:00–06:00 Berlin), sichtbar_ab = 06:00. | 20261205100500 |
| D7 | Palier 60 du TÜV et du permis : un `ma:<ref>` sans compte va à `dispo:verwaltung`, comme dans `glocke_senden` (W2 27.10) : nom ou ref + « · ohne App-Konto — », ziel `dokumente`, `daten.umgeleitet_von`, `quelle_id` inchangée. Le tick rend `umgeleitet`. | 20261205100900 (`fuhrpark_tuev60_ticken`, `fuhrpark_fs60_ticken`) |
| D8 | Cloches TÜV (30, 7, 0, abgelaufen, 60) : Kennzeichen absente ou vide → « Fahrzeug » (règle de l'ADAC), serveur et navigateur ensemble. | 20261205100910 (`_fz_tuev_soll`, `_fz_tuev60_soll`) ; `src/modules/fuhrpark/glockeLot2.js` |
| D10 | Permis 60 : sans `state:verwaltung.maDokumente`, l'ancienne fiche `state:fuhrpark.fuehrerscheine` est lue seule (comme `fuehrerscheineSicht`). Une lecture illisible reste `nicht_gelesen`. | 20261205100920 (`fuhrpark_fs60_ticken`) |

## Gestes (M3)
1. Poser, fichier par fichier, APRÈS 20261205100000 (train19) : 100100, 100200, 100300, 100400, 100500, puis 100900, 100910, 100920 (hors ordre : 100700 et 100800 sont déjà en base ; aucun objet commun).
2. Contrôler les md5(prosrc) des corps de base AVANT chaque pose (en-têtes des migrations).
3. Allumer : `read_from["fuhrpark:glocke_lot2_1205"] = "an"` (staging, puis prod), cmp paie.

## Retour arrière
Éteindre la clé (AUS = hier à l'octet). Les inverses refusent (55000) tant que la clé est AN ; ordre : 100920, 100910, 100900, 100500, 100400, 100300, 100200, 100100.

Bancs : `src/__tests__/m12-audit-glocke-1205/` (adac-miete-sortie, fs-datum, bestand-empfaenger, bestand-prio-rouvre, bestand-nachtruhe, lot2-d7-d8-d10, lot2-d8-navigateur).

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5557` (`FuhrparkWaechter`).
