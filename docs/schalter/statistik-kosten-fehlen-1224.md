# statistik:kosten_fehlen_1224 : « In diesen Kosten fehlt: … »

**Clé** : `read_from["statistik:kosten_fehlen_1224"] = "an"`. Absente ou « aus » : l'écran d'hier.

**Écrans** : Statistik, Rentabilität et Kosten. Une seule ligne calme dit ce qui n'a pas encore de montant : « 16 Artikel ohne Preis », « 4 Fahrzeuge ohne Kosten » … Un clic montre les entrées, le suivant ouvre l'entrée ; un article s'ouvre directement dans son formulaire, avec le champ « Preis ». Rien ne manque : pas de ligne. Un domaine pas lu est nommé, jamais compté comme 0.

**Même calcul que Wily** (« Welche Kosten fehlen? », « Welche Artikel haben keinen Preis? », sous `josan:zwilling_eins_1223`) : `src/modules/statistik/kostenFehlen1224.js`. Aucun droit changé : chaque profil ne lit que ce que le serveur lui donne, et ne peut cliquer que vers un écran de son menu.

**Rückweg** : « aus » ; la ligne de base (fehltInKosten1224.js) reste, sans la liste à ouvrir.

**Empfehlung: an**

**Banc** : `src/lib/assistent/wissen/fragen/__tests__/kosten-fehlen-1224.test.js`, `src/__tests__/josan-handeln-1223/kosten-eintragen-1224.test.js`, `src/modules/statistik/__tests__/kosten-fehlen-zeile-1224.test.jsx` ; app montée : `scripts/josan-handeln-1223/kosten-fehlen.mjs`.
