# fix:planspiel_ketten_einzeln_1220

**Clé** : `read_from["fix:planspiel_ketten_einzeln_1220"]` = "an". AUS par défaut. Clé **client seulement** (aucune migration, aucun serveur touché).
Retour : clé absente, illisible ou différente de "an" → le Steuerpult du hotfix `fix:planspiel_max_ohne_projekte_1220`, à l'octet (rendu, aperçu et pose) ; et, si cette clé-là est AUS aussi, la prod, à l'octet.
N'agit que si `fix:planspiel_max_ohne_projekte_1220` est AUSSI « an », et seulement là où `planspiel:pupitre_regeln_1217` (et `planspiel:pupitre_motor_1217` pour « Motor einstellen ») sont « an ».

**Profil** : Geschäftsführung (`chefin`) allein, wie das Steuerpult zum Einstellen; die anderen Profile sehen keine Einstellknöpfe, für sie ändert sich nichts.

**Pourquoi** : ordres n°68 et n°72 (ORDRE DU CHEF : Projekte n'est jamais automatisé) ; relecture K-REVUE-6, point bloquant R2-b pour `planspiel:pupitre_motor_1217`. Dans « Motor einstellen », chaque ligne de Kette gardait ses boutons de Stufe 0 à 4. Un clic aurait réglé d'un coup TOUS les membres de la Kette, Abläufe de Projekte compris (le serveur `zwilling_kette_stufe_setzen` règle la Kette entière). Le serveur n'a aucune garde pour Projekte : `zwilling_ablauf_stufe_setzen` accepte 0 à 5. La garde n'existe que dans le client.

**Ce que fait la clé** :
- Une ligne de Kette qui compte au moins un Ablauf de Projekte n'a plus aucun bouton de Stufe (ni pose directe, ni aperçu de la Probe). Elle affiche « Enthält Projekte-Abläufe: einzeln einstellen ». Les autres Ketten gardent leurs boutons.
- Aucun appel de pose ne part pour une telle Kette, par aucun chemin de « Motor einstellen » : bouton de ligne, « Alle Ketten auf Maximum », « Ketten: Rückgängig ». Un plan qui en contient une n'envoie rien du tout.
- Le Bereich de chaque membre se lit dans le fichier généré du Steuerpult (`pupitre.gen.json`), pas dans la liste affichée. Un membre inconnu de ce fichier compte comme Projekte (fermé par défaut).
- Quand le Bereich Projekte est choisi, le bouton « Projekte: auf Maximum » n'apparaît pas (il donnait un plan vide, et l'écran disait à tort « Hier steht schon alles am Maximum. »).
- Au 2e « Alle Ketten auf Maximum », si des Ketten ont été écartées à cause de Projekte, l'écran dit « Projekte bleibt manuell (n Ketten nicht angehoben). » au lieu de « Alle Ketten stehen schon am Maximum. ».
- Un Ablauf de Projekte se règle toujours un par un (Stufe), Geschäftsführung seule et serveur d'accord, avec la Probe.

**Ce que la clé ne couvre PAS** : l'écran « Ketten » de l'écran Regler (`KettenRegler.jsx`, clé `vernetzung:kette_1217`) pose aussi `zwilling_kette_stufe_setzen`, hors du Steuerpult : il garde ses boutons. Et le serveur reste sans garde pour Projekte.

**Pose** : allumer `fix:planspiel_max_ohne_projekte_1220` d'abord, puis cette clé, AVANT `planspiel:pupitre_motor_1217`. Clé AUS : rien ne change.

**Empfehlung: an**
**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
**À allumer avec** : `fix:planspiel_max_ohne_projekte_1220`, `planspiel:pupitre_1217`, `planspiel:pupitre_regeln_1217`, `planspiel:pupitre_motor_1217`, `planspiel:pupitre_probe_1218`.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_ketten_einzeln_1220' where key = 'read_from';` (les réglages déjà posés restent ; « Rückgängig » les défait).

**Fichiers** : `src/modules/planspiel1215/host/pupitre/{motor.js, MotorPult.jsx, PultRegler.jsx, Pupitre.jsx}`, `host/schalter.js` (`kettenEinzelnAn`).

**Bancs** : `src/modules/planspiel1215/host/pupitre/__tests__/pupitre-ketten-einzeln-1220.test.jsx`, plus `pupitre-max-ohne-projekte-1220`, `pupitre-regeln-1217` et `pupitre-motor-1217`, en `TZ=UTC` et `TZ=Europe/Berlin`.

## Standardwerte
- Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
