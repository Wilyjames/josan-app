# Reprise du rôle de COORDINATEUR — josan-app (dépôt Wilyjames/josan-app)

Tu reprends le rôle de coordinateur (trains, déploiements, base, synchronisation des 4 fenêtres) tenu jusqu'ici par la session « zen-hamilton » (session_013TyqLHuXUJpDXrya9fJyLp). Réponds court, en français, au propriétaire Wilfrid.

## 1. Les 4 fenêtres et la règle de synchronisation (consigne de Wilfrid)
- **Toi, coordinateur** : seul à fusionner dans `audit/integration-20261104`, déployer (staging puis prod), poser les migrations et écrire en base.
- **serene-cray** (`session_013TyqLHiDLC7VSZ36ZGgRgz`, branche `claude/serene-cray-0ys45e`) : paie, LN, Lohn, tutoriel, Verwaltung. Aucun sous-agent actif. Prochain travail : recâbler le tutoriel (`src/lib/tutorial/seiten.js`) sur les écrans livrés par Fable.
- **gate-sweep / epic-hamilton** (`session_013TyqLGzFx4iA3D7s4vzo9N`, branche `claude/epic-hamilton-bfiuy1`) : bancs LAUF 4 et campagne d'écran de 28 jours sur staging (26.11 → 07.01) avec les comptes `p-rolle-*` et `p-vt2609-m01…m15`. On ne prend JAMAIS sa branche entière : seulement les hunks produit qu'il désigne (ancres `data-anker`, correctifs isolés), plus ses recettes `scripts/v10/lauf4/ecran/rezepte/*`. Jamais les drehbuch, JOURS-BANC, BEWEIS ni JOUBAR. **Depuis le 05.11 à 08:45 UTC, cette session est arrêtée : son travail passe au compte K2 (voir section 9).** Si tu le confies à une autre fenêtre, donne-lui la section 9 et la note de relais telles quelles.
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
6. En parallèle, ou confié à une fenêtre libre : reprendre le travail gate-sweep à la section 9.3 (chaîne, course 5, 32 tests, écran sur index-C0rKbYKK). Les 4 correctifs produit de 9.1 entrent dans un train seulement avec leurs tests mis à jour.

## 8. gate-sweep : les mesures de référence
- **Course 4** (28 jours, installée en 7120cc731) : banc **3004 PASS / 49 FAIL** (59 avant), `rot` 0, `ohne` 3407, 716 portes. Écran : 19 PASS / 73 FAIL (campagne non finie).
- Les 49 rouges se lisent dans `src/diagnose/gate-sweep.json` (cellules `tore[].kontrollen[k].banc.stand === "FAIL"`, avec `beweis.geste`, `beweis.datei` et `beweis.grund`). Par famille :
  - DOUBLE CLICK 10 ;
  - RÜCKWEG 7 ;
  - AUDIT 10 ;
  - IDEMPOTENCE 4 ;
  - NOTIFICATION 10 ;
  - GOOD ACTOR 2 ;
  - WRONG ACTOR 1 ;
  - LIVE RIGHT REMOVED 2 ;
  - CLOSED MONTH 3.
- **Pas encore mesuré** : l'effet des correctifs du banc et du produit (section 9). Il faut d'abord régénérer la chaîne, puis faire la course 5.

## 9. Relais gate-sweep → K2 (05.11, 08:45 UTC) — TOUT ce qu'il faut pour continuer
**Tête de `claude/epic-hamilton-bfiuy1` : a48b9bf7c.** Tout est poussé. Rien ne tourne plus nulle part : les jeux de banc et d'écran ont été arrêtés.

Note détaillée : `docs/AUTOPILOT/VT2609/LAUF-4/RELAIS-K2-GATE-SWEEP-2026-11-05.md`, sur cette branche. Elle liste, fichier par fichier, ce qui a changé et les 32 tests à traiter.

### 9.1 Correctifs produit, un commit chacun, à prendre hunk par hunk avec leurs tests
| commit | quoi | tests à mettre à jour avec lui (ils épinglaient l'ancien défaut) |
|---|---|---|
| ff7670385 | kraftstoff `einreichen` : le motif (`grund` / `besonderheitGrund`) va au journal | `src/__tests__/lauf4/gs0-d1-le-motif-sappelle-motiv-et-le-verrou-tuev-veut-un-fahrzeugid.test.js` ① |
| 56f21ad2a | azk `zuruecknehmen` : une ligne Monatsentscheid (`monat`, pas `ab`) respecte le mois clos | à vérifier : `src/__tests__/lauf4/gs0-la-copie-du-rejeu-avale-l-ecrivain-de-la-porte.test.js` ⑥ |
| af7328f98 | `ablage.korrekturAnfordern` : la garde de l'art « manager » était inerte → `wacheManager` | `src/lib/dokument/__tests__/dokument.ablage-wache-doublon.test.js` ① (exige DEUX gardes, il y en a trois) ; `src/__tests__/lauf4/gs0-la-garde-ecartee-ne-juge-rien.test.js` ②④ ; à vérifier : `src/__tests__/lauf4/profile.test.js` ⑦ |
| 53ddac151 | `koordination.todoStatus` : même statut sans doublon ; `lohn.freigeben` après reprise : retire les anciennes cloches ; Zeiger : chaque fait retire la cloche de son contraire | `src/__tests__/lauf4/gs0-d3-un-avis-reposes-sous-son-propre-id-est-invisible-a-la-difference.test.js` ② ; `src/__tests__/lauf4/t10-gs-notifications-die-vierzehn-glocken.test.js` ② (zeigerWiederOeffnen, Zeiger confirmé) |

Ces quatre commits sont **testés au niveau des modules** (lohn, koordination, datencenter, dokument, kraftstoff, notation : verts, hors les épingles ci-dessus). Ils ne sont **pas encore rejoués au banc**.

### 9.2 Banc en cours (commits 18e08856d + 0c639d356, fusionnés sur la branche) — PAS prêt pour un train
- **Adaptateurs** (`scripts/v10/lauf4/banc/aufrufer.mjs`) :
  - `datenTor` prend l'acteur de la session d'abord ;
  - `kanalRepository.senden` : vonName/vonRolle/vonId de la session (comme ln/hooks.js:1360) ;
  - `kraftstoff.einreichen` : `fahrzeugId` tiré du Kennzeichen (verrou TÜV) ;
  - `backup` passe `rolle` ;
  - `akten.konsolidieren` : `schreibRechte` vivants ;
  - `unterkunft.freigeben` : Belegung de l'homme nommé, dans la bonne maison ;
  - nouvel adaptateur `dokumentAblage.nachfuehren` (Akte « AKTE-2026-VT2609-Bnn » tirée de la prose) ;
  - identité « Nom (Mnn) » ;
  - un compte `p-…` est remplacé par la personne dans l'objet.
- **Juge** (`pruefer.mjs`) :
  - NOTIFICATION : une porte de retrait (`wirkung: "retrait…"`) est jugée sur ce qui disparaît ; `glocke: []` donne PASS ;
  - RÜCKWEG : un aller sans effet donne NS ;
  - IDEMPOTENCE : NS sous DOUBLE CLICK D3/D5 ;
  - CLOSED MONTH : `monatDes` lit `datum`, puis `tag` ISO, `monat`, la clé LN ; décision du propriétaire = M2 ;
  - DOUBLE CLICK : référence rejouée sous la même graine (`mitZufall`).
- **Fiches** (`scripts/v10/lauf4/kontrollen.mjs` FAKTEN) :
  - `bedingung` / `wirkung` / `audit.wenn` sur empfangBestaetigen, vorschlagBestaetigen, alleDurchgefuehrt, erklaerungZurueckziehen, mitarbeiterEntfernt, praesenzSetzen, praesenzVerlassen et dokumentTypenDublettenZusammenfuehren ;
  - `keinInverse` sur umhaengen et zeigerSetzenViele ;
  - `ansicht` d'entscheidungAblehnen ;
  - `schichtStatus` pour durchgefuehrtSetzen ;
  - belegungId de unterkunft.belegen ;
  - Entscheid 40 (Nachtrag GF après clôture) sur abrechnungNachtragen ;
  - `wer: "Fuhrpark-Manager"` et `von: "Qualitätsmanagement VT2609"` retirés des gestes.
- **Drehbuch 2026-12-06** : t11-5 devient `2026-12-06|gf|t11-5-stellungnahme|M13#v3` (la Stellungnahme se pose sous la GF).
- **Tests déjà mis à jour** : gs0-d2 ③ (monatDes), gs0-d2 kanal ③, gs0-d3 QM ④.

### 9.3 La suite, dans l'ordre (sur `claude/epic-hamilton-bfiuy1`)
1. **Chaîne complète** : la passe de gate-sweep a été interrompue, les artefacts sont à moitié régénérés et `LIENS-LAUF-4.json` a été pris `--ours` au merge. Procédure de la section 5, plus `leser-anker.mjs --tabelle` (et `--lots v3`, `--lots kontrolle`), `liens.mjs --plan --controle` et `refus-motif-leer.mjs`.
2. **Course 5** : `TZ=Europe/Berlin node scripts/v10/lauf4/course.mjs --aus <dossier hors dépôt>`, environ 50 min, un vitest par jour. Ne pas toucher scripts, src ni drehbuch pendant la course : chaque jour les relit. Copier ensuite les `BEWEIS-BANC-*.jsonl` dans `docs/AUTOPILOT/VT2609/LAUF-4/`, puis lancer : chaîne → `ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js` → chaîne.
3. **Les 32 tests rouges** du dernier passage (liste complète dans la note de relais) :
   - environ 20 épingles d'un rouge réparé, à réécrire pour documenter la réparation : gs0-d1 dix-cellules ①② (comptes), le-droit-se-demande ④, un-caractere-de-moins ④, un-dossier-en-prose ③, gs0-d2 une-annotation ③④, gs0-d3 le-rueckweg-choisit ①, plus ceux de 9.1 ;
   - environ 8 artefacts qui reverdissent après les étapes 1 et 2 : kontrollen ①⑦, liens ⑦⑨, profil-tage ⑤, leser-anker-poser ⑬, sceaux-morts ②, m4-rejeu ;
   - **à juger** : `banc-spielen.test.js` A①/A② (covoiturage) et « conduite des chantiers » A①, rougis par `datenTor` session d'abord. Soit épingler le nom de session, soit revenir à « geste puis session » et ne forcer la session que pour `distanzRepository.adresseGeaendert`.
4. **Rouges probablement encore ouverts après la course 5** :
   - DOUBLE CLICK `verwaltungRepository.dokumentAblaufMelden` (« 832 → 826 avis ») : remesurer à partir de serene 5f0997c55 ; s'il reste un défaut produit, commit produit séparé ;
   - DOUBLE CLICK `unterkunftVertragRepository.anlegen` ;
   - `todoRepository.aufgabeErinnerungenSenden` : il faut une tâche due au monde le 07.12 ;
   - geste 12-03 `lohn|nachweise-erzeugen` (`maenner: 15`) : geste de masse sans adaptateur ;
   - `zeitbefundRepository.abrechnungNachtragen` essai `einsatzleiter|veraltet` : refus normal, réservé à la GF ; l'oracle est à corriger.
5. **Écran (campagne de 28 jours, comptes de campagne : annoncer, puis « go »)** :
   - la copie figée était dans le conteneur de gate-sweep et elle est perdue. Il faut la refaire depuis 8773a967b : worktree, `ln -s <repo>/node_modules`, `npx vite build`, puis `node scripts/v10/lauf4/ecran/kopie.mjs einfrieren --von dist --erwartet index-C0rKbYKK.js`. Le build est reproductible et redonne index-C0rKbYKK ;
   - la servir : `node scripts/v10/lauf4/ecran/kopie.mjs servieren --kopie /root/JosanV10/lauf4-kopie/index-C0rKbYKK --port 4609` ;
   - jouer chaque jour : `TZ=Europe/Berlin node scripts/v10/lauf4/ecran/spielen.mjs --tag <jour> --kanal chromium --ohne-trace --fortsetzen --kopie <copie>`, pour les 28 jours 2026-11-26…2027-01-07 (même liste que course.mjs) ;
   - le joueur vise **les copies staging uniquement** (`lauf4.staging.localhost:4609`), jamais la prod ;
   - 11-29 n'a été joué qu'en partie : ses preuves sont commitées jusqu'à a48b9bf7c ;
   - recettes : `scripts/v10/lauf4/ecran/rezepte/` (`rz-*` par famille, `tor-<porte>.json` par porte) ; juge `pruefen.mjs --tag`.
6. **Seiten-Abdeckung à 100 %** : les lignes non vertes viennent des campagnes LAUF-2/3 (« ausgelassen », « braucht Staging »). Elles sont à rejouer au niveau écran, après le point 5.
7. **Fin de course** : seulement à ce moment, poser E4 `20261105030100` sur staging puis en prod, et rallumer les interrupteurs E6 (`dokumente:fristen_server`, `unterweisung:fristen_server`, `ln:unterschrift_server`). Jusque-là, laisse 030100 hors du staging et les E6 sur « aus ».

### 9.4 Règles propres à ce travail
- Le rappel planifié de serene-cray (09:04 UTC) appartient à sa session : ignore-le s'il t'arrive.
- Seuls les hunks produit désignés (9.1) et les recettes d'écran vont dans un train : jamais la branche entière, jamais les drehbuch, JOURS-BANC, BEWEIS ni JOUBAR.
- `App.jsx` reste à 22520 lignes. Les ancres se posent en ligne, à nombre de lignes inchangé.
- Le stop-hook exige que les preuves en cours soient commitées et poussées à chaque arrêt.
- Le drehbuch v3 se réécrit en JSON `indent=1`, avec vérification de l'aller-retour et écriture atomique (fichier temporaire puis `os.replace`).
