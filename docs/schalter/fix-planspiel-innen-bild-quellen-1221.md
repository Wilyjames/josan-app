# fix:planspiel_innen_bild_quellen_1221

**Clé** : `read_from["fix:planspiel_innen_bild_quellen_1221"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : tout profil qui ouvre, en vue dessinée « nur Bild » (concept:planspiel_innen_univers_1220 + fix:planspiel_innen_nur_bild_1220 AN), l'intérieur Baustelle, Mitarbeiter ou un profil (Zentrale › Profile).
**Rückweg** : clé absente, illisible ou ≠ "an" → universModell prend l'adaptateur d'hier ; innenLesen ne lit pas les domaines d'un profil (champ `bild1221` absent) ; le dessin d'hier à l'octet (bancs `univers/__tests__/univers-nur-bild-aus-1220.test.jsx`, `_nurBildRef.json`, et `host/__tests__/innen-angezeigt-1221.test.jsx` partie AUS). SQL : `update public.app_config set value = value - 'fix:planspiel_innen_bild_quellen_1221' where key = 'read_from';`

**Pourquoi** : plainte du Chef (21.12) « Pourquoi les intérieurs ne sont pas faits ? » / « pourquoi vous me faites des trucs fictifs ? ». Le banc du chemin AFFICHÉ (moteur de la ville → vue « nur Bild ») prouve que les lectures 1220 arrivent dans le modèle mais que le dessin les jetait : le matériel des Schichten (Baustelle), les LN, Tagesberichte, Unterkunft, Fahrgemeinschaft d'un Mitarbeiter ; et 16 profils sur 17 ne montraient que le tableau du catalogue (« Zusammenarbeit laut Ablauf ») avec « Objekte: nicht gelesen. ».

**Ce que la clé fait** :
- Baustelle : une maison par ligne de matériel d'une Schicht (« Material der Schichten », date TT.MM.JJJJ) ; chaque Schicht et son matériel portent le lien de leur Kasten dans le Wochenplan (« Kasten im Wochenplan öffnen », l'objet lui-même) ; chaque maison porte l'id que les Abläufe du lecteur connaissent (gestes justes).
- Mitarbeiter : maisons LN, Tagesberichte, Unterkunft, Fahrgemeinschaft LUES de la personne (une source « nicht gelesen » : aucune maison).
- Profile (15 servis ; Kraftstoff, déjà réel, inchangé) : les objets LUS des domaines du profil (table `PROFIL_DOMAENEN`, d'après le Schwerpunkt de chaque profil), lus par le même chemin `innenLesen` avec les droits de celui qui regarde ; une ligne « Aus den Bereichen : <domaine> : n Einträge / nicht gelesen / kein Zugriff » ; le tableau du catalogue n'est plus montré. Chaque maison garde les gestes de SON domaine (« In der App erledigen », clé fix:planspiel_innen_handeln_1221) ; un écran du profil : « <écran> öffnen ».
**Rien d'inventé** : une maison = une entrée lue ; une lecture tombée = « nicht gelesen », jamais 0.

**Fichiers** : `src/lib/fixPlanspielInnenBild1221.js` (neuf, pur), `lesen/innen/ansicht/univers/universModell.js` (choix de l'adaptateur, titre de groupe, texte du profil), `host/innen.js` (lecture des domaines d'un profil), `univers/handeln1221.jsx` (source et id des gestes portés par l'objet).
**Bancs** : `host/__tests__/innen-angezeigt-1221.test.jsx` (UTC et Europe/Berlin).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** (avec fix:planspiel_innen_handeln_1221).
