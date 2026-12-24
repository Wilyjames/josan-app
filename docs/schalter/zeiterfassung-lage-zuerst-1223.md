# `zeiterfassung:lage_zuerst_1223` — ce qui compte d'abord, tout en bas de la Zeiterfassung

**État livré : AUS** (A2-TERRAIN, 23.12.2026, ordre du Chef INFO-STANDARD). Lue par le client seul ; aucune lecture de plus au serveur, aucune migration, aucun droit ni calcul changé.

- **AUS** : l'écran d'aujourd'hui.
- **AN** : en haut, une phrase (combien de Personentage finis sont complets), puis une ligne par cause. Chaque journée n'est que dans la première cause qui l'arrête ; le bouton ouvre exactement les journées comptées, et « Alle Personentage zeigen » revient à tout.
- Le panneau « Zeitbefund » du Zwilling et la grille restent en dessous. La vue de terrain du Sakra et du Teamleiter ne change pas.

**Retour** : `aus`. **Banc** : `src/modules/zeitbefund/__tests__/a2-terrain-1223-zeit-lage.test.js`.

**Qui libère une Ist-Zeit** (lot 26) : la ligne nomme la Lohnbuchhaltung ou le LN-Management, comme la règle de l'app ; à un profil qui n'a pas ce droit, elle propose seulement « Öffnen und ansehen ».

**Place (Chef, 23.12, 23:05 : « ganz unten »)** : la carte est tout en bas de la page, après tout le reste, fermée sur une ligne ; un clic l'ouvre. Le reste de la page est celui d'aujourd'hui (`src/modules/gemeinsam/GanzUnten.jsx`). Ceci remplace ce qui est dit plus haut sur la place.
