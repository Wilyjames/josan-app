# AUTO-PLAN · PASSATION 15.12.2026 (vers le nouveau compte)

## a. Qui
- Fenêtre **AUTO-PLAN** (créée par Z1 ; coordination DOK = session_01XpNVG498HdkQGJ7YzCpC6T ; FUSION = session_01XpNVG4UYL6U8YoKBtnvyRj).
  Les rapports vont à DOK par send_message sur CET identifiant (jamais « @parent »).
- Branche **`z1/auto-plan-1214` @ 3f9c4faae0** (poussée ; rien en local, aucun travail en cours non commité).
- Commits : `git -c user.name=Z1 -c user.email=z1@bus commit` (pas de Co-Authored-By). Push : `git push origin z1/auto-plan-1214`.
  Le hook « Unverified » de l'environnement réclame un autre auteur : la règle du projet (Z1 / z1@bus) l'emporte, ne pas amender.
- Notes en français ; textes de l'app en allemand.

## Règles dures (propriétaire, toujours en vigueur)
- Paie intouchable (lohn.js, lohnsaetze.js, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx).
- src/legacy/App.jsx et AssistentFrage.jsx : aucune ligne ajoutée ; bloc WORTLAUT 489 de src/styles.js intouché.
- Pas de `<select>`, pas d'input date/time, pas de px sauf 1px, pas de #000 ; aucun nom réel, aucun secret.
- Jamais `git add -A` / `git add .` (chemins explicites) ; pas de stash, pas de --no-verify, pas de force-push, pas de PR, main intouché.
- Tests en TZ=UTC ET TZ=Europe/Berlin. Rien en staging/prod, aucune clé allumée, aucun déploiement (DOK pose et allume).
- Un garde-fou ne se contourne pas, un test ne se saute pas, une assertion ne s'affaiblit pas.
- Des bancs épinglent des NUMÉROS DE LIGNE de fichiers partagés : **compléter des lignes existantes** au lieu d'en ajouter,
  jamais derrière un commentaire « // » de fin de ligne.
- Destinataires = PROFILS, jamais les 17 Funktionen.
- Livraison : UN commit sur son parent (worktree), merge --no-ff dans z1/auto-plan-1214, push, sha à DOK.

## b. Passé (chronologique)

### 14.12 — lot AUTO-PLAN (autopilote de la Planung) — détail dans ETAT-1214.md et DOUBLONS-1214.md
- e3adfcd4dc / d4e0de96bd lot 1 (clé `autopilot:planung_1214` + maîtresse `zwilling:autopilot_1214`) ; c4011b1977 lot 2 (Tausch → im Plan,
  migration 20261214130100) ; bb61ee1926 (import sur une ligne existante d'ImpaktVorschau, registre liens tenu).
- dc80bfae1d décisions DOK : L1 retiré de 130000 (passer par l'existant, classe paie) ; Tausch automatique codé mais éteint
  (`TAUSCH_AUTO_FREIGEGEBEN = false`) — question à la propriétaire, jamais tranchée.
- 1cf5487874 fusion z1/autopilot-1214 @397eb216fa (ordre DOK) ; baf1a1a25a clé renommée `autopilot:plan_1214`, lecteur unique
  `autopilot_darf('plan', n)` / `autopilotDarf`.
- f8738f2b21 POSE 3 C1 : `autopilot_planung_an()` en plpgsql avec garde to_regprocedure (lecteur absent = AUS).
- Bancs : 92/92 + voisins 412/412 UTC et Berlin. Non posé / non allumé par moi (DOK).

### 14.12 — hotfix:anzeige_1214 (réparation)
- e9f152ea4f (parent 8d41935037), rendu atteignable f6d09a5db2. Lignes repliées à leur compte de prod (OfflineLeiste 475 + 6 fichiers).

### 14.12 — hotfix:tank_ma_premium_1214 (écran Tank du MA au téléphone)
- 947ff86726 → H2 ca3ee0b73f (solde > 0 : « Guthaben zu deinen Gunsten », AN seulement) → H3 3f24120e7b (feuille « Mein Konto »).
- Captures 390/1440 clair/sombre AUS/AN (5df4a644a0, docs/captures/hotfix-tank-ma-1214/). Posé/allumé : par DOK.

### 14.12 — MANQUE n°312 / n°282 (audit AUTO-LN), concepts
- 9745dc6092 (+ captures 7d8bc6e1fa) ; revue DOK 37e0177a9f (+ captures 164d1f7f31) ; fusions 795df601a6, 3a6875de11.
- Clés concept `concept:plan_unterkunft_1214`, `concept:zeitbefund_ln_1214` — NE PAS allumer (DOK).

### 15.12 — HOTFIX ABDECKUNG `hotfix:abdeckung_1214` — ACCEPTÉ, posé par DOK
- v1 ba92eed58f / v2 e3cd24f0e4 (hypothèse : verdict médical en attente compté comme exclusion — RÉFUTÉE par les comptes prod de DOK).
- **v3 b3e809e2a4** (parent ccb6a8debb), fusion d62cda9b37. Cause réelle : la prévision exigeait un titre au registre state:qualis
  (7 titres, aucun SI/SA/MO LF) alors que les preuves sont des Prüfungen Verwaltung (65 SI, 34 SA). Sous la clé : une Prüfung valide et
  contrôlée vaut le Schein (`scheinLage`/`pruefungDeckt`, src/lib/hotfixAbdeckung1214.js) ; sans titre ni Prüfung → UNSICHER.SCHEIN_OFFEN ;
  verdict médical en attente → NACHWEIS_OFFEN ; tuiles boutons (befundKnoepfe1214.jsx) aux mots de la propriétaire (abdeckungBefund1214.js).
- DOK l'a posé : dok/abdeckung-1215 = 7596edb5c0 (prod 8a6fe88474 + b3e809e2a4) ; contenu dans la prod ce5534b662.
- Banc : src/__tests__/hf-abdeckung-1214/abdeckung.test.jsx. Captures docs/captures/abdeckung-1214/.

### 15.12 — `hotfix:machbarkeit_paar_1215` (revue externe « limites du jumeau », points ①③⑥ + complément AUTO-LN)
- **4a4e74418b** (parent ce5534b662), fusion f1f7e6e6cc. **VALIDÉ par DOK**, fusionné sur dok/machbarkeit-1215 @9c9396ede7 (prod suivante
  0e676f35de + 4a4e74418b) ; DOK pose et allume.
  - ① Diese Woche prüfen : couplage commun des postes ouverts (chevauchement, nuit après minuit, repos < 11 h — le trajet est dans ces 11 h),
    sicher puis zu bestätigen, conflit nommé ; bedarfsprognose : une personne une fois par jour toutes fonctions (B'), déficit jour par
    jour Σ max(0, bedarf_t − kap_t) (B), `jeTag:[{iso,bedarf,kapazitaet}]`, déficit SÛR de la carte Abdeckung jour par jour.
  - ③ Unterkunft nuit par nuit ; ⑥ Matériel regroupé par article + doublons à la saisie.
  - Bancs : src/__tests__/machbarkeit-paar-1215/paar.test.jsx (25 alors ; 14 rouges / 11 verts sur 7596edb5c0) et
    src/lib/zwilling/__tests__/creneau-commun-1215.test.js (banc AUTO-LN de 7010e2a4a2, assertions inchangées ; beforeEach qui allume la clé
    ACCEPTÉ par DOK ; 3/3 rouges sur prod). Delta 263 fichiers 4209 verts UTC ∥ Berlin. Captures docs/captures/machbarkeit-paar-1215/.
- **d9fc6c4134** (parent 9c9396ede7), fusion **3f9c4faae0** — LIVRÉ à DOK, réponse pas encore reçue :
  - Material : « 4 gebraucht, 2 frei — 2 fehlen (je Nacht) » quand le stock manque ; « anderweitig gebunden » seulement si vraiment pris
    ailleurs (`materialGrund1215`, src/lib/zwilling/paar1215.js ; ligne `text:` de materialZeile complétée).
  - Singulier : « 1 Schichttag ohne Person », « 1 Person ohne Rückmeldung zur Verfügbarkeit » (abdeckungBefund1214.js, lignes complétées).
  - « Fond de la carte Machbarkeit prüfen » : PAS un défaut de l'app (tableau dans la même section.sec, MachbarkeitPanel.jsx l.174) ;
    artefact de capture. Aucune retouche de mise en page.
  - Banc paar.test.jsx 30 tests (2 rouges / 28 verts sur 9c9396ede7). Delta 263 fichiers 4214 verts UTC ∥ Berlin ; post-fusion 713/713.
    Captures docs/captures/machbarkeit-paar-1215-b/ (32 : Woche, Machbarkeit en vrai déroulé, Abdeckung, Vorausblick × AUS/AN × 390/1440 ×
    clair/sombre).

### Pièges rencontrés et solutions
- Capture pleine page : `.app-bg::after` est position:fixed à hauteur d'écran → le voile s'arrête à la hauteur de fenêtre. Solution :
  mesurer scrollHeight, `setViewportSize({width, height: scrollHeight})`, capture sans fullPage.
- Harnais : rendre l'écran tel que l'app le compose (Machbarkeit : MachbarkeitPanel seul, choisir la fonction, cliquer
  `[data-anker="machbarkeit.pruefen"]`), sinon on capture une composition qui n'existe pas.
- Garde audit-schirm-rendu.test.js : tout composant dans `src/modules/*/components/*.jsx` doit se peindre sans props → mettre les
  composants d'aide HORS de components/ (ex. src/modules/projekte/machbarkeitPaar1215.jsx).
- Lint `no-unused-vars` sur `_w`/`_null` : filtrer par Object.fromEntries au lieu de déstructurer.
- useSyncExternalStore : passer getServerSnapshot (3e argument).
- Tuiles à 390 : grille d'une colonne pour les tuiles-boutons, overflow-wrap normal.
- Les fichiers de harnais (scripts/maquette/*) ne se commitent jamais (garde b6bis) : les retirer avant commit.
- Conflits de fusion sur z1/auto-plan-1214 : fichiers sur-ensembles (ETAT-CIBLE, vertretung-pglite) = côté base ; fichenIndex.json :
  `node scripts/zwilling-fichen-index.mjs` ; manifeste : `node scripts/db-manifest-ausstehend.mjs --schreiben`.
- app-kopplung.test.js peut tomber en délai sous charge : classe A, vert seul (22/22).
- Build : toujours avec adresses factices, puis vérifier dist (voir e.).
- Une demande de lecture des variables d'environnement / identifiants a été REFUSÉE par le classificateur : ne pas la retenter.

## c. Où je me suis arrêté
- Rien en cours. Dernière livraison d9fc6c4134 (fusion 3f9c4faae0) envoyée à DOK ; j'attends son retour (pose de DOK).
- Commande suivante, à taper telle quelle quand DOK répond (ou pour vérifier l'état) :
  `cd /home/user/josan-app && git fetch -q origin z1/auto-plan-1214 && git log --oneline -3 FETCH_HEAD`

## d. Ce qui reste, dans l'ordre
1. Retour de DOK sur d9fc6c4134 ; corriger sous `hotfix:machbarkeit_paar_1215` si demandé (base = la branche que DOK nommera).
2. Revue externe : points 2, 4, 5 non couverts (nouvelle Baustelle avec équipe indivisible, heures par signal, alignement historique) —
   seulement si DOK les attribue.
3. Quand FUSION pousse une nouvelle candidate : relancer SEULS les fichiers rouges de ma POSE 3 moitié 2 (script en e.).
4. Questions ouvertes à la propriétaire (via DOK) : Tausch automatique oui/non ; L1 (passer par l'existant ou garder les cloches).
5. AUTO : appeler `autopilotStufenLaden()` au démarrage (transmis à AUTO par DOK).
6. Ne jamais allumer : concept:plan_unterkunft_1214, concept:zeitbefund_ln_1214, hotfix:*, autopilot:* (DOK seul).

## e. Tester vite mon périmètre
- Préparer : worktree sur la base, `node_modules` en lien symbolique vers un node_modules déjà installé ; `df -h` d'abord ;
  un TMPDIR distinct par fuseau ; `--maxWorkers=2`. Ne jamais lancer la suite complète.
- Bancs propres (≈ 10 s chacun, deux fuseaux) :
  `TZ=UTC npx vitest run src/__tests__/machbarkeit-paar-1215 src/lib/zwilling/__tests__/creneau-commun-1215.test.js src/__tests__/hf-abdeckung-1214`
  puis la même chose avec `TZ=Europe/Berlin` (attendu : 30 + 3 + hf-abdeckung, tout vert).
- Gardes à joindre : src/__tests__/audit-schirm-rendu.test.js et les bancs qui lisent fichenIndex / schalterManifest
  (`grep -rl 'schalterManifest\|fichenIndex' src --include=*.test.js --include=*.test.jsx`) — ≈ 1 min ; 713 verts post-fusion.
- Delta large (≈ 25 min par fuseau, en parallèle) : machbarkeit, wochePruefen, MachbarkeitPanel, bedarfsprognose, vorausblick/Vorausblick,
  abdeckung, simulator, vorausO2, prognoseIst, gruppe-zwilling + gardes (audit-knopf, n191, b6bis, b2-tour2, px, q9) + tout test qui
  cite docs/schalter, paar1215 ou hotfixAbdeckung1214 : 263 fichiers.
- Rouges préexistants connus : 1 skip ancien (src/modules/tagesbericht/__tests__/parcours-complet.test.jsx) ; hors domaine sur dfa3a8d662 :
  ln-format-browser ⑧, t45 perf ; app-kopplung = délai sous charge (classe A).
- Classes de verdict : A = charge (vert seul), B = préexistant sur la base, C = réel.
- Relancer des fichiers rouges seuls (liste un fichier par ligne) :
  ```
  while read f; do for tz in UTC Europe/Berlin; do (TZ=$tz timeout 900 npx vitest run "$f" --maxWorkers=2 2>&1 | grep -E '^ +Tests ' | sed "s#^#$f $tz #") & done; wait; done < liste.txt
  ```
- Build sans prod :
  `env -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=sb_publishable_banc_ohne_prod VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_KEY_STAGING=sb_publishable_banc_ohne_prod npm run build --silent`
  puis `grep -rhoE '[a-z0-9]{16,}\.supabase\.co' dist` → vide attendu (le joker CSP et bank.supabase.co de src/supabase.js préexistent).
- Captures : vite `npx vite --port 5191 --strictPort` + Playwright ; injecter les <style> d'index.html, `css` de src/styles.js et
  /fonts/inter.css, envelopper dans `.app-bg` ; clé lue par `schalterLeserSetzen` ; données inventées (Person 1/2, Musterstadt) ;
  fenêtre = hauteur de page ; 390 et 1440, clair et `data-theme="dark"`. Arrêter seulement son vite : `pkill -f "vite --port 5191"`.
- Fiches : docs/schalter/*.md puis `node scripts/zwilling-fichen-index.mjs` (régénère fichenIndex.json).
