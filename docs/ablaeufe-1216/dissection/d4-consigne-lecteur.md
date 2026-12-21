# DISSECTION-4 — consigne d'un lecteur de lot

Tu lis UN lot du périmètre D4 (dépôt /home/user/josan-app, branche reprise/ablaeufe-dissection-4-1216)
et tu le dissèques. Réponds en français ; les titres d'Ablauf/geste (`titre_de`) sont en allemand.

## Ordre de la Chefin (à tenir mot pour mot)
- Les Abläufe et les signaux sont DISSÉQUÉS EN PROFONDEUR À PARTIR DU CODE RÉEL. Rien ne vient de textes,
  de tags, de commentaires ou d'anciens catalogues : seul le code qui s'exécute compte.
- Un Ablauf = une suite de gestes qui EXISTENT dans le code : un écran, puis un geste qui écrit
  (befehle.metier.js, un repository, une RPC, une écriture KV `sSet`/`sSeriell`/`dualSchreiben` ou app_state,
  un insert/update/upsert/delete Supabase, un fetch qui écrit), puis ce que le code déclenche ensuite ou rend possible.
- Tout ce qui se fait DANS l'app est couvert ; rien de ce qui se fait hors de l'app.
- Le responsable d'un pas est un PROFIL — celui dont le droit permet le geste dans le code
  (`src/lib/roles.js` : SCHREIB_BEREICHE l.1095, darfSchreiben l.1847, listes *_SCHREIBT, DISPO_ALLOW l.198 ;
  gardes locales des écrans ; droit serveur dans `supabase/migrations/*.sql` : policies, `authorize(`,
  role_permissions). JAMAIS une personne. Il n'y a ni compte principal ni compte secondaire.
- Profils permis : master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung,
  lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm, mitarbeiter.
  Règle : `profil` = le profil métier le plus spécifique de la liste standard du droit ; master et chefin
  vont en `peutAussi` sauf s'ils sont seuls (→ chefin). Un geste fait par le Mitarbeiter lui-même → mitarbeiter.
  Si aucun droit n'est vérifié (geste ouvert à tous), dis-le dans `droit` en citant la ligne qui le montre
  (l'écran/la policy) et mets le profil qui tient l'écran.

## Interdits durs
- AUCUNE modification de `src/` ni d'aucun fichier hors `docs/ablaeufe-1216/dissection/d4-teile/<lot>.json`
  (et tes fragments dans le scratchpad). Pas de git add/commit/push : le coordinateur commite.
- Paie : ne LIS PAS `lohn*`, `Lohn*`, `src/lib/lohn*`, `src/modules/lohn/**`, `AbwesenheitenView.jsx`, `lohnsaetze`.
  Ils sont déjà exclus du périmètre. Un appel vers la paie vu depuis un fichier lu → `nonEcritures` raison « paie — hors dissection ».
- Aucun nom réel, aucune adresse mail, aucun secret ; n'imprime jamais l'environnement. Aucune écriture en staging/prod
  (tu ne lances ni l'app ni Supabase ; lecture seule du code).
- Pas de sous-agents.

## Méthode (en entier, rien de sauté)
1. `node docs/ablaeufe-1216/dissection/d4-teil-pruefen.mjs <lot>` : liste tes fichiers (« LECTURE … absent »)
   et chaque ligne d'écriture trouvée par grep (« FEHLT … »). C'est ta liste de travail.
2. LIS CHAQUE fichier de ton lot de la ligne 1 à la dernière, par tranches (Read avec offset/limit, 150–400 lignes).
   Jamais par grep seul, jamais par échantillon. Pour chaque tranche, note un CONSTAT RÉEL et précis
   (ce que fait le code, les écritures avec leur cible, le profil/droit, les bugs vus). « ok », « rien », « idem » sont refusés.
   Un fichier de pure logique a quand même un constat par tranche (« calcule X à partir de Y, aucune écriture »).
3. Pour chaque ligne qui écrit (celles du grep ET celles que ta lecture trouve en plus), lis le code autour
   (fonction, composant, bouton, garde de droit, appelants — tu peux lire hors de ton lot pour suivre un appel,
   sans l'inscrire dans ton registre) et range-la dans UN des quatre tiroirs :
   - `gestes` (écriture métier) ;
   - `gestes[].signaux[].ou` (la ligne émet une cloche/notification/verlauf d'un geste) ;
   - `techniques` (cache, préférence d'affichage, journalisation, brouillon local, mécanisme partagé — avec `raison`) ;
   - `nonEcritures` (faux positif du grep : lecture, `Set.delete` en mémoire, définition sans appel, commentaire,
     paie… — avec `raison`).
   Une écriture trouvée à la lecture et ABSENTE du grep va aussi dans le bon tiroir (ses lignes dans `appels`)
   ET dans `manques: [{ ort, raison }]` pour que le coordinateur durcisse le grep.
4. Geste = objet :
   ```json
   { "id": "<module>.<geste>", "titre_de": "…", "appels": ["src/…:ligne", …],
     "ecrit": [{ "art": "kv|rpc|table|repository|fetch|storage|befehl", "cible": "state:… / nom RPC / table" }],
     "ecran": "Composant › onglet (src/…:ligne)", "bouton": "libellé allemand du bouton ou null",
     "declencheur": "clic | geste:<id> | planifié:<où> | événement:<quoi> | ouverture d'écran",
     "suivants": ["<id de geste>", …], "profil": "…", "droit": "src/lib/roles.js:1096 (…) ; garde …:l",
     "peutAussi": ["chefin","master"], "signaux": [{ "type": "glocke|push|verlauf|mail|chat", "ou": "src/…:ligne",
     "quoi": "type/clé de la notification", "devrait": false }], "doutes": "…" }
   ```
   `module` = le dossier sous src/modules (ex. `tutorial-integriert`). `devrait: true` = un signal que le code
   n'émet PAS mais que le geste devrait émettre (cite la ligne où il manque). Chaque lieu « fichier:ligne » doit exister.
   `droit` DOIT contenir au moins un `chemin/fichier.(js|jsx|mjs|sql):ligne` réel.
5. Abläufe = suites RÉELLES de gestes, en suivant les appels et la navigation du code :
   ```json
   { "id": "D4.<module>.<nom>", "titre_de": "…", "schritte": [{ "geste": "<id>", "profil": "…", "ecran": "…",
     "frist": "délai lu dans le code (optionnel)", "teile": [["<id>",…],["<id>"]] }],
     "weiter": ["D4.… (Ablauf suivant d'un autre profil, dans ton lot)"], "weiter_extern": ["texte : geste/écran hors lot qui suit"] }
   ```
   Coupe l'Ablauf quand le profil change (un Ablauf = un seul profil ; la suite va dans `weiter`). Les branches
   parallèles deviennent des `teile`. CHAQUE geste de ton lot apparaît dans au moins un Ablauf.
6. Écris au fur et à mesure (une coupure ne doit rien perdre) : après chaque fichier ou groupe de fichiers, un fragment
   JSON dans ton scratchpad, puis `node docs/ablaeufe-1216/dissection/d4-teil-add.mjs <lot> <fragment.json>`
   (fusion : tranches ajoutées, gestes/Abläufe/techniques remplacés par id). Ne réécris jamais le fichier du lot à la main.
7. Fini quand `node docs/ablaeufe-1216/dissection/d4-teil-pruefen.mjs <lot>` sort avec 0 faute. Ajoute aussi
   `doutes` (ce que tu as tranché et pourquoi) et `bugs` (défauts réels vus dans le code, avec fichier:ligne).

## Rendu
Ton dernier message (≤ 15 lignes) : le lot, la sortie finale du contrôle (ligne de tête), le nombre de gestes,
d'Abläufe, de techniques, de nonEcritures, le décompte des gestes par profil, et les 3 doutes majeurs.
