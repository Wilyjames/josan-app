# `tagesbericht:lage_zuerst_1223` — ce qui compte d'abord, tout en bas de « Mein Tagesbericht »

**État livré : AUS** (A2-TERRAIN, 23.12.2026, ordre du Chef INFO-STANDARD). Lue par le client seul ; aucune lecture de plus au serveur, aucune migration, aucun droit changé.

- **AUS** : l'écran d'aujourd'hui.
- **AN** : dans la vue « Tag » de son propre rapport, une phrase (aujourd'hui est-il rempli, quels jours manquent depuis lundi de la semaine passée, combien d'étapes attendent), puis une ligne pour les jours sans saisie (chaque jour s'ouvre d'un toucher) et une ligne par étape d'Ablauf ouverte (elle mène à sa carte). Aujourd'hui n'est jamais compté comme un retard. Jamais en lecture du rapport d'un autre.

**Retour** : `aus`. **Banc** : `src/modules/tagesbericht/__tests__/a2-terrain-1223-tag-lage.test.jsx`.

**Place (Chef, 23.12, 23:05 : « ganz unten »)** : la carte est tout en bas de la page, après tout le reste, fermée sur une ligne ; un clic l'ouvre. Le reste de la page est celui d'aujourd'hui (`src/modules/gemeinsam/GanzUnten.jsx`). Ceci remplace ce qui est dit plus haut sur la place.
