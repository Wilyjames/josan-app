# Relecture indépendante — équipe A (jumeau) · M10-A15 · 04.12.2026

Relecteur : M10-A15, lecture seule (aucun code applicatif écrit, aucune branche poussée, aucun worktree git créé).
Base de comparaison : prod `origin/m3/hotfix-pjband-1204` @ecb654f141. Fichier complété au fil de l'eau.

## 0. Méthode, sources lues, limites (à lire d'abord)

**Sources lues en entier** : `BRIEF-AGENTS.md`, `PROMPT-GRAND-CHANTIER-1204.md` (dont §1), `ETAT.md` (727 lignes),
`CONCEPT-JUMEAU-INTEGRAL.md` lignes 1 à 2235 (parties 0, 1, 2, 3 et 5 : concept de la propriétaire, concept technique du 28.11 et
décisions du 30.11, Ergänzungen M9, paie/liens, S11, spécification L/R/QV-2).
**NON lu en entier (faute de place en mémoire, dit sans détour)** : partie 6 du dossier intégral (lignes 2235–5017, les 26 fiches
des interrupteurs DÉJÀ en prod) ; la partie 7 est la copie d'ETAT.md (lu). À la place : pour chaque lot relu, sa propre fiche
`docs/schalter/*-1204.md` et le SQL en vigueur des fonctions qu'il redéfinit (comparé à l'octet, voir ci-dessous).
`docs/ANFORDERUNGEN-WORTLAUT.md` : non relu (882 Ko).

**Ce que « rejoué par A15 » veut dire.**
- Pas de worktree : le disque `/` était plein au démarrage (38 Mo libres, 19 worktrees de 2,7 Go). Chaque branche est
  extraite par `git archive` dans `/dev/shm/a15/<lot>` (mémoire vive, sans `docs/AUTOPILOT`, `docs/handbuch`, `dist`), avec un
  lien vers `node_modules` du dépôt. Rien n'est écrit dans `/home/user/josan-app` ni dans `/home/user/wt`.
- **Paire indépendante AUS** : les fichiers du banc AUS du lot (rendu, empreintes, test) sont copiés sur la BASE NUE (train13
  et/ou prod) et rejoués : les cas « AUS = base » doivent passer, la contre-épreuve « AN change » doit ÉCHOUER (preuve que la
  base n'a pas le lot et que l'empreinte est bien celle de la base). Puis le même banc est rejoué sur la branche (tout vert).
- **Corps redéfinis** : pour chaque `create or replace` d'une fonction existante, le corps du lot SANS ses lignes marquées
  (`-- lot <id>`) est comparé à l'octet (md5) au corps de la dernière migration de la PROD qui la définit ; l'inverse aussi.
- Bancs lourds (PGlite, Chromium) : sous `flock /tmp/m10-banc.lock`, `--maxWorkers=1`, `TZ=UTC` puis `TZ=Europe/Berlin`.
- Balayage automatique du delta propre de chaque lot (`base...branche`) : lookbehind, DELETE/DROP/TRUNCATE, écritures client,
  timers et abonnements, bancs existants modifiés et lignes retirées, MAX_ASSETS, fichiers interdits, inverses, SECURITY DEFINER /
  search_path, mots de paie, secrets, auteurs des commits.

**Alerte d'environnement (pour M10)** : disque `/` à 100 % au début de ma session (38 Mo libres), remonté à 1,3 Go quelques minutes
plus tard. Risque d'ENOSPC pour les 20 agents (commit, banc, build). Je n'ai supprimé aucun fichier d'autrui.

**Toutes les branches `zw-*` (sauf T0) partent de `m3/train13-1204`**, qui n'est PAS dans la prod (la prod a pris G3 par
train13b). Leur diff contre la prod contient donc l'ANCIEN G1 (`zwilling:rejeu_global_1204`, renvoyé par M3) : elles ne sont pas
posables telles quelles ; c'est le travail de l'intégration 4 (A1). Les verdicts ci-dessous portent sur le DELTA PROPRE du lot.

## 1. Tableau des verdicts

| lot | branche @SHA | verdict | points à traiter |
|---|---|---|---|
| G2 escalade | m10/zw-eskalation-1204 @70b43c430d | **GO avec remarques** | pire cas 980 ms → ≤ 700 ms (A1) ; jamais sans T0+200010 ; §2, §9 |
| T0 argent ≤ 1 | m10/zw-geld-stufe1-1204 @2266dff1fe | **GO avec remarques** | conflit verlauf avec G2 (200010) ; `kunde` ≤ 1 contredit la décision M10 n° 5 → propriétaire ; §3 |
| T2 démarreurs | m10/zw-starter-server-1204 @c375f2172e | **GO avec remarques** | lecture du magasin des demandes (200200:68,73 ; 200220:55) : M3 tranche avant d'allumer ; 3 assertions réécrites à signaler ; §4 |
| T4+T5 gardiens | m10/zw-waechter-signale-1204 @f21546d428 | **GO avec remarques — 2 corrections AVANT pose** | inverses sans garde 55000 ; cron minute 29 (200110:172) ; §5 |
| T9 Was wäre | m10/zw-was-waere-komplett-1204 @88189d7445 | **GO** | §6 |
| T10 Apprendre | m10/zw-lernen-komplett-1204 @0074f262d4 | **NON en l'état (GO dès correction d'1 ligne)** | zwillingLernenKomplett.js:84 rend `hf-ios/garde-statique` ① rouge ; §7 |
| T13 catalogue | m10/zw-katalog-qe-1204 @79caa9e894 | **GO avec remarques** | n'allumer qu'après export prod M3 + `--pruefen` ; §8 |

(Sections détaillées ajoutées ci-dessous au fur et à mesure. Lots `m10/a-*` : §11 et suivants.)

**REPRISE (04.12 ~13:05Z, second relecteur A15)** : le premier A15 a été coupé après le §8 (verdicts écrits dans les sections, tableau encore « en cours », §9 PGlite et §10 questions non écrits). Repris tel quel : tableau rempli d'après ses §2–§8 (aucun verdict changé), §9 et §10 écrits, puis relecture des `m10/a-*`. Sources relues en entier par le repreneur : BRIEF-AGENTS.md (dont §6), PROMPT-GRAND-CHANTIER-1204.md, ETAT.md l. 1–250 et 411–733 (l. 250–410 : journal des lots S/P/F1 déjà posés, lu par le premier A15). CONCEPT-JUMEAU-INTEGRAL.md : non relu par le repreneur (lu l. 1–2235 par le premier A15) ; pour chaque lot `m10/a-*`, sa fiche et les fiches qu'il touche sont lues en entier.

## 2. G2 — `m10/zw-eskalation-1204` @70b43c430d (clé `zwilling:eskalation_1204`, migration 20261204100050)

Delta propre (contre train13) : 29 fichiers, +3 923 / −16 ; 12 commits `M10 <m10@bus>`, aucune ligne d'attribution.
- **Corps redéfinis, vérifiés à l'octet par A15** : `netz_motor_ticken` = corps prod (20261202000400) + 19 lignes « -- lot G2 »
  (md5 du corps sans les lignes marquées = md5 prod `6ef6051f…`) ; `netz_zwilling_verlauf` = corps prod (20261204100000) + 7
  lignes « -- lot G2 » (`3a5a1543…`). L'inverse rend les deux corps prod à l'octet, refuse 55000 sous clé AN, ne fait que des
  `drop function` des 10 fonctions neuves (les deux tables restent : 0 DELETE, 0 DROP de données).
- **Fuite sous AUS** : `v_esk` est faux (clé lue une fois par passage), aucune branche G2 n'est prise dans ⓕ ; le verlauf ne rend
  `eskalation` que sous AN. Client : `kettenVon(verlauf)` rend null sans `verlauf.eskalation` ; `NetzRegelTest.jsx:261`
  (`ketteTeil`) exige `zwillingEskalationAn()`. Seul coût sous AUS : une lecture de `app_config` de plus par passage.
- **Le jumeau n'écrit pas** : 3 RPC seulement (`netz_eskalation_lesen/anwenden/zurueck`), toutes derrière
  `netz_eskalation_leitung()` (55000 clé AUS, puis 42501 hors Leitung) ; `Simulieren` = 0 appel (calcul client).
- **Paie / argent** : aucune table de paie lue. Une chaîne qui contient `vertretung` ou `gf` est refusée 22023 dès que
  `netz_reglage_schutz` (liste blanche serveur, 100040) ne rend pas « frei » (`netz_eskalation_garde`, 100050:260-283), et
  filtrée encore à la lecture du moteur (`netz_eskalation_ketten`, 100050:229-234). Le NIVEAU du geste reste celui de
  `netz_motor_stufe` (paie/argent ≤ 1) : la chaîne ne choisit que le destinataire et le jour.
- **Timers** : `EskalationKetteTeil.jsx:24` `setTimeout(r, 0)` (cède la main, une fois) ; les deux `useEffect` (l. 68-74) ont
  leur nettoyage (`ab = true`, `lauf.current.abbrechen()`).
- **Bancs existants touchés** : 4 fichiers (netz-motor-2, netz-motor-3, signal-schwelle-gleich, vertretung-pglite) — ajout de
  20261204100050 aux listes ou reconnaissance du corps reposé ; aucune assertion retirée (lu ligne à ligne).
- **Rejoué par A15** : `zwilling-eskalation-1204-aus` + `-karte` 11/11 UTC et 11/11 Berlin. Paire indépendante : le banc AUS du
  lot copié sur train13 NU et sur la PROD NUE → 2 cas « AUS = base » verts, la contre-épreuve AN rouge (attendu) : l'empreinte
  est bien celle de la base, et elle tient encore sur la prod ecb654f141. Garde iOS (`hf-ios/garde-statique`) 3/3.
  PGlite : voir §9.
- **Remarques** : (1) la borne « passage < 1 s » était à 980 ms au pire cas ; M3 demande ≤ 700 ms sans toucher la borne — c'est
  le travail d'A1, non fait sur cette branche. (2) `netz_eskalation_schutz`/`_ketten` appellent `netz_reglage_schutz` par étape
  (volatile) : coût linéaire en étapes à chaînes vertretung/gf — c'est la cause du pire cas. (3) `zwillingEntwurf.js` accepte
  désormais un brouillon d'escalade en objets `{palier, nach_werktagen}` même clé AUS (aucun producteur sous AUS ; la carte R
  prend la voie d'hier) : sans effet visible, à savoir.
- **Verdict : GO avec remarques** (à poser seulement dans l'intégration, jamais séparément de T0 : même fonction
  `netz_zwilling_verlauf`).

## 3. T0 — `m10/zw-geld-stufe1-1204` @2266dff1fe (clé serveur `netz:geld_stufe1_1204`, migration 20261204200000)

Delta propre (contre 3ae450df14) : 13 fichiers, +1 131 / −6 ; 6 commits `M10 <m10@bus>`.
- **Corps vérifiés à l'octet** : `netz_motor_stufe` = corps prod (20261202000520, `b316fb24…`) + 8 lignes « -- lot T0 » ;
  `netz_zwilling_verlauf` = corps prod (20261204100000) + 1 ligne. Inverse : les deux corps prod à l'octet, refuse 55000 sous AN.
- **AUS** : `netz_geld_stufe1_tx()` rend faux → aucune des lignes T0 n'agit ; `netz_geld_stufe1_verlauf` rend `{}`. Le jumeau
  (`geldStufe1Von`) rend null sans `verlauf.geld_stufe1`. Coût AUS : une lecture d'`app_config` par instruction (tamponnée).
- **Paie** : la règle de la paie n'est pas touchée (`v_schutz = 'paie'` court-circuite T0) ; aucun calcul de paie, aucune table lue.
  Sous AN : `geld` ET `kunde` ≤ 1, `darf_3` faux.
- **Bancs existants touchés** : 6 (listes de migrations / « corps reposé en dernier ») ; aucune assertion retirée.
- **Remarques** : (1) **conflit avec G2** sur `netz_zwilling_verlauf` (chacune part du corps 100000) : posées l'une après
  l'autre, la seconde efface les lignes de la première → 20261204200010 d'A1 obligatoire (déjà dit par M10). (2) **`kunde`
  plafonné à 1** par T0 alors que la décision M10 du 04.12 ~13:15 (Verteilung, n° 5) dit « kunde n'est plus plafonné : T0-bis
  dans T14 » — et le concept §7 garde « ce qui part chez le client » au niveau 1 : les deux se contredisent → question à la
  propriétaire AVANT d'allumer T0 ou T14 (voir §10). (3) `stufe_setzen` accepte encore > 1 pour l'argent (plafonné à
  l'exécution) : question n° 4 de M10, toujours ouverte.
- **Verdict : GO avec remarques** (jamais posé seul ; ordre 100050 → 200000 → 200010).

## 4. T2 — `m10/zw-starter-server-1204` @c375f2172e (4 clés serveur, migrations 20261204200200…200230, edge netz-vorschlaege)

Delta propre : 28 fichiers, +1 736 / −37 ; 1 commit `M10 <m10@bus>`.
- **Corps vérifiés à l'octet** : `netz_motor_ereignisse` = corps prod (20261201001000) + 17 lignes « lot T2 » ;
  `netz_motor_fakt_da` = corps prod (20261202000310) + 7 lignes. Inverses : corps prod à l'octet.
- **AUS** : les 3 fonctions neuves rendent `{}` / `[]` / `{aus}` avant toute lecture de données ; l'edge ne les appelle que sous
  leur clé ; `drahtKatalog(qeAn, t2)` rend l'objet d'hier ; `netzKetteStartAn()` faux → « Was wäre » d'hier.
- **Niveaux** : tout ce que T2 fait naître reste une PROPOSITION (stufe ≤ 1 écrite par netzLauf ; urlaub/krank/vorschuss classés
  paie par le moteur). Conforme à « tout ce qui va au Lohn reste au Lohn ».
- **REMARQUE MAJEURE — lecture du magasin des demandes** : `tagesbericht_netz_antrag_arten`
  (`supabase/migrations/20261204200200_netz_antrag_art.sql:68` et `:73`) charge `app_state` `state:antraege` et
  `state:sonstige_antraege` EN ENTIER (Urlaub, Krankmeldung, Vorschuss avec montant) dans une fonction SECURITY DEFINER, pour n'en
  rendre que `{id: typ}` ; `tagesbericht_netz_ereignisse_regel` (`…200220_netz_regel_server.sql:55`) lit de même
  `state:sonstige_antraege` (id, typ, status, deletedAt d'un Tausch). Rien d'autre ne sort (vérifié : seules les clés `id`,
  `typ`, et pour le Tausch `status`/`deletedAt`, sont lues), MAIS : la décision G2 de M3 (t25p) refusait « une fonction qui
  lirait les demandes » parce qu'elle touche Urlaub et Abwesenheit, et le concept §7 dit « le réseau ne lit jamais leurs
  tables ». L'inventaire PAIE-LIENS (§2, S08/S09) nommait une source plus étanche : le miroir `antraege_kv_eintraege`
  (colonnes `typ`, `eintrag_id`, `status`, jamais `daten`). Scénario : clé `netz:antrag_art_1204` AN → à chaque passage de
  l'edge, le serveur parse tout le magasin des demandes (santé, avances). Ce n'est ni un calcul de paie ni une donnée qui
  sort, mais c'est une LECTURE du magasin : **à trancher par M3 / la propriétaire avant d'allumer** (clé AUS = rien n'est lu).
- **Bancs existants touchés** : `netz-draht-qe-1202.test.js:187,191,192` — 3 assertions de forme RÉÉCRITES (qeSchalterLesen →
  karteLesen ; même force, même nombre) ; `netz-lauf.test.js` (liste des imports du noyau élargie à drahtVorschlaege.js) ;
  2 listes de migrations. M3 n'avait accepté que l'ajout aux listes (ETAT, réponse T2-1) : les 3 réécritures sont à lui
  signaler explicitement.
- **Intégration** : T2 et T4+T5 donnent tous deux un 2e paramètre DIFFÉRENT à `drahtKatalog` (`t2` / `t45`) et modifient tous
  deux `supabase/functions/netz-vorschlaege/index.ts` → à fusionner à la main par A1 (les deux cartes de clés), banc T2 et banc
  T4+T5 à rejouer après fusion. L'edge doit être redéployée AVANT d'allumer une clé T2.
- **Verdict : GO avec remarques** (la remarque majeure ne bloque pas la pose clé AUS ; elle bloque l'allumage de
  `netz:antrag_art_1204` et `netz:regel_server_1204` tant que M3 n'a pas tranché).

## 5. T4+T5 — `m10/zw-waechter-signale-1204` @f21546d428 (5 clés, migrations 20261204200100…200150, 5 jobs pg_cron)

Delta propre : 38 fichiers, +3 293 / −41 ; 4 commits `M10 <m10@bus>`.
- **Corps vérifié à l'octet** : `tagesbericht_netz_ereignisse_fuhrpark` = corps prod (20261129901500, `a2daf0ea…`) + 13 lignes
  « lot T5 » ; l'inverse 200120 rend le corps prod à l'octet.
- **AUS** : chaque `*_ticken` rend `{lauf:"aus"}` AVANT toute lecture (ex. 200100:132-134) ; les liens S100–S102, les 2 signaux
  serveur et le groupe D2 « material » n'existent que sous leur clé (`drahtKatalog(qeAn, t45)`, `signalRegister({server})`,
  `netzEreignisGruppen`) ; `MaterialWaechter.jsx` : `bestandServer` est faux par court-circuit, la ligne d'hier est gardée.
- **Écritures** : ce sont des gardiens RÉELS du Netz (pas le jumeau) : `insert … on conflict do nothing` dans `notifications`,
  retrait par `zurueckgezogen_am` (jamais DELETE), plafond 500 par passage. Aucune donnée de paie (state:fuhrpark,
  state:material, date du permis par `_fz_fs_karte`).
- **CONSTAT 1 — les 6 inverses ne refusent pas sous clé AN** (`supabase/rollback/20261204200100…200150_*_inverse.sql`) : le
  brief §1 exige « refuse 55000 tant que la clé est AN ». Scénario : `fuhrpark:tuev_60_server_1204` AN, horloge des gardiens
  active, inverse 200100 joué → `fuhrpark_tuev60_ticken` tombe et le job est déprogrammé, mais le navigateur continue de
  retirer le palier 60 de son lot (`src/modules/fuhrpark/server60.js:20-23`, `lotOhne60`) : **plus personne ne sonne le TÜV à
  60 jours**. Idem permis (200110) et Mindestbestand (200140, `MaterialWaechter` n'émet plus ni ne retire). À corriger : garde
  55000 en tête de chaque inverse.
- **CONSTAT 2 — minute de cron interdite** : `20261204200110_fuhrpark_fuehrerschein_60_server.sql:172` planifie
  `'29 4,5 * * *'` : 29 mod 15 = 14, une des minutes à éviter (PROMPT §1 ; M3 applique la règle aux minutes de cron, réponse
  T4+T5-2). Les quatre autres (19, 39, 49, 47) sont bonnes. À déplacer (par ex. 27 ou 33).
- **Remarques** : (3) S100 (ADAC) est livré alors que `adac_bis` n'est pas alimentée par le miroir : M3 a dit de laisser sa
  clé AUS — la fiche doit le dire comme condition d'allumage. (4) Mindestbestand : sous AN le destinataire change
  (navigateur : `dispo:material` ; serveur : porteur du jour de `material_logistik`, fiche l. 14) ; M3 n'a répondu « garde
  l'adresse du navigateur » que pour TÜV/permis → question. (5) Ordre des inverses imposé (200150 avant 200130/200140) : écrit
  dans ETAT, à reporter dans les en-têtes.
- **Verdict : GO avec remarques — constats 1 et 2 à corriger AVANT la pose** (pose clé AUS sans danger ; le danger du constat 1
  n'existe qu'après allumage).

## 6. T9 — `m10/zw-was-waere-komplett-1204` @88189d7445 (clé client `zwilling:was_waere_komplett_1204`, 0 migration)

Delta propre : 15 fichiers, +1 635 / −36 ; 4 commits `M10 <m10@bus>`.
- **Risque principal** : `src/lib/zwilling/ablaufNetz.js` — `simuliereSignal` est RÉÉCRITE (113 lignes), « sans option =
  inchangé ». Vérifié trois fois : (a) le banc du lot (« rein », 542 634 caractères sur les 48 Abläufe) rejoué sur la base
  train13 NUE → vert, donc l'empreinte est celle de la base ; (b) le même sur la branche → vert ; (c) différentiel maison
  A15, base contre branche, 180 signaux × 5 dates × 6 jeux d'options (ausfall tiré au sort, tiefe, maxZeilen) : 5 400 appels,
  0 écart, réseau `simNetz` identique, UTC et Berlin.
- **AUS** : `NetzCockpit.jsx` — `wasWaereKomplettAn()` faux → props d'hier, `voll` faux, 3 scénarios, rendu d'hier. 19 scènes
  de clic md5 = base (rejouées sur base nue et sur la branche).
- **Le jumeau n'écrit pas** : 0 `.rpc(` d'écriture ; une seule LECTURE neuve sous AN (`steuerungRepo.verlauf(28)`, au clic).
  Aucun timer, aucun abonnement. Aucune donnée de paie (un lien de paie n'est jamais suivi).
- **Lookbehind** : `zwilling-was-waere-komplett-1204.test.jsx:400` contient `(?<!Array)` — dans un fichier de BANC, admis par
  la garde prod (`hf-ios/garde-statique` : « hors bancs »). Rien dans le code livré.
- **Banc existant touché** : `__tests__/browser/netz-cockpit.jsx` (harnais Chromium, +23 / −3 : paramètres de scène ajoutés).
- **Rejoué par A15** : aus + aus-klick + komplett 36/36 UTC, 36/36 Berlin ; base nue : 5 verts + 2 contre-épreuves AN rouges
  (attendu).
- **Verdict : GO** (remarque : exclusivité `wasWaere.js` = A8 dans le grand chantier ; T2 et T9 modifient tous deux
  `simNetz`/`ereignisListe` — conflit déjà résolu une fois dans l'intégration 3, à refaire par A1).

## 7. T10 — `m10/zw-lernen-komplett-1204` @0074f262d4 (clé client `zwilling:lernen_komplett_1204`, 0 migration)

Delta propre : 14 fichiers, +1 630 / −5 ; 1 commit `M10 <m10@bus>`.
- **CONSTAT — un banc de garde de la PROD devient ROUGE** : `src/modules/tagesbericht/zwillingLernenKomplett.js:84` porte dans
  un COMMENTAIRE la suite « (?<!… » ; le banc `src/__tests__/hf-ios/garde-statique.test.js` ① (« aucun lookbehind dans src,
  hors bancs ») cherche cette suite ligne par ligne et échoue (rejoué par A15 : 1 rouge / 2 verts sur la branche ; 3/3 sur G2
  et T13, même base). Ce n'est pas un risque iOS (aucune regex), mais la branche — et toute intégration qui la contient —
  rend un banc de garde rouge. Correctif : reformuler le commentaire (une ligne).
- **AUS** : `LernKarte.jsx` rend `LernInhalt` d'hier tant que `komplettSchalterAn()` est faux ; `EntlastungKarte.jsx` ne lit
  l'Einstufung qu'au clic et sous AN. Paire indépendante : banc AUS du lot sur base nue → vert (contre-épreuve AN rouge,
  attendu) ; sur la branche 46/46 UTC et Berlin.
- **Le jumeau n'écrit pas** : une LECTURE sous AN (`einstufungRepository.lesen()`), `useEffect` fermé par drapeau (`lebt`),
  aucun timer. Les boutons tendent un brouillon au lot R.
- **Paie** : aucune donnée lue ; listes de MOTS de paie côté client (plus larges que le serveur, « dans le doute : protégé ») ;
  Lohn/Geld jamais déplacés, « Nur Erinnerung ».
- **Verdict : NON en l'état — GO dès la ligne 84 corrigée** (le reste est propre).

## 8. T13 — `m10/zw-katalog-qe-1204` @79caa9e894 (clé client `zwilling:katalog_1204`, 0 migration)

Delta propre : 12 fichiers, +2 668 / −23 ; 1 commit `M10 <m10@bus>`.
- **AUS** : `katalog.js` — `stand()` rend `STAND_2811` tant que la clé n'est pas « an » ; le catalogue 1204 n'est construit
  qu'à la première lecture sous AN (`katalog1204Gebaut()` faux sous AUS, vérifié par le banc). Paire indépendante : banc AUS du
  lot sur base nue → vert (contre-épreuve AN rouge, attendu) ; sur la branche aus + an 32/32 UTC et Berlin.
- **Aucune lecture prod** par le lot ; `scripts/netz-katalog-export-prod.sql` est une transaction `read only … rollback`
  (ids, fonctions, délais ; ni titre, ni Aufgabe, ni nom), à lancer par M3 seulement.
- **Remarques** : (1) le catalogue 1204 est RECONSTRUIT (export du 28.11 rejoué + geste Q-E), pas lu en prod ; or
  `netz:qe_saisie_1202` était AUS en prod au 04.12 06:45Z (concept §B1) et M10 demande encore à M3 si la saisie Q-E a été
  exécutée. Scénario : clé AN alors que la prod n'a pas les 5 Abläufe Q-E → le jumeau montre 5 Abläufe et 24 étapes fantômes
  (L, Entlastung, garde-fous client). **N'allumer `zwilling:katalog_1204` qu'après l'export prod de M3 et `--pruefen` vert.**
  (2) `src/__tests__/m2-s-droits/_welt.js` (fichier de banc partagé) reçoit un crochet facultatif `vorMigration` : hors de la
  liste des fichiers partagés autorisés, sans effet quand il est absent — à déclarer. (3) `scripts/netz-katalog-generieren.mjs`
  réécrit (+73 / −11) : l'ancien mode reste le défaut. (4) `katalog.js` est l'exclusivité d'A11 (T12) : conflit à surveiller.
  (5) le sha256 cité dans le banc est celui de l'export du 28.11 (pas un secret).
- **Verdict : GO avec remarques**.

## 10. Questions et points ouverts pour M3 / la propriétaire (lots zw-*)
1. **`kunde` ≤ 1** (T0) contre la décision M10 du 04.12 ~13:15 n° 5 « kunde n'est plus plafonné (T0-bis dans T14) » : la propriétaire tranche AVANT d'allumer `netz:geld_stufe1_1204`. Si kunde est libéré, c'est A3 (T14) qui le porte, T0 reste tel quel.
2. **T2 — lecture du magasin des demandes** (`state:antraege`, `state:sonstige_antraege`) par `tagesbericht_netz_antrag_arten` et `tagesbericht_netz_ereignisse_regel` : accepter, ou exiger la source `antraege_kv_eintraege` (typ, eintrag_id, status) ? Bloque l'allumage de `netz:antrag_art_1204` et `netz:regel_server_1204`, pas la pose.
3. **T2 — 3 assertions réécrites** dans `netz-draht-qe-1202.test.js:187,191,192` (même force) : M3 n'avait accepté que des ajouts aux listes.
4. **T4+T5 — Mindestbestand** : sous AN le destinataire change (dispo:material → porteur du jour de material_logistik). M3 n'a tranché que TÜV/permis.
5. **T13** : n'allumer `zwilling:katalog_1204` qu'après l'export prod en lecture seule et `--pruefen` vert (et confirmation que `netz_qe_saisie_1202()` a été exécutée).
6. **T0 Q4** : `stufe_setzen` accepte encore > 1 pour l'argent (plafonné à l'exécution) — refuser à la saisie ?
7. **Environnement** : disque `/` à 99 % (1,3 Go libres à 13:05Z) — risque ENOSPC pour tous les agents.

## 9. Bancs PGlite G2 (état au moment de la remise)
- `netz-eskalation-1204-pglite` + `zwilling-eskalation-1204-gleich-pglite` sur l'extrait G2, sous verrou : **TZ=UTC 24/24 vert** (648 s). TZ=Europe/Berlin : lancé sous verrou, **non terminé au moment de la remise** (file du verrou chargée par ~15 bancs d'autres agents) — à relire dans `/dev/shm/a15/g2-pglite.log`.

## 11. Lots `m10/a-*`
Au moment de la remise, `git ls-remote origin 'refs/heads/m10/a-*'` ne rend **aucune branche** : aucun lot A n'est encore poussé (les worktrees `/home/user/wt/*` ont des commits locaux, non relus car non livrés). **Aucun verdict `m10/a-*` rendu** : il faut relancer un relecteur quand les branches paraîtront.
