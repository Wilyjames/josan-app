# `arbeitsunfall:lage_zuerst_1223` — ce qui compte d'abord, tout en bas de la page du Verbandbuch

**État livré : AUS** (A2-TERRAIN, 23.12.2026, ordre du Chef INFO-STANDARD). Lue par le client seul, et seulement avec `arbeitsunfall:bearbeitung_1130` ; aucune lecture de plus au serveur, aucune migration, aucun droit changé.

- **AUS** : l'écran d'aujourd'hui.
- **AN** : en haut, une phrase (combien d'accidents déclarés sont traités), puis au plus deux lignes : la décision sur la BG-Unfallanzeige manque (échéance : trois jours après l'accident), ou la déclaration n'est pas traitée. Toucher un nom mène à sa ligne. Nom, chantier et jour seulement, aucun détail de santé.

**Retour** : `aus`. **Banc** : `src/modules/arbeitsunfall/__tests__/a2-terrain-1223-unfall-lage.test.js`.

**Place (Chef, 23.12, 23:05 : « ganz unten »)** : la carte est tout en bas de la page, après tout le reste, fermée sur une ligne ; un clic l'ouvre. Le reste de la page est celui d'aujourd'hui (`src/modules/gemeinsam/GanzUnten.jsx`). Ceci remplace ce qui est dit plus haut sur la place.
