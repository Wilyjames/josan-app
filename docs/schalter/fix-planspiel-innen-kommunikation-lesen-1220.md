# fix:planspiel_innen_kommunikation_lesen_1220

**Clé** : `read_from["fix:planspiel_innen_kommunikation_lesen_1220"]` = "an". Livrée AUS.
**Retour** : clé absente, illisible ou différente de "an" → `host/innenQuellenJe.js#innenQuellenJe` n'ajoute aucune lecture pour Kommunikation et rend l'objet reçu tel quel (le même objet) : l'intérieur est celui d'avant, à l'octet (banc ①, `renderToStaticMarkup` avant/après).
**Profil** : Büro-Profile mit Planspiel und der Ansicht „msgs“ (Nachrichten) — „Mein Zwilling“, Reiter „Planspiel“, Inneres eines Kommunikation-Elements. Ein Mitarbeiter hat kein Planspiel.

**Pourquoi** : rapport PLANSPIEL-PROD-1220 § 4 point 8 (ordre n°71, PS-C3) — l'intérieur Kommunikation était VIDE : les sources `nachrichten` et `faeden` n'étaient lues par personne (« aucune lecture de l'app »).

**Ce que fait la clé** : à l'ouverture de l'intérieur Kommunikation, l'hôte lit la liste des Direktnachrichten par LA MÊME lecture que l'écran Dispo-Team (`sGet("state:dispomsgs")`, comme `legacy/App.jsx`) et la réduit aux EN-TÊTES :
- gardé : l'art de la Nachricht, la date, « dringend », l'état de l'Aufgabe (offen / erledigt), le fil (clé calculée en mémoire, remplacée par une empreinte par le lecteur) → le lecteur compte par fil : Nachrichten der KW, dringend, Aufgaben offen, Umfragen ;
- jamais passé : le texte, le titel, l'expéditeur et les destinataires (noms et adresses), les pièces, les réactions, les réponses, les citations, les liens. Un fil direct n'est jamais nommé (« Direktnachricht »).
- Droits de l'app : (1) le droit « nachrichten » de la matrice des droits (`roles.js`, sans trace de refus, sans écriture) ; sans ce droit, sans profil de la Disposition ou sans identité : « nicht gelesen » ; (2) SEULEMENT les fils où la personne connectée est participante, pour tous les profils — un fil d'autrui n'est jamais lu ; (3) une Erinnerung encore « geplant » n'est visible que pour son auteur ; (4) une Nachricht zurückgezogen n'est pas comptée.
- Données absentes (lecture en échec, valeur qui n'est pas une liste) : « nicht gelesen », jamais 0. Une liste vide LUE : 0 réel.
- Une seule lecture alimente les deux sources.
- `signale` reste « nicht gelesen » (la file des signaux n'a pas de lecture sous cette forme : lot PS-C6).

**Ce que la clé ne fait PAS** : aucune écriture (ni insert, update, upsert, delete, ni rpc, ni file d'envoi, ni marquage « gelesen », ni Zustellung), aucune minuterie, aucune paie, aucun Projekte, aucun motif d'absence, aucune ville, aucun id technique à l'écran, aucun fichier épinglé touché (`PlanspielTor.jsx`, `App.jsx`, `styles.js` inchangés), aucune migration, aucun CSS.

**Empfehlung** : an — nach Relecture. Reihenfolge: nach `planspiel:innen_quellen_1218` (bereits an). Lohn/Projekte : manuell, auf Wunsch des Chefs.
**Rückweg** : Schlüssel auf „aus“ (oder entfernen) → der Planspiel-Innenraum Kommunikation ist wieder der von gestern (leer, „nicht gelesen“). Keine Daten, keine Migration, nichts zu bereinigen.
**À allumer avec** : `planspiel:innen_quellen_1218` (AN, Voraussetzung : sans elle `innenQuellenJe` ne lit rien) et `planspiel:innen_kommunikation_1218` + `planspiel:innen_ansicht_1218` (AN en prod). Aucune autre clé.

**Fichiers** : `src/modules/planspiel1215/host/kommunikationQuelle.js` (neu), `host/innenQuellenJe.js` (+ `JE_KOMMUNIKATION`, une ligne dans `innenQuellenJe`), `host/schalter.js` (la clé).
**Bancs** : `src/modules/planspiel1215/host/__tests__/kommunikation-lesen-1220.test.js` (① AUS = octet, ② AN = en-têtes, ③ forme passée, ④ droits et fils propres, ⑤ « nicht gelesen » vs 0, ⑥ vue du lecteur, ⑦ lecture seule, ⑧ fiche) ; bancs existants de l'intérieur : `lesen/innen/__tests__/kommunikation.test.js`, `host/__tests__/innen-quellen-je-1218.test.js`.
**Standardwerte** : `fix:planspiel_innen_kommunikation_lesen_1220` = aus ; aucune autre valeur.
