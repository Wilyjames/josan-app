# fix:planspiel_ablauf_ohne_pfad_1220

**Clé** : `read_from["fix:planspiel_ablauf_ohne_pfad_1220"]` = "an". AUS par défaut. Clé **client seulement** (aucune migration, aucune lecture, aucune écriture).
Retour : clé absente, illisible ou différente de "an" → l'intérieur Ablauf d'avant, à l'octet (modèle et HTML identiques).
N'agit que là où `planspiel:ablauf_innen_1218` est « an » (c'est le cas en prod).

**Profil** : jedes Büro-Profil mit Planspiel — „Mein Zwilling“, Reiter „Planspiel“, Inneres eines Ablaufs. Der Mitarbeiter hat kein Planspiel.

**Pourquoi** : relecture K-REVUE-7 (ordres n°68 et n°71, ordre n°73 « URGENT »). Dans l'intérieur d'un Ablauf, chaque pas montrait « Bildschirm : src/modules/…jsx:231 », un chemin de code du catalogue. Règle du Chef : aucun code technique en texte.

**Ce que fait la clé** (`lesen/innen/ablauf.js`, lue dans `quellen.karte`) :
- la ligne « Bildschirm » d'un pas disparaît : aucun chemin, nom de fichier ni numéro de ligne à l'écran. Aucun nom allemand d'écran n'existe dans le code (le catalogue mélange chemins et noms de composants) : la ligne n'est donc pas remplacée, rien n'est inventé.
- un titre d'Ablauf qui porte un nom de fichier (un seul dans le catalogue : « Nachrichten aus App.jsx übernehmen ») prend le titre de son premier pas, texte du catalogue : « Nachrichten aus dem Showroom übernehmen ». Sans pas utilisable : « Ablauf ».
- la liste des Abläufe (`lesen/liste.js`) prend le même titre que l'intérieur (`_innen.js#ablaufTitelVon`) ; l'hôte (`liste/stadt.js`) ajoute `ablaufOhnePfadAn` aux sources seulement si la clé est « an » ;
- le reste de l'intérieur est identique. Une heure dans un titre (« 16:00 ») n'est pas touchée.

**Empfehlung: an**
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** (La paie n'a aucun pas montré ; Projekte n'est pas touché.)
**À allumer avec** : `planspiel:ablauf_innen_1218` (déjà « an » en prod). Aucune autre clé n'est requise.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_ablauf_ohne_pfad_1220' where key = 'read_from';` (rien ne reste en base).

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun hôte changé, aucun fichier épinglé touché ; `InnenAnsicht.jsx` non touché (une valeur absente n'est pas dessinée). Les autres écrans qui listent le titre de cet Ablauf ne sont pas touchés.

**Fichiers** : `src/modules/planspiel1215/lesen/innen/_innen.js` (`ABLAUF_OHNE_PFAD_SCHALTER`, `ablaufOhnePfadAn`, `PFAD_IM_TEXT`), `lesen/innen/ablauf.js`, `lesen/liste.js`, `liste/stadt.js`.

**Bancs** : `src/modules/planspiel1215/lesen/innen/__tests__/ablauf-ohne-pfad-1220.test.jsx` (① la clé : seulement « an » ; ② AUS = même modèle et même HTML sur 5 profils, avec contre-épreuve : l'ancien chemin y est ; ③ AN = texte rendu sans « src/ », « .jsx », « .js », « fichier:ligne », aucune valeur `ecran`, reste inchangé ; ④ le titre à nom de fichier ; ⑤ la liste : AUS identique, AN même titre que l'intérieur ; ⑥ l'hôte n'ajoute la clé que si « an »). Plus les bancs existants des fichiers touchés, assertions inchangées. `TZ=UTC` et `TZ=Europe/Berlin`.

## Standardwerte
- Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
