# fix:planspiel_innen_antraege_lesen_1220

**Clé** : `read_from["fix:planspiel_innen_antraege_lesen_1220"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel und mit der Ansicht „Anträge“ (`antr`) — „Mein Zwilling“, Reiter „Planspiel“, Klick auf einen Antrags-Eintrag (Intérieur Anträge). Der Mitarbeiter hat kein Planspiel ; er sieht sich selbst als „Du“ (Regel der Lecteurs, `nurSelbst`).
**Rückweg** : clé absente, illisible ou différente de "an" → `innenQuellenJe` ne consulte aucun plan pour le domaine « antraege » et rend le même objet qu'hier ; l'intérieur Anträge dit « antraege: nicht gelesen », à l'octet (banc ①, rendu comparé à la capture de la prod 437ee538df faite avant le lot).

**Pourquoi** : rapport PLANSPIEL-PROD-1220 § 2.3 et § 4 (point 10) — l'intérieur Anträge (15 éléments) restait presque vide en prod : la seule lecture existante, `sonstigeAntraegeRepository.uebersicht()`, fait d'abord un Schicht-Abgleich qui peut ÉCRIRE ; elle n'est donc pas appelée (`NICHT_HIER.antraege`, host/innenQuellenJe.js).

**Ce que fait la clé** :
- À l'ouverture de l'intérieur Anträge (et seulement si le profil a la vue `antr`, et sous `planspiel:innen_quellen_1218` AN), l'hôte lit UNE clé de l'app : `state:sonstige_antraege`, par `sGet` — la lecture que l'app fait déjà pour sa liste d'Anträge (`kv.uebersicht`) et pour le Papierkorb. Aucun dépôt d'écriture n'est importé.
- Seuls les champs que le lecteur nomme sortent : `id`, `mitarbeiterId`, `name`, `typ`, `status`, `zielMitarbeiterId`, `createdAt`, `updatedAt`. Jamais le montant, le motif, la note de traitement, le motif du collègue, le fichier, les déductions. Les Check-ins ne sont pas lus.
- Un Antrag de paie (Vorschuss …) ne sort pas du tout, pas même compté ; un Antrag supprimé (Papierkorb) non plus ; une absence s'écrit « Abwesenheit », jamais son motif (règles du lecteur `lesenInnenAntraege`, inchangé).
- Lecture qui échoue, valeur absente ou illisible → « antraege: nicht gelesen » (jamais 0). Une liste vide LUE est un vrai « 0 ».
- Le tampon « Stand hh:mm » de l'intérieur (`concept:v2_quellen_1218`) porte l'heure de cette lecture.

**Ce que la clé ne fait PAS** : aucune écriture (ni `sSet`, ni insert, update, upsert, delete, ni rpc qui écrit, ni file d'envoi, ni cloche) ; **aucun Schicht-Abgleich** ; aucun montant ; aucun motif d'absence ; aucun id technique ni ville à l'écran ; aucune migration, aucune table, aucun droit nouveau ; aucun fichier épinglé touché ; styles.js intact ; aucune autre source (`signale` reste « nicht gelesen », voir PS-C6).

**Empfehlung: an** — après le RELU-OK de K-REVUE. Rien d'inventé, lecture seule, hors paie et hors Projekte. Rend vivant un intérieur qui était vide.
**À allumer avec** : `planspiel:innen_quellen_1218` (déjà « an » en prod) et `planspiel:innen_antraege_1218` (« an »). Sans eux, la clé n'agit pas.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_innen_antraege_lesen_1220' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant ni aucune paie ; ni projet.

**Fichiers** :
- `src/modules/planspiel1215/host/innenAntraegeLesen1220.js` (nouveau) : la clé, la lecture pure, le tri des champs.
- `src/modules/planspiel1215/host/innenQuellenJe.js` : 2 lignes (import ; le plan « antraege » seulement si la clé est AN et que la table d'hier est celle du dépôt).
- `docs/schalter/fix-planspiel-innen-antraege-lesen-1220.md` (cette fiche).
- Banc : `src/modules/planspiel1215/host/__tests__/innen-antraege-lesen-1220.test.jsx` et sa capture `fixtures/innen-antraege-lesen-1220.vorher.txt`.
- Non régénérés (au train, par les scripts C) : `fichenIndex.json`, `schalterManifest.json`.

**Bancs** : `innen-antraege-lesen-1220.test.jsx` — ① AUS = même objet, rien n'est lu, rendu identique à la capture d'avant le lot (3 profils) ; ② AN : la lecture remplit l'intérieur, ni Vorschuss, ni supprimé, ni champ interdit ; ③ données absentes → « nicht gelesen », liste vide lue → 0 réel ; ④ sans la vue « antr » rien n'est lu ; ⑤ aucune écriture (`sSet` jamais appelé, seule la clé `state:sonstige_antraege` est lue, la source n'importe ni dépôt ni module de paie). Bancs existants de l'intérieur : `innen-quellen-je-1218`, `innen-1218`, `antraege-tuer-1219`, `innen-quellen-stempel-1218`, `lesen/innen/__tests__/antraege.test.js`.

**Standardwerte** : clé absente = AUS ; aucune valeur par défaut posée ; aucune ligne dans `app_config` tant que la clé n'est pas allumée.
