# fix:planspiel_max_ohne_projekte_1220

**Clé** : `read_from["fix:planspiel_max_ohne_projekte_1220"]` = "an". AUS par défaut. Clé **client seulement** (aucune migration).
Retour : clé absente, illisible ou différente de "an" → les gestes « … auf Maximum » d'avant, à l'octet (rendu, aperçu et pose).
Côté écran, n'agit que là où `planspiel:pupitre_regeln_1217` (et `planspiel:pupitre_motor_1217` pour les Ketten) sont « an ».

**Profil** : Geschäftsführung (`chefin`) seule, comme le Steuerpult de réglage ; les autres profils ne voient aucun bouton de réglage, rien ne change pour eux.

**Pourquoi** : ordre n°68 (ORDRE DU CHEF, 20.12.2026). « Alles auf Maximum (außer Lohn) » et « Alle Ketten auf Maximum » montaient aussi les Abläufe du Bereich Projekte ; or Projekte reste manuel, comme Lohn. Sans ce correctif, les clés `pupitre_regeln_1217` et `pupitre_motor_1217` restent AUS.

**Ce que fait la clé** :
- « Alles auf Maximum » et « <Bereich>: auf Maximum » : aucun Ablauf du Bereich Projekte n'est ajouté au plan (aperçu ET pose). Le Bereich Projekte n'a déjà aucune Selbstständigkeit réglable ici (`BEREICH_VON`). Libellé : « Alles auf Maximum (außer Lohn und Projekte) » ; ligne d'aperçu : « … Lohn und Projekte bleiben manuell. »
- « Alle Ketten auf Maximum » : une Kette qui compte au moins un Ablauf de Projekte n'est pas montée (le serveur règle la Kette entière, membres compris) ; ligne d'aperçu : « Einzeln eingestellte Abläufe, Lohn und Projekte bleiben, wie sie sind. »
- Lohn : exclu comme avant, dans tous les cas.
- Inchangé : un Ablauf de Projekte se règle un par un (Stufe), Geschäftsführung seule et serveur d'accord (`darf`), avec la Probe (`planspiel:pupitre_probe_1218`) ; le serveur plafonne ces Abläufe à 2.

**Pose** : allumer la clé AVANT `planspiel:pupitre_regeln_1217` et `planspiel:pupitre_motor_1217`. Clé AUS : rien ne change.

**Empfehlung: an**
**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
**À allumer avec** : `planspiel:pupitre_1217`, `planspiel:pupitre_regeln_1217`, `planspiel:pupitre_motor_1217`, `planspiel:pupitre_probe_1218`.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_max_ohne_projekte_1220' where key = 'read_from';` (les réglages déjà posés restent ; « Rückgängig » les défait).

**Ce que la clé ne fait PAS** : aucun réglage écrit, aucun serveur touché, jamais la paie.

**Fichiers** : `src/modules/planspiel1215/host/pupitre/{regeln.js, motor.js, PultRegler.jsx, MotorPult.jsx, Pupitre.jsx}`, `host/schalter.js` (`maxOhneProjekteAn`).

**Bancs** : `src/modules/planspiel1215/host/pupitre/__tests__/pupitre-max-ohne-projekte-1220.test.jsx`, plus `pupitre-regeln-1217` et `pupitre-motor-1217`, en `TZ=UTC` et `TZ=Europe/Berlin`.

## Standardwerte
- Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
