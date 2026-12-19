# fix:planspiel_null_1218

**Clé** : `read_from["fix:planspiel_null_1218"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel — „Mein Zwilling“, Reiter „Planspiel“, Inneres eines Elements (allgemeine Ansicht, Mitarbeiter, Zwilling, Wochenplan).
**Rückweg** : clé absente, illisible ou différente de "an" → chaque fonction de `src/lib/fixPlanspielNull1218.js` rend null ; dans les vues, chaque appel est « f(…) || ancien » ou « f(…) ? nouveau : ancien » → le rendu d'avant, à l'octet (banc ①).

**Pourquoi** : relevé QUELLEN du 19.12 (chaque intérieur rendu SANS aucune source) : la vue générique de PLANSPIEL-2 écrivait « 0 Objekte », « Objekte 0 », « 0 Abläufe laufen », « Signale 0 », « Abläufe 0 Keine Abläufe. », et le Wochenplan de PLANSPIEL-3 « niemand gesperrt », alors que la source n'avait pas été lue. Règle du Chef (« nicht gelesen » au lieu de 0), arbitrage COORD 19.12 00:43Z.

**Ce que fait la clé** :
- Objekte (compteur et section) : liste vide ET le lecteur a déclaré une source non lue (`modell.nichtGelesen`, hors « signale ») → « nicht gelesen » / « Objekte: nicht gelesen. ».
- Abläufe laufen (compteur) et section Abläufe : même règle → « nicht gelesen » / « Abläufe: nicht gelesen. ».
- Signale (compteur et section) : liste vide ET aucune source de signaux (`signale`, `meldungen`, `live`) n'est « gelesen » → « nicht gelesen » / « Signale: nicht gelesen. » (un lecteur sans source de signaux — Mitarbeiter, Zwilling — n'a lu aucun signal).
- Gesperrt (Wochenplan) : `stand.quellen.sperren` présent et pas « gelesen » → « Sperren: nicht gelesen ».
- Une liste LUE et vide garde 0 et « niemand gesperrt ». Les Gesten (catalogue compilé, pas une source) gardent leur compte.

**Fichiers** : `src/lib/fixPlanspielNull1218.js` (nouveau) ; lignes complétées, aucune ajoutée : `lesen/innen/ansicht/InnenAnsicht.jsx` (import, compteurs Objekte / Abläufe laufen / Signale, sections Objekte / Abläufe / Signale), `lesen/innen/ansicht/wochenplan.jsx` (import, « Gesperrt »). PLANSPIEL, PLANSPIEL-2 et PLANSPIEL-3 prévenus (via COORD).

**Ce que la clé ne fait PAS** : aucune lecture, aucune écriture, aucun lecteur changé (les modèles sont les mêmes), aucun fichier épinglé touché.

**Banc** : `src/lib/__tests__/fix-planspiel-null-1218.test.jsx` (① AUS : fonctions nulles + forme « || / ? » de chaque appel ; ② AN : les intérieurs des 18 domaines rendus sans source n'affichent plus aucun 0 ; ③ listes lues et vides : 0 reste ; ④ Wochenplan).
