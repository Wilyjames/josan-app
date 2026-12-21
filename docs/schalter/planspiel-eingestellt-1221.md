# planspiel:eingestellt_1221

**Clé** : `read_from["planspiel:eingestellt_1221"]` = "an". AUS par défaut, côté client seulement : aucune fonction serveur neuve, aucune migration, aucune écriture.
**Rückweg** : clé absente, illisible ou différente de "an" → les lecteurs du Planspiel rendent l'écran d'hier, à l'octet.

**Pourquoi** : exigences du Chef du 21.12.2026 — « Tous les paramètres possibles du Planspiel doivent avoir un réglage automatique ou un réglage standard et doivent d'abord fonctionner avec ce réglage avant que vienne un réglage manuel » et « … automatique jusqu'au niveau 4 ». Inventaire : `docs/plan-1217/compte2/PLANSPIEL-EINGESTELLT-1221.md` (bus).

**Ce que fait la clé** (module pur `src/modules/planspiel1215/lesen/einstellung1221.js`) :
- **Regelkreis** (`lesen/regelkreis.js`) : un Ziel que la Leitung n'a pas réglé n'est plus « kein eigenes Ziel / nicht gemessen ». Ordre : Manuell (ligne de `zwilling_soll_lesen`) → Automatisch (déduit du Gesamt-Ziel réglé, sinon médiane des 4 meilleures semaines sur 12 si l'hôte passe `anteile`) → Standard (Startwerte du concept ch. 11 ; Gesamt-Ziel 95 %, proposition à valider). Chaque entrée porte `einstellung` = « Standard » | « Automatisch » | « Manuell ».
- **Steuerpult** (`lesen/pupitre.js`) : un Ablauf que personne n'a réglé prend le Standard 4 (au lieu de 1), toujours borné par son plafond ; `einstellung` dit l'origine.
- **Zentrale** (`lesen/zentrale.js`) : la Selbstständigkeit d'un Bereich n'est plus « nicht eingestellt » : réglée → « Manuell », sinon « Stufe 4 · … · Standard ».
- **Ville › Einstellen** (`host/werte.js#werteAus` → `werteEingestellt`, la clé lue sur la carte de l'app ; `host/appDaten.jsx` intouché) : les Ziele de la ville (Gesamt-Ziel, Bahnhöfe 2, 3, 4, 5, 7 ; jamais 6) ont toujours une valeur quand la lecture a réussi ; leur origine est rendue par `werteEingestellt(...).herkunft`. **Paquet 1b** : `werteAus` (AN) la porte en propriété non énumérable `herkunft` ; la ville écrit le mot **Standard / Automatisch / Manuell** dans la fiche d'un réglage (`docs/planspiel-1215/plan/p4-blatt.js`, `p2-motor.js`) et sur l'étiquette « Ziel » des Bahnhöfe (`p1b-app.js`) ; `host/planspiel.gen.js` refait.
- Lecture ratée : « nicht gemessen » / « nicht gelesen », jamais un chiffre.

**Ce que la clé ne fait PAS** : elle ne change aucun niveau d'exécution réelle (Vernetzung, serveur) ; elle n'écrit rien ; aucune paie ; aucun montant.

**Bancs** : `src/modules/planspiel1215/lesen/__tests__/eingestellt-1221.test.js` (Planspiel neuf sans réglage, relevé `lesenEinstellung1221`, Manuell, Automatisch, lecture ratée, clé AUS, concordance des copies pures).

**Paquet 3 (signaux reliés, même clé)** : `src/modules/planspiel1215/lesen/signalAblauf1221.js` (`lesenSignalAblauf1221`) relie chaque signal V2 (`signale1216/signalPlan.js`) à son Ablauf, déduit du `Ablauf#Schritt` déjà au catalogue : Schritt 1 = « startet », Schritt > 1 = « meldet », « * » = jeder Schritt, sinon la raison `ohneAblauf` (jamais un lien inventé). Ereignisse : seuls les départs du serveur (`START_ZIEL` = `n3_ereignis_start_ziel`). Branché dans `host/leser.js#alleLesen` → `lesen.signalAblauf` (AUS : champ absent). Banc : `lesen/__tests__/signalAblauf1221.test.js`.
Reste (décision serveur, COORD2) : `arbeitsunfall` ne démarre aucun Ablauf côté serveur (la ville `daten.json` dit le contraire) ; `chat_problem` (clé `zwilling:chat_ereignis_1219`) n'est pas dans `EREIGNISSE`.
