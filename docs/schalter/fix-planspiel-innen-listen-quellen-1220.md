# fix:planspiel_innen_listen_quellen_1220

**Clé** : `read_from["fix:planspiel_innen_listen_quellen_1220"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel — „Mein Zwilling“, Reiter „Planspiel“, Inneres eines Mitarbeiters („Unterkunft“, „Fahrgemeinschaft“). Le Mitarbeiter n'a pas de Planspiel.
**Rückweg** : clé absente, illisible ou différente de "an" → `innenListenQuellen()` (host/innenListen1220.js) rend le MÊME objet qu'il a reçu : rien n'est lu, le modèle de l'intérieur est celui d'avant (banc `innen-listen-1220` ① : égalité d'objet, aucune lecture appelée ; `innenLesen` rend les mêmes objets que le lecteur sur les mêmes sources). Pour revenir en arrière : mettre la clé à AUS (ou la retirer), sans déploiement.

**Pourquoi** : rapport PLANSPIEL-PROD-1220 § 4, points 13 et 14 : les listes à plat Unterkunft et Fahrgemeinschaft de l'intérieur Mitarbeiter n'étaient lues par personne (`NICHT_HIER`, host/innenQuellenJe.js) : « nicht gelesen » en permanence, alors que l'app a déjà les deux lectures.

**Ce que fait la clé** : à l'ouverture d'un intérieur Mitarbeiter, et seulement si le profil a l'écran de la source (`unterkunft` / `fahrgemeinschaft`, comme `darfInnen`), appelle les lectures EXISTANTES (`unterkunftRepository.liste()`, `fahrgemeinschaftRepository.liste()`, les mêmes que les écrans) et les ramène à la liste blanche du lecteur :
- Unterkunft : `{ ma, von, bis }` — l'id de la personne et la période ; ni nom, ni lieu, ni ville, ni prix, ni lit ;
- Fahrgemeinschaft : `{ ma, datum, rolle }` — fahrer ou mitfahrer ; ni itinéraire, ni véhicule, ni Baustelle ;
- une personne sans id (nom seul) n'est pas sortie ; une lecture qui échoue ou rend une erreur ne pose pas la source (« nicht gelesen », jamais 0) ; une table vide en prod donne une liste lue et vide (« keine in KW n », réel).
Les listes sont rendues par la vue du lot A (`fix:planspiel_innen_listen_1220`) et par la vue Mitarbeiter d'avant (Unterkunft, Fahrgemeinschaft).

**Ce que la clé ne fait PAS** : aucune écriture (ni insert, update, upsert, delete, rpc, ni file d'envoi : seul `.liste()` est appelé, banc ③) ; aucune paie, aucun montant, aucun motif d'absence, aucune ville ; aucun fichier épinglé ; Tankanfragen, Tagesberichte, LN, Material, Lager, Fahrzeuge, Sperren, Fahrten, tbStand et Signale ne sont PAS lus ici (pas de lecture sans écriture ou sans paie adjacente, ou pas de table : liste de COORD3, rapport de lot).

**Empfehlung** : an (avec `fix:planspiel_innen_listen_1220`, après `planspiel:innen_ansicht_1218` et `planspiel:innen_mitarbeiter_1218`).
**Lohn/Projekte** : manuell, auf Wunsch des Chefs — cette clé n'y touche pas.
**À allumer avec** : `planspiel:innen_ansicht_1218`, `planspiel:innen_mitarbeiter_1218`, `fix:planspiel_innen_listen_1220`.

**Fichiers** : `src/modules/planspiel1215/host/innenListen1220.js` (neuf), `src/modules/planspiel1215/host/innen.js` (1 import, 1 appel dans `innenLesen`) ; banc `host/__tests__/innen-listen-1220.test.js`.

**Bancs** : `innen-listen-1220.test.js` — ① AUS (même objet, 0 lecture, pour toute valeur non « an » et carte illisible) ; ② AN : droit par source, lecture qui échoue, table vide, `innenLesen` AUS = lecteur seul ; ③ seul `.liste()` des deux dépôts, aucune écriture ; ④ bout en bout : bureau = les listes de la KW, Mitarbeiter = « Du » seul, aucun lieu ni motif.

**Standardwerte** : `fix:planspiel_innen_listen_quellen_1220` = aus (absente = aus).
