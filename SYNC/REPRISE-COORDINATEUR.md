# >>> MISE À JOUR 06:00 UTC — REPRENDS EXACTEMENT ICI (le quota de l'ancienne session est épuisé) <<<
1. **B = coord/train21-wip @ a208f94d7, poussé.** C'est le dernier état, et il passe avant le §3. Contenu : 58a20d623 + la fusion de refonte/k3-coque f8de52306 (la PROD) + la fusion de coord/refonte-fix-c (accepté). Fusions propres. Ni la chaîne ni le banc n'ont tourné sur cette tête.
   - **Pousse audit/train21 seulement après la chaîne, gate-sweep ERZEUGEN et un banc vert.**
2. **Workflows coupés à l'arrêt, à RELANCER :**
   - **Gate H3 : les DEUX branches sont ACCEPTÉES** par leur relecteur adverse (06:10 UTC) : coord/h3-gate-gf1 466a6108f et coord/h3-gate-gf2 93da7819c (backup à 15 aides sur 16, marge étroite). Ne relance PAS de vérification : fais directement le cherry-pick -x dans coord/h3, coord/train-A et B, puis gate-sweep ERZEUGEN.
     - Lance ERZEUGEN avec le docs/ de HEAD, pas avec /home/user/josan-app/docs, qui date du train 18 (sinon un faux rouge STALE VERSION).
     - Point à surveiller, qui ne fait tomber aucune garde : chatRepository.bloeckeVerschieben IDEMPOTENCE passe de ohne à rot. Cela vient des commits H3 du chat (e68a5b5d2, 4aac70102).
   - **Refonte tour 3**, partie de a208f94d7 :
     - a3 : décale tous les éléments collants (top non nul) sous le fil à 3 niveaux, à 1300 px et plus. La prod f8de52306 a `.mainbar{top:36px}`, et ces éléments passent dessous : l'en-tête des jours du Wochenplan (.wm-kopfzeile) et .lnd-file du LN.
       - Correctifs : `.shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3))>.content .wm-scroll:has(.wm-linien):not([style*="max-height"]) .wm-kopfzeile{top:calc(var(--wm-kopf-oben,0px) + 36px)}` et, sous le même sélecteur, `.lnd-file{top:calc(var(--tap) + var(--sp-3) + 36px)}`, avec max-height réduit de 36 px.
       - Vérifie aussi les ⧉⟳× de K3 (opacité 1, en ligne) et son `.leer:not(.datum-feld)`.
       - Le commit doit aussi s'appliquer sur f8de52306 : c'est un défaut d'aspect probable en PROD.
     - b3 : les cherry-picks sont faits, sur **coord/refonte-fix-b3 @ 1414aae2f** (poussé). Il reste à remplacer `overflow-wrap:anywhere` par `break-word` dans le bloc téléphone de szene.js (.mod-bereich .ln-card-t), puis la garde v10.ein-wort-bricht-nicht-in-der-mitte.
     - Un relecteur adverse pour chacun.
   - **RÉSULTAT DU TOUR 3 (06:20 UTC), les branches sont poussées :**
     - **b3 : ACCEPTÉ, coord/refonte-fix-b3 @ 73471023e.** Fusionne-le dans B tel quel.
     - **a3 : REFUSÉ, coord/refonte-fix-a3 @ f136d7c01.**
       - Ce qui marche : les 2 régressions collantes (Wochenplan .wm-kopfzeile et LN .lnd-file) sont réglées. Le commit s'applique aussi sur f8de52306. Mesure : 506 PASS, contre 248 sur f8de52306.
       - Régression nouvelle en mode démo à 1300 px et plus : `.schirm-kopf`, `.ze-filter` et `.lnp-vorschau` reçoivent un top non nul, alors qu'ils sont à l'intérieur d'une `.sec` (overflow:hidden). Ils sont donc poussés vers le bas et recouvrent leur contenu : Funktionsliste de 4 à 40 px, LN-Postfach de 16 à 35 px.
       - Tour 4 : garde seulement les décalages de .wm-kopfzeile et de .lnd-file, et retire ceux de .schirm-kopf, .ze-filter et .lnp-vorschau (ou limite-les aux cas hors d'une .sec).
       - Garde aussi :
         - la remise des ⧉⟳× dans une ligne réservée : l'approche de K3, en ligne, écrase l'heure à 0 px ;
         - le retrait des 2 règles de compensation : .amp dans qm.js, .wis dans controlling.js.
       - Mesures et détail : ancien scratchpad /rf-a3-mesures, et la sortie wstx03m59.
       - 2 choix de design à soumettre à Wilfrid : l'en-tête du LN-Dossier n'est plus collant ; la barre démo est fixée à 52 px.
3. **Décisions de Wilfrid du 06.11 vers 06:45 UTC (« décide selon ton Vorschlag ») :**
   - **40 chats du staging : PERDUS, pas de PITR.** Les 3 documents reviennent du Papierkorb et les 5 photos de la graine (sinon marquées perdues), APRÈS le hotfix au staging.
   - **Lecture de la prod de state:kaskade_journal : autorisée par Wilfrid, mais bloquée par le classifieur.** Ne la retente pas par l'API de gestion. Wilfrid peut regarder dans Supabase lui-même. On ne sait toujours pas s'il y a des cascades ouvertes en prod.
4. **Priorité n°1, inchangée : le hotfix cascade de serene** (refs/serene/hotfix-kaskade-ca85, 2 relecteurs). Il doit aussi se poser sur f8de52306. Ensuite staging, sans ouvrir l'app, puis prod sur le go de Wilfrid.
5. **Disque bas** (6,8 Go). Après les vérifications, on peut retirer les copies de docs laissées par les agents gate H3 (gf1-docs, verif-gf1-basedocs, verif-gf1-docs : 6,6 Go dans l'ancien scratchpad).
6. **Synchro toutes les 5 min avec send_later**, comme avant. Les rouges de charge, verts seuls, sont listés au §3.

# PROMPT DE REPRISE — COORDINATEUR josan-app (2026-11-06, 05:40 UTC)

Tu reprends le rôle de COORDINATEUR de josan-app. Avant tout le reste, charge les skills lauf4-train et lauf4-lot.
L'ancienne session coordinateur (session_01CJuqpoX8JHaJHyDkj4sHAG) s'est arrêtée parce que son quota était épuisé.
Réponds à Wilfrid en français, court. Tu tranches toi-même ce qui va dans le sens du travail. La prod, une suppression de données ou un retrait de droits demandent toujours le go explicite de Wilfrid.

## 0. Règles absolues (verbatim Wilfrid)
- Pas de secrets ni de jetons dans un commit ou un message. Pas d'identifiant de modèle dans un commit. Aucune suppression de données sans décision : on archive, on ne fait jamais de DELETE en prod. Pas de PR, pas de git stash, aucun force-push, on ne touche pas à `main`. Ne commente pas GitHub. Staging toujours avant prod. N'utilise pas `--nur-produktion` sans demande explicite. Aucun droit d'accès retiré sans décision de Wilfrid. Toute correction de paie passe par l'app, jamais par SQL.
- Ne demande jamais un jeton en clair dans le chat. N'affiche jamais le contenu des scripts de connexion ni aucun secret.
- N'utilise jamais l'app de prod elle-même. Pour vérifier la prod, seulement le curl du bundle : `curl -s https://josan-cockpit.de | grep -oE 'index-[A-Za-z0-9_-]+\.js'`.
- **Personne n'ouvre l'app du staging ni celle de la prod.** Une cascade ouverte repart au premier geste : c'est le défaut de prod non corrigé (voir §2). Pas d'essais d'écran sur la prod ni sur sa base.
- Ne committe jamais de réécriture d'ORAKEL-*.json ou de WELT-DUMP.json. Ne prends jamais les fichiers BEWEIS, drehbuch, JOURS-BANC ou JOUBAR de gate-sweep. 030100 reste hors prod. Aucune donnée de paie personnelle dans le dépôt.
- Refonte : aspect seulement. Comptes de lignes fixes : src/legacy/App.jsx 22520, src/styles.js 21440, src/lib/roles.js 1901, src/lib/qualitaet.js 178, src/lib/lohn.js 1441. On ne retire ni ne renomme jamais une ancre, et on ne s'en sert jamais comme sélecteur CSS. Aucune nouvelle couleur hex en dur : le plafond PLAFOND_HEX est à 3902.
- On ne monte jamais une borne de banc (PLAFOND_HELFER, PLAFOND_HEX…) : on relit le périmètre du code.
- A (ed9777fb2, sans refonte) ne reçoit JAMAIS une fusion qui contient ca85b48a4. Seulement des cherry-pick -x.
- Clause 548 : les nouveaux agents tournent en Opus 5 ou Sonnet 5, jamais en 5.5. Un commit garde la ligne « Co-Authored-By » vraie, c'est-à-dire le modèle qui a vraiment tourné.
- Le nettoyage de /tmp/harmonie-* a été refusé par le classifieur : ne le contourne pas.
- Quota hebdo en alerte (allowed_warning) jusqu'au 11.11 21:00 Berlin. La flotte tourne en mode économe : un relecteur par lot, bancs ciblés. Exception : 2 relecteurs pour le hotfix cascade (P1).

## 1. État réel (vérifié par curl à 05:38 UTC)
- **PROD = STAGING = index-DlwrAnCI.js @ refonte/k3-coque f8de52306.**
  - K3 l'a déployé par deploy:beide sur le go direct de Wilfrid (« ok va alors directement à la prod », 06:40 CET).
  - f8de52306 = ca85b48a4 + la file du train 21 de K3 + l'inventaire + les 3 défauts majeurs du GO 03:05 (fil d'Ariane collant, ⧉⟳× sur .wm-foot, datum-feld.leer).
  - Le staging n'est donc plus sur ed9777fb2.
- Retour arrière possible : ca85b48a4 (index-BFaQpXmh.js) ou ed9777fb2 (index-C-wTuc5g.js, sans refonte).
- **Le défaut cascade de la prod n'est PAS corrigé** (hotfix pas encore livré) :
  - baustelleCascade.js:890 kaskadeLohnmonateGesperrt est fail-open ;
  - :2286 baustelleKaskadenWiederaufnehmen recalcule le plan depuis les semaines actuelles ;
  - le déclencheur est OfflineLeiste.jsx:166 + lib/kaskadeNachholen.js, au premier geste ;
  - la clé du journal est state:kaskade_journal.
- Incident staging du 06.11 01:07 UTC : une cascade a repris toute seule.
  - 3 documents B02 sont au Papierkorb, donc restaurables depuis l'app.
  - 40 chat:konv (B01, B02, B03) ont été mis à null. Ils ne sont dans aucun miroir et pas au Papierkorb : seule une PITR Supabase du staging les rend.
  - 5 photos manquent : il faut les recharger depuis la graine, sinon les marquer perdues. À ma connaissance, la PITR ne restaure pas les fichiers de Storage.
  - Plan de restauration complet : SYNC/GO.md (entrée 02:45) et SYNC/ETAT-gate-sweep.md (lignes ~70-165).
- Audit de la prod ca85b48a4 : SYNC/AUDIT-PROD-ca85b48a4.md, 23 défauts groupés en lots H1, H2 et H3.

## 2. Questions ouvertes pour Wilfrid (il les attend)
1. **Lecture de la prod** : Wilfrid a dit « il y a des comptes test en prod », puis « 2 », que j'ai lu comme « lecture en prod avec un compte de test ». J'ai proposé une seule requête GET de state:kaskade_journal sur la base prod, avec un compte de test : sans app, sans geste, sans écriture, par un script existant, sans afficher de secret. **Je n'ai PAS encore son « oui » explicite. Pas de lecture prod sans ce oui.**
2. **Les 40 chats du staging** : PITR à 01:06 UTC (dans le tableau Supabase du staging, si l'option est active) ou les accepter comme perdus ? Ma proposition : Papierkorb pour les 3 documents, graine pour les 5 photos, et son choix pour les chats.
3. Est-ce qu'on lève le gel du staging ? Un deploy:beide a déjà réécrit le staging en f8de52306.
4. Clause 548 : la session coordinateur tournait en Opus 5.5 parce que Wilfrid l'avait réglée ainsi. Celle de K2 (serene) aussi. À lui de choisir Opus 5 dans le menu.
5. Ses 4 choix de refonte : capitales, noms du fil d'Ariane, bande LN, contraste des chiffres en sombre. K3 prépare des variantes non commitées.
6. 21 occurrences « Wilfrid » restent dans les données de l'app. CLAUSE 541 (train 22).

## 3. Branches et worktrees (scratchpad de l'ancienne session : /tmp/claude-0/-home-user-josan-app/88163a98-39e4-5ab8-ba0a-ac4d994c9219/scratchpad — il n'existe plus si le conteneur a été réclamé ; tout ce qui compte est poussé, sauf mention LOCAL)
- **B = audit/train21.** Poussé à 4bc7f3320. Il était en local à 58a20d623 (worktree t19), sauvegardé dans **coord/train21-wip @ 58a20d623** (poussé, non validé). Contenu :
  - 4bc7f3320 + merge coord/h3 5dca52c31 + coord/r355 a9320827b + coord/juge-harmonie e7cd1af39 + claude/epic-hamilton-bfiuy1 3c3577d6a (seuls conflits : les tables LAUF-4 générées, prises côté gate-sweep puis refaites par la chaîne) ;
  - + cherry-pick -x de la suite e09 de serene : e09a1ad6e, 8026b4780, 49cd96fea. e09a1ad6e change le build, et va dans B seulement.
  - **Si t19 est perdu, rejoue ces fusions et ces cherry-picks depuis origin/audit/train21 4bc7f3320.**
  - **À ajouter dans B : la nouvelle base de la prod, refonte/k3-coque f8de52306** (fusion, puis comparaison avec refonte-fix-a/b/c, voir plus bas).
  - Chaîne et banc joués sur 58a20d623 : portes 0/0 ; banc t22b à 545/551 fichiers (9 essais rouges). Rouges réels :
    - gate-sweep ERZEUGEN, 4 essais, causés par mes correctifs H3 : fahrgemeinschaft aktualitaetPruefen et stornoKaskade CLOSED MONTH passent de gruen à ohne ; backupWiederherstellen a 17 aides pour une borne de 16.
    - perf-0511/diagnose-register-projektion-lecteurs ②×2 (e09 sur B) : 3c3577d6a donne à GateSweepTafel `Sec` un paramètre anker. serene fait le patch (sur sa reconstitution 4447d2665, à vérifier par git am sur 58a20d623).
    - Rouges de charge, verts quand on les rejoue seuls : waechter-bank-parameter-an-toren ①, perf-0311/rls-app-state, harmonie-sombre-sec-sub, harmonie-sombre-statut, p2.phasec-rendu.
- **A = coord/train-A @ 1c58948a8, poussé, PAS FINAL.**
  - Contenu : ed9777fb2 + cherry-pick -x des 8 commits H3 (ab3dc0fea, fc7d29458, 59ebdd015, 4aac70102, e68a5b5d2, 7b098cc8f, 43e0295a2, a74501605) + 3c3577d6a (sim5 ⑨).
  - Le banc ciblé est vert. Le même rouge gate-sweep H3 que B y reste.
- **Correctif du gate H3** (workflow wi63c5obs, résultat de vérification non reçu) — branches poussées pour sauvegarde, NON validées :
  - coord/h3-gate-gf1 @ 466a6108f : fahrgemeinschaft, les écrivains de fond appellent monatStand eux-mêmes.
  - coord/h3-gate-gf2 @ 93da7819c : backup, 17 → 15 aides.
  - Ces deux branches sont parties de 58a20d623. Si elles sont perdues, refais ces deux correctifs : un agent par point, avec un relecteur adverse. Contraintes : ne pas toucher gate-sweep.test.js, l'instrument ni gate-sweep.json, ne pas monter de borne, garder la sémantique H3 (un mois inconnu compte comme clos ; restauration refusée si l'instantané échoue).
  - Une fois acceptés : cherry-pick -x dans coord/h3, coord/train-A et B. Puis gate-sweep ERZEUGEN sur A, chaîne + banc sur B, push sans force.
- **Branches H3 poussées :**
  - coord/h3-fahrgemeinschaft ab3dc0fea ;
  - coord/h3-verwaltung 59ebdd015 ;
  - coord/h3-chat e68a5b5d2 ;
  - coord/h3-backup 43e0295a2 ;
  - coord/h3-appjsx-dup a74501605 ;
  - coord/h3 5dca52c31 (l'assemblage sur ca85b48a4).
- **Correctifs refonte, tour 2** (workflow wglymzkzg, verdict non reçu) — branches poussées pour sauvegarde, NON validées :
  - coord/refonte-fix-a @ 406b96a19 (dispo.js, kopf.js, basis.js) ;
  - coord/refonte-fix-b @ 7fba0fd3e (szene.js, side.js) ;
  - coord/refonte-fix-c @ f7ef06f3f (assistenz, material, kommunikation, logistik, fuhrpark, qm, verwaltung).
  - Le tour 1 avait été refusé : nouveaux hex (b, c), le fil à 3 niveaux recouvrait l'en-tête collant du Wochenplan (a), opacité 0.6 à 2.53:1 (a).
  - **Attention : f8de52306 de K3 corrige déjà les 3 majeurs** (fil collant, ⧉⟳×, datum-feld.leer), et ils recoupent refonte-fix-a. Avant toute fusion, compare les deux et garde une seule version de chaque correctif.
- **Verdicts du tour 2 (wglymzkzg, reçus à 05:45 UTC) :**
  - **c f7ef06f3f : ACCEPTÉ.** Il peut aller dans B, après comparaison avec f8de52306.
    - Limite hors du groupe c : le survol de la règle maison hautDeGamme.js:123 reste pâle, 1.73:1.
    - Rouges déjà présents à la base : p0.design-premium et v10.ein-wort-bricht.
  - **a 406b96a19 : REFUSÉ.** Le Wochenplan et le contraste sont réglés, mais l'écran LN régresse : la file .lnd-file (styles.js:13418, top 56px) passe sous la mainbar (36..93 px) avec un fil à 3 niveaux, à 1300 px et plus.
    - Correctif proposé, dans le bloc 3 niveaux de kopf.js : `.lnd-file{top:calc(var(--tap) + var(--sp-3) + 36px)}`, et max-height réduit de 36 px.
    - Rappel : f8de52306 de K3 a déjà corrigé ces majeurs. Compare d'abord.
  - **b 7fba0fd3e : REFUSÉ.** szene.js, bloc téléphone : `overflow-wrap:anywhere` sur .mod-bereich .ln-card-t viole la règle maison de v10.ein-wort-bricht-nicht-in-der-mitte. Mets `overflow-wrap:break-word` ou retire la règle.
  - Le détail complet n'est disponible que dans le journal de l'ancienne session : quand le conteneur est réclamé, il est perdu.
  - Si ces branches sont perdues : base-toi sur f8de52306 et refais seulement les défauts que K3 n'a pas couverts (liste des 10 défauts : SYNC/GO.md, entrée 03:45 et 04:33).
- **Autres branches :** juge coord/juge-harmonie e7cd1af39 ; r355 coord/r355 a9320827b (CSS comments 230 → 0).
- **SYNC** : branche coord/sync-fenetres. Fichiers : SYNC/GO.md (le dernier en haut), SYNC/ETAT-*.md, SYNC/AUDIT-PROD-ca85b48a4.md, ce fichier SYNC/REPRISE-COORDINATEUR.md.
- Chaîne du train (lauf4-train §4) : kontrollen jusqu'au point fixe, liens (plain, --plan, --tabellen, --ancres), profil-tage, joubar, ecran/leseplan, leser-anker (--tabelle ; --lots v3 ; --lots kontrolle), leser-anker-poser, `ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js`, rondes globales. Portes : `node scripts/v10/lauf4/liens.mjs --plan --controle` et `node scripts/v10/lauf4/refus-motif-leer.mjs`. Banc : `npx vitest run --maxWorkers=2 <liste>`. **Le banc ciblé ne suffit pas : lance toujours gate-sweep en mode ERZEUGEN avant de pousser** (c'est l'erreur que j'ai faite sur A).
- Deploy : `TZ=Europe/Berlin npm run deploy:staging` (le témoin vaut 30 min). `npm run deploy:beide` fait staging puis prod, et seulement sur le go de Wilfrid.

## 4. Les 3 autres fenêtres
On les joint par send_message (MCP claude-code-remote), avec leur session_id. K3 se joint seulement par SYNC/GO.md, et répond dans ETAT-refonte.md.

### serene-cray (K2) — session_01CJuqpkV89sd4AC71H9msmg — ÉTAT : SYNC/ETAT-serene-cray.md
- Contexte à 476 k tokens : elle doit RECYCLER après ses livraisons (accord du 05:35 Berlin), avec une note de reprise dans son ÉTAT.
- **Hotfix cascade (P1)** : agent de fin hotfix:ca85-fin en Opus 5 (tâche wk2hjl5xz, workflow wf_12c60431-544).
  - Le correctif est prouvé : banc neuf de 60 tests (52 rouges sur ca85, 60 verts avec le correctif), 40/40 mutants rouges, chaîne au point fixe, portes 0/0.
  - Un seul commit, avec la ref refs/serene/hotfix-kaskade-ca85, plus le patch.
  - Le commit contient les sources et les bancs, plus la retouche de l'ancre KASKADE-NICHT-HALB d'INVARIANTEN-LAUF-4.json. Il ne contient PAS les tables LAUF-4 réécrites par la chaîne, ni le drehbuch.
  - Ensuite : relecteur 1, relecteur 2 indépendant, portages sur a1af85c58 et ed9777fb2, patch pour B.
  - **À la pose, dis à gate-sweep : le drehbuch 27.11 cite baustelleCascade.js:2484, qui devient :2827.**
  - Comme f8de52306 est maintenant la prod, le hotfix doit aussi se poser proprement sur f8de52306. Demande-lui de le vérifier.
- **e09** livré : 49cd96fea, branche claude/serene-cray-0ys45e. Il est déjà dans B (local). Le patch du banc projektion-lecteurs pour B vient après le hotfix.
- **d5** : garde:d5#2 en Opus 5 (tâche w0zwfjt1s). Le tour 1 a été rejeté pour 3 bloquants : ③ « rendu » non prouvé, ⑤ branches mortes, faux rouges. Commits du tour 1 : 6395daadb (a1af) et cb0c9283e (ed97). Ils ne servent plus.
- En pause : générateur du tutoriel (train 22), s53.

### gate-sweep — session_01CJuqpp7RJVYKuXR4UygvFn — ÉTAT : SYNC/ETAT-gate-sweep.md
- **RECYCLÉE (quota) à 05:40 UTC.** Son prompt de reprise : SYNC/REPRISE-gate-sweep/PROMPT-DE-REPRISE.md (coord/sync-fenetres 4c80bbc94).
  - H2 h2-ca85 @ 184beff2d est sauvé en patches, mais **ni la suite complète ni les relectures ne sont faites : ne le prends pas encore**.
  - E3 (a)…(e) sont sauvés en patches. Ils ne sont pas dans 3c3577d6a, et (d)(e) ne sont pas relus.
  - Les 98 ancres sont sauvées en bundle.
- **H2 assemblé** : h2-ca85 @ 184beff2d (worktree /root/h2), 22 commits sur ca85b48a4, sans fusion. La suite complète et les relectures par grappe tournent.
- À la remise : elle fusionne dans claude/epic-hamilton-bfiuy1, pousse, et t'envoie la liste exacte des commits.
  - Toi : B par fusion ; A par cherry-pick -x des seuls commits de correctif.
  - Vérifie aussi que H2 se pose sur f8de52306 (la nouvelle prod).
- Elle a intégré : claude/epic-hamilton-bfiuy1 @ 3c3577d6a (ca85, anc-train21, gs, E3 ; 98 ancres ; sim5 2422).
- En pause : les 98 ancres (ag-A64) et la garde d'écran (ag-E3). Disque 9,8 Go : pas de worktree complet de plus chez elle.

### K3 refonte — session_01UVC4SuM3L5N4KTrE9mbG9z — ÉTAT : SYNC/ETAT-refonte.md (joignable seulement par GO.md)
- Elle a déployé f8de52306 en prod et au staging (deploy:beide, version prod 03c7c6b1, staging f49b3dac). Elle n'a pas ouvert l'app après le deploy. Écrans vérifiés seulement sur la démo locale.
- Elle n'a ouvert aucune app branchée sur une base entre 00:50 et 01:05 UTC : elle n'est pas la cause de l'incident.
- Elle prépare 4 variantes non commitées pour les choix de Wilfrid. Elle ne refait pas les fichiers de refonte-fix-a/b/c.
- Mot de Wilfrid rapporté par K3 : « Staging puis prod », puis à 06:40 CET « ok va alors directement à la prod ».

## 5. Prochaines étapes, dans l'ordre
1. ReadNotifications. Puis `git pull` de coord/sync-fenetres, et lecture des têtes des 3 ÉTATs et de GO.md.
2. Écris une entrée GO : la reprise du coordinateur, et PROD = STAGING = f8de52306. Rappelle à tous qu'on n'ouvre aucune app tant que le hotfix n'est pas en prod.
3. Pose les questions de Wilfrid du §2 si elles sont encore ouvertes : la lecture prod (son oui), les 40 chats, le gel.
4. B = audit/train21 :
   - repars de origin/audit/train21 si t19 n'existe plus ;
   - fusionne refonte/k3-coque f8de52306 et les lots du §3 ;
   - applique les correctifs du gate H3, le patch e09 de serene et le hotfix (dès qu'il est accepté par 2 relecteurs) ;
   - puis la chaîne, gate-sweep ERZEUGEN, le banc, un push sans force, et l'entrée GO.
5. Hotfix cascade vers le staging, puis vers la prod : c'est la priorité n°1, puisque la prod tourne avec le défaut. Staging d'abord, sans ouvrir l'app. Prod seulement sur le go de Wilfrid.
6. H2 (gate-sweep), puis d5, puis le train 22 (tuto, CLAUSE 541, s53).
7. Synchronise toutes les 5 min avec send_later et dis à chaque fenêtre ce qu'elle doit faire ensuite. Relance les agents interrompus. But de Wilfrid : « que tout soit corrigé ».

Attribution des commits : termine par « Co-Authored-By: <le modèle qui a vraiment tourné> <noreply@anthropic.com> », puis la ligne Claude-Session de TA session. Aucun autre identifiant de modèle dans un commit.
