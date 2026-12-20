# fix:regler_ketten_einzeln_1220

**Clé** : `read_from["fix:regler_ketten_einzeln_1220"]` = "an". AUS par défaut. Clé **client seulement** (aucune migration, aucun serveur touché).
Retour : clé absente, illisible ou différente de "an" → l'écran « Ketten » de l'écran Regler et la porte `kette` du Steuerpult, à l'octet (rendu et appels).

**Profil** : Geschäftsführung (`chefin`) allein, comme l'écran « Ketten » et le Steuerpult pour poser une Stufe ; les autres profils ne voient aucun bouton de Stufe, pour eux rien ne change.

**Pourquoi** : ordres n°68, n°72 et n°73 (ORDRE DU CHEF : Projekte n'est jamais automatisé). Le serveur `zwilling_kette_stufe_setzen` pose la Stufe d'une Kette ENTIÈRE, tous les membres compris, et n'a aucune garde pour Projekte. `fix:planspiel_ketten_einzeln_1220` a fermé ce risque dans « Motor einstellen » du Steuerpult. Il restait le 2e chemin : l'écran « Ketten » de l'écran Regler (`vernetzung:kette_1217`, « an » en prod), dont chaque ligne gardait ses boutons de Stufe 0 à 5, Projekte compris.

**Ce que fait la clé** :
- Une ligne de Kette qui compte au moins un Ablauf (hors paie) du Bereich Projekte n'a plus aucun bouton de Stufe. Elle affiche « Enthält Projekte-Abläufe: einzeln einstellen ». Les autres Ketten gardent leurs boutons.
- TOUT appel de la porte « Kette » par l'écran Regler et par la porte `kette` de `pultPorten.js` (donc aussi par le Steuerpult) refuse une telle Kette, sans aucun appel au serveur : retour `{ fehler: true, code: "einzeln" }`. La garde se relit au moment de l'appel, pas seulement au rendu.
- Le Bereich de chaque membre se lit dans le fichier généré du Steuerpult (`pupitre.gen.json`), même règle que `istProjekteAblauf` (`host/pupitre/motor.js`) : un membre inconnu compte comme Projekte (fermé par défaut). Une Kette inconnue du catalogue est refusée.
- Les Abläufe pris UN PAR UN restent réglables (« Abläufe zeigen », Stufe propre, Grund obligatoire) : la règle ne vise que la Kette entière.

**Ce que la clé ne couvre PAS** : le serveur reste sans garde pour Projekte (un appel direct à `zwilling_kette_stufe_setzen` hors de cette app n'est pas arrêté).

**Appelants de `zwilling_kette_stufe_setzen`** (code de l'app) : `KettenRegler.jsx` (porte par défaut, bouton de la ligne) et `pultPorten.js` (porte `kette`, utilisée par « Motor einstellen », déjà gardé par `fix:planspiel_ketten_einzeln_1220`). Aucun autre.

**Pose** : après le déploiement, allumer cette clé ; elle ne dépend d'aucune autre. Clé AUS : rien ne change.

**Empfehlung: an**
**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
**À allumer avec** : `fix:planspiel_ketten_einzeln_1220` (le même risque dans le Steuerpult) ; l'écran « Ketten » se monte sous `vernetzung:kette_1217`.
**Rückweg** : `update public.app_config set value = value - 'fix:regler_ketten_einzeln_1220' where key = 'read_from';` (les réglages déjà posés restent).

**Fichiers** : `src/modules/zwillingRegler/vernetzung/{ketteEinzeln.js (neuf), KettenRegler.jsx, pultPorten.js}`.

**Bancs** : `src/modules/zwillingRegler/vernetzung/__tests__/regler-ketten-einzeln-1220.test.jsx`, plus `src/lib/vernetzung/__tests__/kette-v4.test.jsx`, `pupitre-ketten-einzeln-1220` et `pupitre-max-ohne-projekte-1220` en non-régression, en `TZ=UTC` et `TZ=Europe/Berlin`.

## Standardwerte
- Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
