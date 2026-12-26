# `smart:radar_1226` : le Radar de la Lage montre ce qu'un contrôle trouverait

**Clé** : `read_from["smart:radar_1226"] = "an"`. Livrée AUS. Une petite migration pour la carte en direct (`20261226011400`), pas nécessaire au reste ; aucun droit changé, aucune lecture de plus.

- **Avant** : « Für die nächste Prüfung » ne connaissait que les Abweichungen et les documents. Un Arbeitsunfall sans décision sur l'Unfallanzeige, un Sicherheitsrisiko signalé, une Einweisung manquante et une Kontrolle pas finie n'étaient que dans la liste entière. Chaque ligne ne disait que le titre.
- **AN** :
  - ces quatre sujets sont dans le Radar ; un Nachweis, un TÜV ou un Führerschein **déjà expiré** aussi (ce qui expire bientôt reste dans « Fehlt in den nächsten Tagen ») ; chaque chose reste dans une seule dimension ;
  - chaque ligne dit quoi, depuis quand ou jusqu'à quand, ce qui arrive sinon, et porte sa solution ; l'urgent d'abord ;
  - un profil qui ne décide pas voit « Das entscheidet: … » au lieu d'un bouton qui ne mène nulle part ;
  - une source du Radar pas lue est nommée ; jamais une liste vide à la place.
  - la carte « Compliance-Radar » dit de quel jour est la mesure (« Geprüft am Fr 25.12.2026 ») et « Schwächste Baustelle öffnen » ouvre le dossier de cette Baustelle. Avant : la liste des Projekte. Si le plan ne connaît plus cette Baustelle, la liste s'ouvre comme avant.
- **AUS** : le Radar d'avant.

**Un risque réglé disparaît sans recharger** : sous la clé `echtzeit:tabellen_1226` (déjà allumée). Ce que l'appareil a mesuré lui-même et ne trouve plus quitte sa liste tout de suite ; la mesure part ensuite en quelques secondes, pour les profils qui ne le mesurent pas. Avant : 20 secondes à une minute.

**La carte « Compliance-Radar » en direct** : une Audit-Probe faite ailleurs avec un autre résultat se voit sans recharger, sous la clé `echtzeit:tabellen_1226` et après la migration `20261226011400`. Sans la migration : au prochain chargement, comme avant. La même personne qui refait la mesure avec le même résultat ne réveille personne : ailleurs, la date change au prochain chargement.

**Pas couvert** : « Kritischer Bericht ». La règle existe, mais un rapport n'a aucun champ qui le dise critique ; aucun code ne lui donne de cas. Le Radar ne peut donc pas en montrer.

**Retour** : clé sur « aus ». **Essais** : `src/modules/smart/__tests__/radar-1226.test.js` ; à l'écran : `scripts/radar-1226/radar.mjs`.
