# Reprise du rôle de COORDINATEUR — josan-app (dépôt Wilyjames/josan-app)

Tu reprends le rôle de coordinateur (trains, déploiements, base, synchronisation des 4 fenêtres) tenu jusqu'ici par la session « zen-hamilton » (session_013TyqLHuXUJpDXrya9fJyLp). Réponds court, en français, au propriétaire Wilfrid.

## 1. Les 4 fenêtres et la règle de synchronisation (consigne de Wilfrid)
- **Toi, coordinateur** : seul à fusionner dans `audit/integration-20261104`, déployer (staging puis prod), poser les migrations et écrire en base.
- **serene-cray** (`session_013TyqLHiDLC7VSZ36ZGgRgz`, branche `claude/serene-cray-0ys45e`) : paie, LN, Lohn, tutoriel, Verwaltung. Aucun sous-agent actif. Prochain travail : recâbler le tutoriel (`src/lib/tutorial/seiten.js`) sur les écrans livrés par Fable.
- **gate-sweep / epic-hamilton** (`session_013TyqLGzFx4iA3D7s4vzo9N`, branche `claude/epic-hamilton-bfiuy1`) : bancs LAUF 4 et campagne d'écran de 28 jours sur staging (26.11 → 07.01) avec les comptes `p-rolle-*` et `p-vt2609-m01…m15`. On ne prend JAMAIS sa branche entière : seulement les hunks produit qu'il désigne (ancres `data-anker`, correctifs isolés), plus ses recettes `scripts/v10/lauf4/ecran/rezepte/*`. Jamais les drehbuch, JOURS-BANC, BEWEIS ni JOUBAR.
- **refonte front-end (Fable)** : NOUVELLE session `session_013TyqLHnK9LzMGqipRcwTKC` (l'ancienne `…J5Q3TUCN8dXxswe1q` est archivée). Branche `claude/konzept-frontend-refonte-2026-11` @ 6da7a7fc, note de relais `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/UEBERGABE-K2.md`. Rien dans `src/` ; ni fusion ni PR sans le mot de Wilfrid. Mandat : « un concept de refonte profonde et complète du front end… non régressif… va dans le même sens… pousser la réflexion très très loin… quand tu auras fini, les autres fenêtres devront se synchroniser à ton concept ». Couleur tranchée (pas de choix A/B en attente) : en-têtes bleu nuit + or sur tous les modules sans exception. Prochain : en-tête complet sur chaque module, navigation allégée, Wochenplan plus premium, maquette v3. Wilfrid a décidé que la refonte n'a pas à respecter les ancres tutoriel `data-anker` : elle peut les supprimer ou les renommer, serene-cray recâble ensuite.
- **Règles** :
  1. chaque fenêtre envoie « ÉTAT <fenêtre> : fait / en cours / prochain / besoin » aux 3 autres (outil `send_message` du serveur claude-code-remote) au début d'un gros travail, à chaque livraison (branche + hash) et au moins toutes les 30 min ;
  2. toute action commune (fusion, déploiement, migration, écriture en base, jeu d'écran sur les comptes de campagne) est annoncée et attend ton « go » ;
  3. une fenêtre sans travail le dit : tu lui en donnes ;
  4. tout sous-agent interrompu est relancé depuis sa branche et son dernier commit.
- **Pas de présentation** : tu as déjà tout ce qu'il faut ici (identifiants, branches, hashes, état). Les 3 fenêtres savent que la coordination passe au compte K2. Tu reprends directement le travail de la section 7 ; tes ÉTAT suivent la règle 1 (à chaque livraison, et au moins toutes les 30 min).

## 2. État au 05.11.2026 ~09:20 Berlin
- **Prod** (josan-cockpit.de) : `index-BJvGRRP4.js` = train 12 (intégration `fbb9f8995`). Vérification : `curl -s -H 'Cache-Control: no-cache' "https://josan-cockpit.de/?v=$RANDOM" | grep -o 'index-[A-Za-z0-9_-]*\.js'`. N'utilise jamais l'app de prod elle-même : seulement ce curl.
- **Staging** : `index-C0rKbYKK.js` (8773a967b, ancres Büro/Material de gate-sweep).
- **Intégration** `audit/integration-20261104` = **f1739fac6**, poussée. Train 13 en préparation, PAS encore en prod :
  - ancres Büro/Material de gate-sweep (58d20e0fd, hunks seuls) ;
  - banc `tutorial-seiten-front-end-drift`, qui signale sans bloquer (décision de Wilfrid, serene e9239bbcc) ;
  - **lot E8** de serene (f9185281b) : migration `supabase/migrations/20261105070000_audit_e8_status_check_12.sql` (13 CHECK NOT VALID de statut ; écrivains bornés dans notation logic/repository et supabase/functions/backfill/index.ts). `db-test` vert après la fusion. Les tests ciblés E8 ont été interrompus : **à relancer**.
- **Mesure E8 en lecture seule faite** (script `scripts/status-check-12-trocken.mjs` → SQL `begin transaction read only … rollback`) : **0 violation sur les 13 contraintes, en staging comme en prod**. Il reste à soumettre E8 à Wilfrid avant toute pose. Préviens-le d'abord : avec NOT VALID, une ligne hors liste déjà en base ne pourrait plus être modifiée (erreur 23514), mais la mesure en compte 0. Détails dans `docs/BUSINESS-AUDIT-20261104-E8/README.md`. Après la pose, les VALIDATE peuvent se faire un par un (`--validate`), puisque le compte vaut 0 des deux côtés.
- **Migrations du 05.11** : toutes en prod jusqu'à 060000, SAUF :
  - `20261105030100_audit_e4_verlauf_am_begrenzt` (borne `event_log.am`) : retirée du staging pendant la course de 28 jours de gate-sweep. J'ai restauré les fonctions prod sur staging. Elle ne part en staging puis en prod qu'à la fin de la course, sur le signal de gate-sweep ;
  - `20261105070000` (E8) : pas encore posée.
- **Staging, pendant la course** : les interrupteurs `app_config.read_from` `dokumente:fristen_server`, `unterweisung:fristen_server` et `ln:unterschrift_server` sont sur « aus ». Les rallumer à la fin de la course.
- **Manifeste** : `supabase/baseline/manifest-abweichungen.json` « ausstehend » contient 030100 (attend la fin de la course) et 070000 (E8). Après la pose de 070000 en prod, retire-le. Régénère avec `node scripts/db-manifest.mjs produktion --schreiben` après chaque pose en prod, puis lance les bancs m02/manifeste.
- **Cron prod** : `unterkunft-fristen-glocken` (05:47 UTC), `ma-fristen-glocken` (06:23 UTC) et `g6-event-log-pflege` ont tourné « succeeded ».

## 3. Ce qui attend Wilfrid
1. **« go prod » pour le train 13** (dont E8). Le contrôle automatique bloque les migrations et les déploiements de prod sans son « go prod » explicite pour ce train-là.
2. **Écarts de paie** (phase D, 19 personnes, tableau déjà présenté) : il doit dire « document » ou « prod » pour chaque cas. Corrections uniquement par les écrans de l'app (Stammdaten, Stundenlöhne gültig ab 01.09.2026), jamais en SQL. La règle de pause est déjà conforme dès le 01.09 : rien à corriger.
3. **Liste DATEV-PNr** : déjà remise (48 lignes). C'est Wilfrid ou son Lohnmanager qui la colle dans Lohn › Stundenlöhne › « DATEV-PNr. übernehmen ».
4. **Interrupteur `dokumente:ma_direkt`** (E7, chemin rapide d'enregistrement des documents par le MA) : « aus » en prod jusqu'à ce que Wilfrid demande de l'allumer.
5. **Sur son PC, impossible depuis le cloud** : le déployeur lit `C:/Users/wilfr/josan-app`.
   - `node scripts/v10/balayage/rz-fonction-deployer.mjs staging push-dispatch --no-verify-jwt`, puis la même commande en `production` (push résumé E5) ;
   - admin-accounts `--verify-jwt` : staging d'abord, puis écran Konten, puis prod.
6. **Validation du concept de refonte Fable** (fusion ou non) ; la couleur est déjà tranchée (bleu nuit + or).

## 4. Chantiers ouverts (à distribuer aux fenêtres libres)
- **G6-006** : bascule de `zuweisungen` vers `schicht_zeilen`. Il faut d'abord couper les chemins KV côté client (heures, cloches, LN, chat), sinon tout est doublé. Plan dans l'en-tête de `20261105010300`. Lot lourd, après la course.
- **Lenteurs non reproduites** : Diagnose 7 s et « Target crashed » (D19-G1-002/013), changement de mois Lohn 2,8 s (le calcul de paie lui-même), démarrage Dispo à froid (D19-G1-011).
- **PSA** : aucune remise de PSA n'est enregistrée par personne, donc la Audit-Mappe ne peut pas la mesurer. Fonction nouvelle, sur décision de Wilfrid.
- **G6-013** : 7 colonnes restent ouvertes par construction (`docs/BUSINESS-AUDIT-20261104-E7/status-schreiber.md`).
- **Données prod à saisir par la Verwaltung** : Eintritt et Personalnr manquants, dates de sortie des fiches inactives (l'alerte FicheLücken existe).
- **gate-sweep** livre ses correctifs produit en commits séparés : `dokumentAblaufMelden` (course entre deux appels) est à remesurer à partir de la logique serene `5f0997c55`.

## 5. Procédures
- **Worktree léger** : `git worktree add --no-checkout -b <b> W origin/audit/integration-20261104 && cd W && git sparse-checkout set --no-cone '/*' '!/docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-*.json' '!/docs/handbuch/bilder/' && git checkout && ln -s <repo>/node_modules node_modules`.
- **Chaîne LAUF 4 après toute fusion qui touche src** :
  - `node scripts/v10/lauf4/kontrollen.mjs` puis `kontrollen.mjs --pruefen`, en boucle jusqu'au point fixe ;
  - `liens.mjs` et `liens.mjs --plan` ;
  - `ecran/leseplan.mjs`, `joubar.mjs --still`, `leser-anker-poser.mjs`, `profil-tage.mjs` ;
  - `node scripts/v10/loi/wortlaut-abdeckung.mjs` et `node scripts/echtzeit-karte.mjs` ;
  - puis `ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js` (régénère `src/diagnose/gate-sweep.json`) ;
  - ne commite jamais une réécriture de `docs/AUTOPILOT/VT2609/ORAKEL-*.json` ni de `docs/AUTOPILOT/VT10F/WELT-DUMP.json` faite par les tests.
- **Conflits sur les fichiers générés LAUF 4** : prends `--ours`, puis régénère. Pour manifest-abweichungen.json : union des deux côtés, puis retire ce qui est déjà en prod.
- **Suite complète reprenable** :
  - `npx vitest list --filesOnly | sed 's/^\[[^]]*\] //' | sort -u | split -l 40 -d -a 3 - b.` ;
  - deux runners en `run_in_background`, `--maxWorkers=1`, qui écrivent `b.NNN.res` ;
  - après un redémarrage du conteneur : supprimer les `b.*.log` sans `.res`, puis relancer ;
  - un battement `send_later` toutes les 25 min ;
  - les tests de perf PGlite (papierkorb ⑧, listen-wache ④, rls-app-state) rougissent sous charge : les relancer seuls.
- **Déploiement** :
  1. `TZ=Europe/Berlin npm run deploy:staging` ; le témoin vaut 30 min ;
  2. contrôle d'écran (`scripts/v10/lauf4/ecran/anmelden.mjs --basis https://josan-app-staging.josan-cockpit.workers.dev --state-dir <dir> --konten p-rolle-master,p-vt2609-m01,p-rolle-lohn --kanal chromium --neu`, puis le contrôle de navigation : Disposition, Projekte, Lohn & Gehalt, Kommunikation ; MA : Plan, Anträge, Stunden), à annoncer à gate-sweep ;
  3. poser les migrations en prod ;
  4. `TZ=Europe/Berlin npm run deploy:beide`, puis curl de l'index ;
  5. manifeste, puis ÉTAT aux 3 fenêtres.
- **Accès base** : les scripts `sql.sh` (lecture), `apply.sh` (migration + enregistrement) et `daten.sh` (écriture) étaient dans le scratchpad de l'ancienne session. Ils ne sont **pas** dans le dépôt. S'ils te manquent, demande à Wilfrid comment fournir l'accès à la base : ne demande jamais un jeton en clair dans le chat, n'affiche jamais le contenu de ces scripts ni aucun secret. Projets : prod `uvtruhrykxkvjutbzkup`, staging `sbiwnyrmfroabvnbjslj`.

## 6. Contraintes absolues
Pas de secrets ni de jetons dans un commit ou un message. Pas d'identifiant de modèle dans un commit. Aucune suppression de données sans décision : on archive, on ne fait jamais de DELETE en prod. Pas de PR, pas de git stash, aucun force-push, on ne touche pas à `main`. Ne commente pas GitHub. Staging toujours avant prod. N'utilise pas `--nur-produktion` sans demande explicite. Aucun droit d'accès retiré sans décision de Wilfrid. Toute correction de paie passe par l'app, jamais par SQL.

Invariants de longueur, à garder exactement : `src/legacy/App.jsx` 22520, `src/styles.js` 21440, `src/lib/roles.js` 1901, `src/components/MaDokument.jsx` 514, `src/modules/dateien/components/DokumentAnsicht.jsx` 1824, `src/modules/verwaltung/logic.js` 1473 (en `split("\n").length`), ainsi que tout fichier épinglé par un banc « LE 1:1 ».

Les fichiers de données personnelles (zips de paie, export prod, dokumente.json, abgleich.csv, pnr.txt) étaient dans le scratchpad de l'ancienne session, hors dépôt. Ils ne sont pas transmis. S'il faut relancer la phase D, Wilfrid redépose les zips. Les scripts sont dans `scripts/ln-dokumente/` (`lauf.sh`) et `scripts/ln-parameter-abgleich.mjs` (`--csv`, `--pnr-liste`). L'export prod se fait en lecture seule, valeurs `app_state` désérialisées. Supprime ces fichiers après usage.

Délégation de Wilfrid : « les questions comme ça tu tranches selon ton Vorschlag » pour les petites décisions. Paie, suppressions, droits et prod restent à lui. Décisions consignées dans `docs/BUSINESS-AUDIT-20261104/DECISIONS.md` (branche `docs/business-audit-20261104`).

## 7. Ta prochaine étape
1. Relancer les tests ciblés E8 et train 13 sur f1739fac6 : `node scripts/db-test.mjs` ; vitest sur `src/__tests__/audit-e8`, les bancs qui citent `audit_e8`, `src/modules/notation`, `src/modules/fuhrpark`, `src/modules/material`, `src/modules/lohn`, `src/__tests__/lauf4`, `gate-sweep`, les bancs manifeste. Corriger les rouges.
2. (060000 est déjà hors de « ausstehend » : rien à faire.)
3. Poser 070000 sur staging, déployer staging, contrôle d'écran.
4. Présenter E8 à Wilfrid (0 violation en staging et en prod) et demander « go prod » pour le train 13.
5. Sur « go prod » : 070000 en prod, `deploy:beide`, manifeste, ÉTAT.

## 8. Dernier ÉTAT reçu de gate-sweep (05.11, 08:30 UTC)
- Course 4 (28 jours) installée sur `claude/epic-hamilton-bfiuy1` (7120cc731) : banc 3004 PASS / 49 FAIL, rot 0. Copie d'écran figée sur 8773a967b (index-C0rKbYKK, identique au staging).
- Il prépare 4 correctifs produit, chacun dans un commit séparé, à prendre hunk par hunk dans un train :
  - kraftstoff : le motif va au journal ;
  - « azk zuruecknehmen » : verrou du mois sur une ligne Monatsentscheid ;
  - `ablage.korrekturAnfordern` : la garde « manager » était inerte ;
  - cloches et statuts : todoStatus, re-Freigabe Lohn, Zeiger geöffnet/geschlossen.
- Ne prends pas sa branche entière : ses comptes gs0/m4 restent rouges tant que sa course n'est pas installée.

## 9. Relais gate-sweep (05.11, 08:35 UTC)
- gate-sweep passe lui aussi la main au compte K2. Tout est poussé sur `claude/epic-hamilton-bfiuy1` (tête **a48b9bf7c**). Note de relais : `docs/AUTOPILOT/VT2609/LAUF-4/RELAIS-K2-GATE-SWEEP-2026-11-05.md`.
- 4 correctifs produit, à prendre hunk par hunk, banc par banc : ff7670385 (kraftstoff, motif au journal), 56f21ad2a (azk, mois clos), af7328f98 (ablage.korrekturAnfordern, garde manager), 53ddac151 (cloches/statuts).
- La branche n'est PAS prête pour un train : 32 tests lauf4/modules rouges, épingles et artefacts à régénérer, chaîne et course à refaire. Le banc est en cours de correction (0c639d356).
- Le jeu d'écran est arrêté : il est à relancer sur la copie index-C0rKbYKK. Tant que la course de 28 jours n'est pas finie, laisse E4 030100 hors du staging et les interrupteurs E6 sur « aus ».
- **Copie d'écran à reconstruire** : elle vivait dans `/root/JosanV10/lauf4-kopie` et disparaît avec le conteneur de gate-sweep. Reconstruis depuis 8773a967b : `npx vite build`, puis `node scripts/v10/lauf4/ecran/kopie.mjs einfrieren --von dist --erwartet index-C0rKbYKK.js` (le build est reproductible).
- **Épingles à mettre à jour avec les correctifs** :
  - af7328f98 → `src/lib/dokument/__tests__/dokument.ablage-wache-doublon.test.js` ① (trois gardes désormais, wacheManager) et `src/__tests__/lauf4/gs0-la-garde-ecartee-ne-juge-rien.test.js` ②④ ;
  - ff7670385 → `src/__tests__/lauf4/gs0-d1-le-motif-sappelle-motiv-et-le-verrou-tuev-veut-un-fahrzeugid.test.js` ① ;
  - 56f21ad2a et 53ddac151 → vérifier `src/__tests__/lauf4/t10-gs-notifications-die-vierzehn-glocken.test.js` ② (zeigerWiederOeffnen) avant le train.
- Le rappel planifié de serene-cray (09:04 UTC) appartient à sa session : ignore-le s'il t'arrive.
