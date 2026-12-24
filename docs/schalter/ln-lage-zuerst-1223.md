# `ln:lage_zuerst_1223` — ce qui compte d'abord, tout en bas des Leistungsnachweise

**État livré : AUS** (S5-LAGE, 23.12.2026, ordre du Chef INFO-STANDARD). Lue par le client seul ; aucune lecture de plus au serveur, aucune migration, aucun droit changé.

- **AUS** : l'écran d'aujourd'hui.
- **AN** : en haut de « Zu prüfen », une phrase (combien de jours ont leur Nachweis, combien manquent, combien attendent une décision, combien viennent encore), puis une ligne par cause : ce qui manque, rangé par Sakra ; les refus ; ce qui attend une décision ; les Eingänge sans jour ; les jours sans Rechnungsfreigabe. Chaque ligne porte les sept réponses, son geste et la liste exacte de ses jours. Un jour de la liste s'ouvre dans son onglet, sous les yeux.
- Les heures sont celles du plan et se disent « geplante Std. ». Une heure illisible : la ligne ne donne pas d'heures.
- Rien n'est écrit. La file et les onglets restent en dessous, inchangés. Lue seulement avec la nouvelle structure (`ln:struktur_1203`).

**Retour** : `aus`. **Banc** : `src/modules/ln/__tests__/ln-lage-1223.test.jsx`.

**Place (Chef, 23.12, 23:05 : « ganz unten »)** : la carte est tout en bas de la page, après tout le reste, fermée sur une ligne ; un clic l'ouvre. Le reste de la page est celui d'aujourd'hui (`src/modules/gemeinsam/GanzUnten.jsx`). Ceci remplace ce qui est dit plus haut sur la place.
