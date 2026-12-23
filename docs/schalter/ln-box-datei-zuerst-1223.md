# `ln:box_datei_zuerst_1223` — accepter une carte entière : d'abord ouvrir les fichiers

**État livré : AUS** (A2-TERRAIN, 23.12.2026, tranché par COORD4). Lue par le client seul ; aucune migration, aucun droit changé, aucun calcul changé.

- **AUS** : « Akzeptieren » de la carte d'un Zeitraum accepte tout de suite.
- **AN** : même règle que sur la ligne d'un LN. « Dateien ansehen » ouvre les fichiers l'un après l'autre et compte ceux déjà lus ; « Akzeptieren » s'ouvre après le dernier. Un fichier illisible laisse la carte fermée et le dit. Un LN sans fichier, déjà accepté ou refusé ne demande rien.

**Retour** : `aus`. **Banc** : `src/modules/ln/__tests__/a2-terrain-1223-box-datei-zuerst.test.jsx`.
