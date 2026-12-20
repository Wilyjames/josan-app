# fix:planspiel_innen_finanzen_lesen_1220

**Clé** : `read_from["fix:planspiel_innen_finanzen_lesen_1220"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel und mit einer der Ansichten „Finanzen“, „Rentabilität“, „Bilanz“, „Monat“ oder „Quartal“ — „Mein Zwilling“, Reiter „Planspiel“, Klick auf einen Finanzen-Eintrag (Intérieur Finanzen). Der Mitarbeiter hat kein Planspiel.
**Rückweg** : clé absente, illisible ou différente de "an" → `innenQuellenJe` ne consulte aucun plan pour le domaine « finanzen » et rend le même objet qu'hier ; l'intérieur Finanzen dit « rechnreg: nicht gelesen », à l'octet (banc ①, rendu comparé à la capture de la prod 437ee538df faite avant le lot).

**Pourquoi** : rapport PLANSPIEL-PROD-1220 § 2.3 et § 4 (point 9) — l'intérieur Finanzen (45 éléments) restait presque vide en prod : le Rechnungsausgang (registre `state:rechnreg`, importé de l'Excel) n'avait pas de dépôt de lecture (`NICHT_HIER.rechnreg`, host/innenQuellenJe.js).

**Ce que fait la clé** :
- Un dépôt de lecture neuf, `rechnungsausgangLeseRepository` (une seule méthode, `lesen`), lit la clé `state:rechnreg` par `sGet` — la lecture que l'app fait déjà (App, Statistik, LV-Tracker). À l'ouverture de l'intérieur Finanzen (seulement si le profil a l'une des vues du lecteur, et sous `planspiel:innen_quellen_1218` AN), l'hôte passe son résultat au lecteur sous le nom `rechnreg`.
- Seules les colonnes que le lecteur nomme sortent : `nr`, `datum`, `anr`, `von`, `bis`, `zeitraumText`, `netto`, `brutto`, `eingB`, `eingNetto`, `offen`, `kunde`, `baustelle`, `faellig`, `status`, `ersatzNr`, `nichtMehrImRegister` — les montants sont ceux des FACTURES CLIENTS du registre. Toute autre colonne est écartée à la source.
- Lecture qui échoue, valeur absente ou illisible → « rechnreg: nicht gelesen » (jamais 0). Un registre lu avec 0 ligne est un vrai « 0 Rechnungen ».
- Le tampon « Stand hh:mm » de l'intérieur (`concept:v2_quellen_1218`) porte l'heure de cette lecture.

**Ce que la clé ne fait PAS** : aucun montant de paie, aucun module de paie, aucun Mitarbeiter ; aucune écriture (ni `sSet`, ni insert, update, upsert, delete, ni rpc qui écrit, ni file d'envoi, ni cloche) ; aucun Schicht-Abgleich ; aucun id technique ni ville à l'écran ; aucune migration, aucune table, aucun droit nouveau ; aucun fichier épinglé touché ; styles.js intact ; aucune autre source (`baustellen` et `signale` gardent leur état d'hier).

**Empfehlung: an** — après le RELU-OK de K-REVUE. Rien d'inventé, lecture seule, hors paie et hors Projekte. Rend vivant un intérieur qui était vide.
**À allumer avec** : `planspiel:innen_quellen_1218` (déjà « an » en prod) et `planspiel:innen_finanzen_1218` (« an »). Sans eux, la clé n'agit pas.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_innen_finanzen_lesen_1220' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant de paie ; ni projet.

**Fichiers** :
- `src/modules/planspiel1215/host/innenFinanzenLesen1220.js` (nouveau) : la clé, le dépôt de lecture, le tri des colonnes.
- `src/modules/planspiel1215/host/innenQuellenJe.js` : 2 lignes (import ; le plan « finanzen » seulement si la clé est AN et que la table d'hier est celle du dépôt).
- `docs/schalter/fix-planspiel-innen-finanzen-lesen-1220.md` (cette fiche).
- Banc : `src/modules/planspiel1215/host/__tests__/innen-finanzen-lesen-1220.test.jsx` et sa capture `fixtures/innen-finanzen-lesen-1220.vorher.txt`.
- Non régénérés (au train, par les scripts C) : `fichenIndex.json`, `schalterManifest.json`.

**Bancs** : `innen-finanzen-lesen-1220.test.jsx` — ① AUS = même objet, rien n'est lu, rendu identique à la capture d'avant le lot (4 profils) ; ② AN : le dépôt remplit l'intérieur, aucune colonne hors liste ; ③ données absentes → « nicht gelesen », registre à 0 ligne → 0 réel ; ④ sans la vue Finanzen rien n'est lu ; ⑤ aucune écriture (`sSet` jamais appelé, seule la clé `state:rechnreg` est lue, le dépôt n'a que `lesen`, la source n'importe aucun module de l'app ni de paie). Bancs existants de l'intérieur : `innen-quellen-je-1218`, `innen-1218`, `innen-quellen-stempel-1218`, `lesen/innen/__tests__/finanzen.test.js`.

**Standardwerte** : clé absente = AUS ; aucune valeur par défaut posée ; aucune ligne dans `app_config` tant que la clé n'est pas allumée.
