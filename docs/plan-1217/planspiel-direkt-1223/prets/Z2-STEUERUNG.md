# Z2-STEUERUNG · Zwilling-Steuerung
EN COURS, lot 1 livré pour l'image · c4/zwilling-neu-steuerung-1223 @ 1828e5091d3 · base c8df5beecde · clé `zwilling:nach_planspiel_1223` (Z0), éteinte = App.jsx charge la page d'hier

## Ce qui se voit
- En tête : l'état, aujourd'hui en une phrase, « Alles anhalten ». « Wieder starten wie vorher » ne relève que ce que ce bouton a arrêté.
- « Was er allein darf » : dix Bereiche, une phrase chacun. Au choix d'un niveau 0 à 4 : combien de cas de la semaine auraient changé, avant « Übernehmen ». Chaque Ablauf se règle aussi seul.
- « Heute passiert » et « Zuletzt umgestellt », avec « Rückgängig ». Les pages d'hier restent entières, un clic plus loin.

## Une seule vérité
Niveaux : `pupitreLesen`. Effet : la Probe du pupitre. Écriture : `pultPorten`. Phrases : `STUFEN_TEXT`. Noms : ceux de la page du Planspiel, comparés par un test. Niveau 0 d'un Bereich = le vrai Stopp.

## Limites
- **Lecture unique** `zwilling_steuerung_lesen()` demandée à Z5. Sans elle : les lectures d'aujourd'hui, donc lent (netz_zwilling_verlauf 4,1 s) ; la semaine est « nicht gelesen » si la liste des 200 derniers ne remonte pas à lundi.
- Un Ablauf qui ne fait que signaler ne laisse pas de cas : son nombre est dit « nicht gelesen ».
- Projekte, Geld, Bewertung : pas de niveau de Bereich, comme au pupitre ; Stopp et Abläufe un par un.
- La raison n'est demandée que pour un Ablauf : la porte d'un Bereich n'en garde aucune.
- En direct : le signal « zwilling » ne couvre pas les tables des niveaux et du Stopp ; sinon relu chaque minute.

## Tests
`zwillingNeu` 27/27, eslint propre. `regler-1213-schirm` « AUS : aucune carte » (20 s, délai) est rouge aussi sur la base.
**Pas joué :** l'app montée avec les clés de prod, la suite entière, la vraie base, la mesure des 2 s, le Rückgängig d'un vrai Auftrag.
Captures (données inventées) : `compte4/captures/zwilling-1223/steuerung-*.png`.
