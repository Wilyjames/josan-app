# `lage:baustelle_oeffnet_karte_1223` — la ligne d'une Baustelle ouvre sa carte

**État livré : AUS** (A2-TERRAIN, 23.12.2026). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : dans la Lage, « Heute im Einsatz », un appui sur une Baustelle ouvre le Wochenplan en haut de la semaine.
- **AN** : il ouvre la carte de CETTE Baustelle. C'est utile le matin : « 1 Person fehlt », un appui, et le remplaçant se pose là.
- La Schicht de nuit d'hier garde l'ouverture d'avant (sa carte peut être dans la semaine passée).

**Profils** : ceux qui ouvrent déjà le Wochenplan ; la porte reste jugée par `oeffneZiel`. **Retour** : `aus`.
**Banc** : `src/__tests__/a2-tag-1223/lage-baustelle-ziel.test.jsx`.
