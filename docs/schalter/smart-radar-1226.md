# `smart:radar_1226` : le Radar de la Lage montre ce qu'un contrôle trouverait

**Clé** : `read_from["smart:radar_1226"] = "an"`. Livrée AUS. Pas de migration, aucun droit changé, aucune lecture de plus.

- **Avant** : « Für die nächste Prüfung » ne connaissait que les Abweichungen et les documents. Un Arbeitsunfall sans décision sur l'Unfallanzeige, un Sicherheitsrisiko signalé, une Einweisung manquante et une Kontrolle pas finie n'étaient que dans la liste entière. Chaque ligne ne disait que le titre.
- **AN** :
  - ces quatre sujets sont dans le Radar ; un Nachweis, un TÜV ou un Führerschein **déjà expiré** aussi (ce qui expire bientôt reste dans « Fehlt in den nächsten Tagen ») ; chaque chose reste dans une seule dimension ;
  - chaque ligne dit quoi, depuis quand ou jusqu'à quand, ce qui arrive sinon, et porte sa solution ; l'urgent d'abord ;
  - un profil qui ne décide pas voit « Das entscheidet: … » au lieu d'un bouton qui ne mène nulle part ;
  - une source du Radar pas lue est nommée ; jamais une liste vide à la place.
- **AUS** : le Radar d'avant.

**Un risque réglé disparaît sans recharger** : sous la clé `echtzeit:tabellen_1226` (déjà allumée). Ce que l'appareil a mesuré lui-même et ne trouve plus quitte sa liste tout de suite ; la mesure part ensuite en quelques secondes, pour les profils qui ne le mesurent pas. Avant : 20 secondes à une minute.

**Pas couvert** : « Kritischer Bericht ». La règle existe, mais un rapport n'a aucun champ qui le dise critique ; aucun code ne lui donne de cas. Le Radar ne peut donc pas en montrer.

**Retour** : clé sur « aus ». **Essais** : `src/modules/smart/__tests__/radar-1226.test.js` ; à l'écran : `scripts/radar-1226/radar.mjs`.
