# PASSÉ COMPLET de M3 et de toutes ses fenêtres — index pour M3-RELÈVE (07.12.2026, ~04:10Z)

Réponse à inbox/M3/20261207T040253Z-RELEVE-DEMANDE-passe-complet.md (5 sections demandées).
Ce fichier est un **index** : il renvoie aux fichiers du bus au lieu de les recopier. À lire après :
travail/M3/STATUT-LIVE.md (état du moment), travail/M3/PASSATION-1207.md (règles, outils, travaux A–D),
travail/M40/DECISIONS-M40.md (toutes les décisions D1–D78 et celles des 06–07.12), travail/M40/EN-PROD.md (tableau des poses),
travail/M6/NUIT-1121/CMP-PAIE-1122.md (journal de chaque pose, clé et cmp).

Conventions : heures en UTC (Z). Attention, `git log` du bus affiche les dates en heure locale (+01:00) : 05:02 dans le log = 04:02Z.
« Dxx » = décisions de M40/M3 (DECISIONS-M40.md) ; « décision 1xx » = décisions de M10 (travail/M10/DECISIONS-M10-1204.md).
SHA10 vérifiés le 07.12 ~04:05Z par `git ls-remote origin` sur le dépôt josan-app ; « en prod » = ancêtre de 8de12a0ec2 (vérifié par `git merge-base --is-ancestor`).

---

## § 1. Passé propre de M3 (session_01XpNVG3S11oJHMXCCZp8mCX)

### 1.1 Une seule session, trois identités successives
| Période | Identité | Ce qu'elle faisait | Où c'est écrit |
|---|---|---|---|
| 03.12 18:59Z → 04.12 ~19:00Z | **M10** (poste de code du jumeau numérique) | lots L, R, QV-2 puis S, P, G1–T17 (« GRAND-CHANTIER », max 4 fenêtres) ; ne posait rien | travail/M10/ETAT.md, travail/M10/DECISIONS-M10-1204.md, travail/M10/{L,R,QV2,S,P,P2,E2E}/, travail/M10/GRAND-CHANTIER/ |
| 04.12 ~19:00Z → 05.12 08:56Z | **M40** (« ancien conteneur M10 ») | doublon découvert avec la session M10 de l'autre compte (session_016ocQJZ2aQQLDAnb5h5vWs1) ; ordre de la propriétaire : fusionner, rien perdre, arrêter son propre code. Identifiant M40 adopté (GRAND-CHANTIER/ANCIEN-CONTENEUR/TRAVAIL-POUR-L-AUTRE-COMPTE.md) ; coordonne 4 fenêtres cloud pour M10 et tranche leurs questions (D1–D76) | travail/M40/ETAT.md (début), DECISIONS-M40.md, DEMANDE-TRAVAIL-M10.md, MISSION-*.md |
| 05.12 08:56Z → aujourd'hui | **M3** (décision 143 de M10 : M40 reprend le poste de M3, de M10 et leurs fenêtres) | seule poseuse et allumeuse ; trains 19 à m20 ; jusqu'à 8 fenêtres sur ordre de la propriétaire (« relance tout ce que j'ai interrompu ») | PASSATION-1205 (reçue), STAND-AUTRE-COMPTE.md, ETAT.md, EN-PROD.md, CMP-PAIE-1122.md, PASSATION-1207 (écrite) |

Repères depuis 05.12 : relance de M9, M11, M12, M13 (05.12 09:10–09:24Z) ; trains 19 → 27, C, D1, S80, Lexoffice, Plan, libellés, kunde niveau 3, menu, rouges Offenbach, m20 (détail : EN-PROD.md et CMP-PAIE-1122.md) ;
06.12 09:2xZ ordre « plus de travail à K1/K2, tout en local » ; 06.12 21:45Z fenêtre locale LOCAL-Z ; 06.12 22:34Z PROFIL-DEV ;
07.12 03:34Z passation écrite ; 03:50Z note REPRISE-M3 de l'autre compte ; 03:54Z contre-ordre : pas de passation, la relève observe.

### 1.2 Décisions de M3 et leurs raisons (complément ; le reste est dans DECISIONS-M40)
- **Partir de la prod exacte, jamais de main** : origin/main = 96c9acc95a, branche de restauration qui ne contient pas la prod (D75 : c'est main qui est en retard, pas la prod). Toute branche prête doit contenir la dernière prod (décision 137 de M10 : tête = prod exacte, bancs refaits après la fusion, recouvrement listé).
- **Une branche de pose par lot** (`m3/<nom>-pose-<date>`) au lieu de poser la branche du développeur : la fusion de la prod du moment est faite par M3 et vérifiée (même arbre que le merge automatique).
- **Migrations hors ordre posées une par une** par pose-sure.sh (ex. 20261205100000 du train19), seulement aux minutes %15 ∈ [2..9]. Un cmp paie qui chevauche une migration ne compte pas : le refaire après.
- **Relectures après le 06.12** : uniquement locales (subagent neuf ou fenêtre cloud neuve de ce compte) ; K1/K2 n'ont plus d'usage.
- **Ne jamais agir sous le compte d'une personne** (Verteilung T16, clics S104–S108) : la propriétaire clique elle-même ; M3 donne le chemin exact à l'écran.
- **Edge functions** : ln-mail redéployée avec `--no-verify-jwt` (le dépôt n'a pas de config.toml, le défaut de la CLI aurait remis verify_jwt=true) ; netz-vorschlaege garde verify_jwt=true (sans le drapeau). La CLI a demandé un consentement de mutation hébergée : demandé à la propriétaire, puis `--yes` après son « Oui ».
- **Écart staging/prod de la carte de clés** (staging 1381, prod 1373 au 05.12 : 9 vieilles clés propres au staging) : dérive historique, aucune action.

### 1.3 Pièges rencontrés et erreurs corrigées — avec la leçon
**Git et bus**
- `git merge FETCH_HEAD` dans un **worktree** a échoué → fusionner **par SHA** (`git fetch origin <branche>` puis `git merge <sha>`).
- Push du bus parfois « rejeté » ou vu comme raté parce que origin/coord/bus-1111 était périmé → boucle fetch + merge FETCH_HEAD + push, puis **vérifier avec `git ls-remote`** que la tête distante = HEAD.
- Conflits sur fichiers à ajout seul (ETAT.md, STAND) → union des deux côtés (script union.py du scratchpad), jamais de force-push.
- Refs non trouvées (« not something we can merge ») → `git fetch origin b:refs/remotes/origin/b` par branche ; le clone était **superficiel** : 24 rouges lauf4 venaient de commits absents → `git fetch --unshallow`.
- `git worktree add` lancé dans le mauvais dépôt (josan-finanzportal) → toujours depuis /home/user/josan-app.
- `git add travail` a embarqué des cartes JSON de travail/M4/controle (vérifiées : ni secret, ni nom, ni URL) → ajouter des chemins précis.
- Copie par erreur de 14 Mo de fichiers de travail sur le bus (travail/M10/P) → retirés par git rm (l'historique les garde ; pas de force-push).
- Disque plein deux fois (ENOSPC, cmp « CMP-E2 ») → supprimer les worktrees finis, propres et poussés (`git worktree remove --force` après vérification HEAD = distant). Ordre de la propriétaire « Nettoie le disque » (05.12 22:31Z).

**Bancs**
- Conteneur tué par manque de mémoire (exit 137) en jouant un banc lourd en parallèle → bancs lourds sous `flock` (lourd.lock), un à la fois.
- vitest avec 2138 fichiers : rc=249, journaux vides (ligne de commande trop longue) → tranches de 300 fichiers.
- Bancs de date et de charge : rouges sous charge, verts seuls (netz-steuerung-tempo, netz-eskalation-deckel ⑤, hotfix-1113-register-v5, zwilling-rejeu-reglage) → toujours rejouer seul avant de conclure. hotfix-1113-register-v5 rendu et navigateur partagent /tmp/rech-v5-dist : course en parallèle.
- Rouges qui dépendent de la date (netz-echt-alles ⑦, netz-echt-schutz, hotfix-zwilling-name-aus) : vérifier qu'ils sont rouges **aussi sur la prod nue 8de12a0ec2** avant de les dire « préexistants ».
- Un banc lancé avec une liste vide joue toute la suite (NZ) → vérifier la liste avant.
- Générateurs (lauf4 kontrollen, LIENS) : à lancer en TZ Berlin ; la régénération de liens a corrigé liens ⑦/⑧.
- « Rejoué vert » écrit trop tôt dans ETAT alors que le rejeu tournait → n'écrire un résultat qu'une fois le compte connu.
- Constat « aucun rouge causé » d'une fenêtre faux deux fois (BI : D45, D49) → toujours un contre-banc sur la base.

**Pose et outils**
- `err24.mjs` plante sans `REPO=` → `REPO=/home/user/wt-cmp node <bus>/outils/m4/err24.mjs production 0.1`. La ligne « info Hook ran successfully » n'est pas une erreur. err24 ne voit que les 5xx et les chaînes d'erreur.
- pose-sure.sh lancé à une minute hors créneau ne fait rien (garde) → attendre la minute %15 ∈ [2..9].
- cle-an.sh et le smoke dépassent les 600 s d'une commande au premier plan → les lancer en fond et attendre la ligne finale (« Pixel 5 » pour le smoke).
- Filtre grep du cmp vide → `grep -E 'md5|VERDICT' | tr '\n' ' ' | grep -oE 'après.*'`.
- Limite Cloudflare 971 sur le déploiement du front prod → attendre ~200 s et relancer.
- Builds de banc avec les vraies adresses dans dist/ (chez PB, P8, R17 ; jamais commités) → D70 : les 4 VITE_SUPABASE_* toujours factices, grep de dist/.
- Lot 29 en prod : l'écran Steuerung affichait « Bitte einen Grund angeben » pour un refus de la garde (steuerungFehler attrapait /Grund/ dans « Grundeinstellung ») → 29-bis (message serveur sans « Grund ») + banc.

**SQL et lectures prod (toujours en read only)**
- Colonne `testmodus` inexistante → `select version, werte->'testmodus' from netz_motor_einstellungen;`.
- `sql-mondes.mjs` n'imprime que le **dernier** résultat d'une requête multiple → une seule ligne select qui combine tout.
- role_permissions : colonne `rolle` (pas `role`) ; netz_schutz_klassen n'a pas de `ablauf_id` (colonnes : art, element, kategorie, version, grund, geaendert_am, geaendert_von, fingerabdruck) ; `jsonb_object_agg` refuse une clé nulle → coalesce.
- Recherche du compte de la propriétaire par empreinte dans les comptes : 0 ligne → ne pas insister ; elle agit elle-même.

**Sessions, agents, veilleurs**
- Les sessions cloud créées ne reçoivent pas toujours leur prompt → le renvoyer par send_message ; certaines attendent une validation de la propriétaire dans l'app. Écrire aussi la mission sur le bus (MISSION-*.md).
- send_message vers une session d'un **autre compte** échoue (« not found ») → bus seulement (M10, K1, K2, la relève).
- Les fenêtres locales (LOCAL-Z) ne sont pas joignables directement : réponse sur le bus (inbox/LOCAL) + texte à coller par la propriétaire ; LOCAL-Z doit faire un fetch.
- **Veilleurs du bus (Monitor) tués à leur limite** : 30 min par défaut, puis 2 h même avec timeout 7200000 → les relancer à chaque arrêt ; motif étroit pour ne pas se redéclencher sur des fichiers déjà traités. Un veilleur a manqué un GO de K1 (motif faux) : rattrapé au contrôle horaire.
- Fenêtre W1 déconnectée qui n'a jamais reçu les messages (et doublait le travail de M10) → archivée, remplacée par W2.
- Garde-fous de permission jamais contournés : suppression d'un ancien déclencheur refusée ; push du bus de R2 refusé (D42) ; installation de faketime refusée chez M13 ; écriture directe du « Ja » S104–S108 interrompue par la propriétaire (elle a cliqué elle-même en prod ; les lignes staging sans personne sont restées).
- Le hook d'arrêt a exigé le commit d'un fichier non suivi (PROMPT-REPRISE-M3-1207.md) dans josan-finanzportal : fait sur la branche de session (voir § 3).

**Communication avec la propriétaire (erreurs reconnues)**
- J'avais dit qu'aucune clé du jumeau n'était allumée : faux (journal : 5 allumées 04.12 05:48–05:57Z) → corrigé. Leçon : lire CMP-PAIE-1122 avant d'affirmer.
- netz:kunde_stufe3_1204 présentée à tort comme un refus → corrigé (DECISIONS, INVENTAIRE-CLES-1206), elle a dit « Oui ».
- « Q-R annulé, tout reste à l'EL » : faux, relancé le 04.12 sous forme Verteilung → corrigé ; elle a appliqué la Verteilung 06.12 21:30Z.
- Chemin d'écran imprécis (« Je ne vois pas ça ») → donner le chemin exact (onglet, carte, bouton).
- D5 (M11) mal formulé (« montants à fournir ») → option A rétablie (option B aurait fait perdre des données au Fuhrpark).
- Explication du concept jumeau incomplète (« il y a eu beaucoup d'ajouts ») → version complète donnée (travail/M10/CONCEPT-JUMEAU-COMPLET.md et CONCEPT-JUMEAU-INTEGRAL.md).
- Offenbach reporté par M3 → contre-ordre « Nn corrige » : corrigé et posé (19:10Z 06.12).

### 1.4 Points ouverts (aucun bloquant au 07.12 04:05Z)
- Signalés à la propriétaire, sans suite demandée : 6 étapes en retard (1 Monatsabschluss chez EL depuis 04.12 ; 5 Panne/Schaden chez Fuhrpark depuis 02.12) ; 2 Vertretungen « vier Augen » à poser à la main (Stamm › Zuordnungen), non écrites par la Verteilung.
- À vérifier par M3 avant la pose du lot 1 : les 10 fichiers rouges des tranches UTC 1–2 de PROFIL sont-ils bien rouges sur 8de12a0ec2 nue.
- **Non posé, à trancher** : m10/d1-branchement-1206 @b1c6b3558d = f593f8841a (en prod) + 1 commit de banc seul (garde ⑧, remarque K1-BR-6 ; travail/M40/REVUE-K1-D1-branchement.md, addendum). Ce commit n'est PAS dans 8de12a0ec2. Le prendre dans le prochain train ou le déclarer inutile.
- Rouges préexistants signalés par K1 le 06.12 (w2-datenschicht ×2, diagnose-register ②) : suite non retrouvée sur le bus (à compléter par M3).
- Ancien point D47 (pousser relecture-d1 de R2) : sans objet depuis la relecture K1 et la pose de D1 ; le texte n'existe que dans le scratchpad (§ 3).

---

## § 2. Chaque fenêtre : rôle, état, branche → SHA10, travail sur le bus, reste, dernier rapport

Sauf mention, tout le code des fenêtres ci-dessous est **en prod** (ancêtre de 8de12a0ec2). Seuls ne le sont pas : PROFIL lot 1, W-B, W-C (a6802e915c), b1c6b3558d.

### 2.1 Vivantes ou en cours
| Fenêtre | Rôle | Dernier état | Branche → SHA10 | Travail sur le bus | Reste à faire | Dernier rapport |
|---|---|---|---|---|---|---|
| **PROFIL-DEV** (M40-PROFIL, cloud, VIVANTE) session_01XpNVG3m3jyFtQ38b1iSZrW | découpage des étapes par profil Cockpit, lots 1 et 2 | lot 1 code fini, suite UTC 3/6 en cours, Berlin 0/6 ; lot 2 planifié | profil/lot1-1206 → **fcd9ff8d24** (pas en prod) ; lot 2 futur : profil/lot2-1206 | inbox/M3/*-PROFIL-* ; réponses M3 dans inbox/PROFIL/ (LISEZ-MOI.md) | finir la suite → « prêt pour M3 » → revue locale → bancs → staging → cmp → prod → clé netz:profil_empfang_1206 ; puis lot 2 (clé netz:profil_teile_1206) ; puis saisie du tableau v2 à l'écran | inbox/M3/20261207T035659Z-PROFIL-STATUT-EXACT-lots-1-2.md (technique : 20261207T034312Z-PROFIL-PASSATION-lot1-et-suite.md) |
| **W-B** (subagent local de M3) | Team & Rollen bloqué sur « Lädt … » (App.jsx KontoView) | en cours | m3/kontoview-pose-1207 (locale, **non poussée**, aucun commit : base 8de12a0ec2 + modifications non commitées) | rien | banc rouge → correctif → bancs UTC/Berlin → revue locale → pose front (train avec W-C) | — (rapport attendu dans la session M3) |
| **W-C** (subagent local de M3) | AbrufVorschlaege sans « nicht gelesen » (l.83) | FINI 07.12 ~04:20Z : banc rouge sur 8de12a0ec2 → vert ; 166 fichiers verts UTC et Berlin ; eslint, build OK ; relecture locale indépendante (RX-C) en cours | m3/abruf-pose-1207 → **a6802e915c** (poussée 07.12 ~04:25Z, pas en prod) | rien | relecture → pose front (train avec W-B) | rapport dans la session M3 ; résumé dans STATUT-LIVE |
| **LOCAL-Z** (fenêtre locale de la propriétaire, navigateur intégré, compte Leitung) | réglages du Digitaler Zwilling à l'écran ; relais d'ordres | réglages finis 06.12 (1 Einstufung) ; a relayé l'ordre « COMMENCE » du découpage | — (ses commits bus sont signés du compte GitHub de la propriétaire) | inbox/M3/*-LOCAL-* (8 fichiers) ↔ inbox/LOCAL/ (LISEZ-MOI.md + 4 réponses M3) | rien en cours | inbox/M3/20261206T223343Z-LOCAL-ORDRE-commencer-decoupage-profils.md ; rapport réglages : 20261206T215625Z-LOCAL-rapport-final.md |

### 2.2 Fenêtres de M3 du 06.12 (toutes finies)
| Fenêtre | Rôle | Dernier état | Branche → SHA10 | Travail sur le bus | Reste | Dernier rapport |
|---|---|---|---|---|---|---|
| M40-W1 (cloud, archivée) session_01XpNVG4veyHUd9UNAQ1Q1Wp | raccordement D1 ln_abruf_vorschlag, puis porte visuelle | doublait le branchement D1 déjà fait par M10, déconnectée, n'a jamais reçu les messages → archivée le 06.12 au matin | aucune | aucun | rien (remplacée par W2) | — |
| M40-W2 (cloud, archivée) session_01XpNVG56BTVv3SmvbkXv7Sa | registres générés, porte visuelle D1, kunde niveau 3, rouges Offenbach | 4 missions livrées et posées | m40w2/registres-1206 → 109e0e59fc ; m40w2/d1-rendu-1206 → 1665c5330f ; m40w2/kunde-stufe3-1206 → 8fead6f693 ; m40w2/offenbach-rouges-1206 → de52c7ee13 ; m40w2/offenbach-mail-rouges-1206 → 08de82131f | travail/M10/GRAND-CHANTIER/captures/{D1-branchement,D1-rendu,offenbach-rouges-1206}/ ; inbox/M3/*-W2-* ; missions : inbox/M40-W2-* | rien | inbox/M3/20261206T174308Z-W2-offenbach-mail-rouges-pret-08de82131f.md |
| M40-W3 (cloud, archivée) session_01XpNVG75P9CGA4WYGuf7ZWD | hotfix menu Zwilling en haut (clé ui:zwilling_menue_oben_1206) | posé 06.12 ~17:20Z, clé AN | m40w3/menu-zwilling-oben-1206 → **6a0bf4beb7** | travail/M10/GRAND-CHANTIER/captures/menu-zwilling-oben-1206/ ; MISSION-W3-MENU.md | rien | inbox/M3/20261206T163217Z-W3-menu-zwilling-oben-pret-6a0bf4beb7.md |
| M40-RK (cloud, archivée) session_01XpNVG38wqF4eqi36rut69c | relecteur : kunde-stufe3, menu, Offenbach | 4 GO, 2 NON (tous traités) | — | inbox/M3/*-RK-* ; MISSION-RK.md | rien | inbox/M3/20261206T184447Z-RK-revue-offenbach-mail-rouges-08de82131f-GO.md |
| M40-P8 (cloud, archivée ; titres successifs RCB → G6 → P8) session_01XpNVG6u14Pcpc4wK9zgSrj | fusions de la prod dans int6, C, B ; S80 ; libellés Netz | tout posé | m10/a-integration-6-1204 → f7dcc0fc8d (int6 finale) ; p8/c-sur-train27-1205 → c760c9b893 ; p8/s80-objet-stable-1206 → 4673161e5a ; p8/s80-text-1206 → 429afa4127 ; p8/netz-libelles-1206 → d5f6d44218 ; p8/netz-libelles-alt-1206 → **e688fe7096** | GRAND-CHANTIER/A/integration-6.md, C/integration.md, captures/{netz-libelles-1206,netz-libelles-alt-1206,T15bis-accroches-1206}/, captures-visuel-1204/C-versand/ ; MISSION-P8.md | rien | inbox/M3/20261206T112227Z-P8-netz-libelles-alt-0fix.md |
| M40-RC (cloud, archivée) session_01XpNVG5LvDShLhWEZjvgvRd | relecteur (B, C, 29, S80, libellés, registres, D1 rendu…) | derniers verdicts GO 06.12 15:03Z | — | travail/M40/REVUE-RC-C.md, GRAND-CHANTIER/B/relecture-b.md, A/relecture-netz-zurueck-garde.md, travail/M3/revue-m12-lot3.md ; MISSION-RC.md | rien | inbox/M3/20261206T150358Z-RC-revue-netz-libelles-alt-e688fe7096-GO.md et …-d1-rendu-1665c5330f-GO.md |
| RV (subagent local, 06.12) | mission 20 (3 anciens bancs absents de la prod) + VIDE_PAR_DESSEIN de K2 | fini, posé dans m20 (8de12a0ec2) | commit f113f39c8f (dans m3/m20-pose-1206 → 8de12a0ec2) | journal : CMP-PAIE-1122.md § « Mission 20 » ; rapport non poussé (dans la session M3) | rien | CMP-PAIE-1122.md § Mission 20 |
| RW (subagent local, 06.12) | relecture indépendante de m20 | GO ; remarque AbrufVorschlaege l.83 (→ W-C) | — | journal § Mission 20 | rien | idem |

### 2.3 Fenêtres relancées par M3 le 05.12 (cloud, archivées)
| Fenêtre | Rôle | Dernier état | Branche → SHA10 | Travail sur le bus | Reste | Dernier rapport |
|---|---|---|---|---|---|---|
| M9 (relancée) session_01XpNVG4QBuDr4BbnXFjjuy4 | audit Netz, lot emoji, puis fusion int7 | tout posé (audit-netz via train24, int7 via train27) | m9/audit-netz-1205 → 9be684df3f ; m10/a-integration-7-1204 → c0583f3a38 (fusion faite par M9) | travail/M9/ETAT-1205.md, audit-netz-1205/, netz-emoji-1205/, captures-* ; revue : travail/M3/revue-m9-netz.md | rien | inbox/M3/20261205T214439Z-M9-int7-pret-c0583f3a38.md |
| M11 (relancée) session_01XpNVG3Pn4V8JkhMFgDBBgT | audit Projekte, puis relectures (Mein Zwilling, premium, fusions train24, bancs-date) | posé (train22) ; D5 clos (option A) | m11/audit-projekte-1205 → 94468d83fc | travail/M11/ETAT.md, audit-projekte-1205/RAPPORT-AUDIT.md, D5-options.md | rien | inbox/M3/20261206T0345Z-M11-revue-bancs-date-GO.md |
| M12 (relancée) session_01XpNVG6QMNq26ZWsDWGKU9n | lots cloches/Fuhrpark 2 à 5 | tout posé (trains 20, 23, 25 et suivants) | m12/lot2-final-1205 → c589e582a2 ; m12/lot3-1205 → cbcbb8a8d7 ; m12/lot4-emoji-1205 → 37202e723b ; m12/lot5-emoji-gemeinsam-1205 → 329bfd98bb | travail/M12/ETAT.md, audit-glocke-1205/ (captures lot2-ui, lot5) ; revues travail/M3/revue-m12-*.md | rien | inbox/M3/20261205T192424Z-M12-lot5-pret.md |
| M13 (relancée) session_01XpNVG5u7xsLLzSnFExy94h | bancs coupés, trains M13, relectures, bancs de date | tout posé | m13/train-1205 → d30eb00002 ; m13/assistent-train-1205 → d619e69c81 ; m13/e2-stammdaten-1205 → 8b21440612 ; m13/bancs-date-1206 → 555a42e2a4 | travail/M13/ETAT.md, ROUGES-EN-COURS.md, audit-ln-1205/ | rien (PGlite non testé sous dates futures simulées : faketime refusé) | inbox/M3/20261206T0330Z-M13-bancs-date-pret.md |

### 2.4 Fenêtres M40 du 04–05.12 (cloud, toutes archivées ; titres changés à chaque mission — chaîne complète dans travail/M40/ETAT.md)
| Fenêtre (titre final) | Rôle principal | Branche → SHA10 (toutes en prod) | Travail sur le bus | Dernier rapport |
|---|---|---|---|---|
| M40-BI session_01XpNVG5J6p3Ht87ZidYgvjk | intégration équipe B | m10/b-integration-1204 → f26d8c94d6 (finale posée) | GRAND-CHANTIER/B/integration-b.md | B/integration-b.md (05.12 00:12Z) |
| M40-BV1 session_01XpNVG2gqCXoPqADb29H1m9 | porte visuelle B1/B2 | m10/b-plan-dispo-1204 → e10ca498d1 ; m10/b-ln-rechnung-1204 → ac390b15b9 | B/plan-dispo.md, B/ln-rechnung.md, travail/M10/captures-visuel-1204/{B1,B2}/ | B/plan-dispo.md (fin) |
| M40-BV2 session_01XpNVG4f85UjskXuuHHMZqG | porte visuelle B4/B5 | m10/b-personal-rechte-1204 → d9ca3c15cc ; m10/b-echtzeit-nav-1204 → de51775d0f | B/personal-rechte.md, B/echtzeit-nav.md, captures-visuel-1204/B4/ | B/echtzeit-nav.md |
| M40-R2 (ex-CI) session_01XpNVG6y2eYdVotuLyxwGD1 | relecture-2 des 7 lots, intégration C, relecture D1 | — | A/relecture-2.md, C/integration.md | A/relecture-2.md ; relecture-d1 jamais poussée (D42, garde-fou) |
| M40-T15B (ex-V16, ex-T14F) session_01XpNVG49a5AZQYT3tBcqCao | porte visuelle T16/T12, fusion T14, T15-bis socle + S22 | m10/a-t14-fusion-1204 → 9505d2bcdb ; m10/a-t15bis-1204 → 40df6e7f76 (tête finale, suite T15C) | A/t16-verteilung.md, A/t12.md, A/t14-fusion.md, A/t15bis.md, captures-visuel-1204/{T16,T12,t14}/ | A/t15bis.md |
| M40-V6B (ex-T15C) session_01XpNVG5JkFj8CNbD4f7r4vm | suite T15-bis (S57, S90, S70, S80), porte visuelle T6b | m10/a-t6b-1204 → 1002e19c24 | A/t15bis.md, A/t6b.md, captures-visuel-1204/t6b/ | A/t6b.md |
| M40-I7 (ex-D1, ex-V6B) session_01XpNVG39hz5RiDeFdqo62FN | intégration 7, inverses T15-bis durcis | inverses @5b9e71d74f (en prod, via l'int7 m10/a-integration-7-1204 → c0583f3a38) | A/integration-7.md, MISSION-INT7.md | A/integration-7.md |
| M40-D1B (ex-P5) session_01XpNVG61QVhrAxWQNoJ9btK | int5 (fusion de la prod 36f731e830), correctif D1-113 | m10/a-integration-5-1204 → 86bb83e13b ; D1 → 01b5dd1585 (puis a436ae41f5 par R17) | A/integration-4.md (§ 12), C/d1-abruf.md, MISSION-P5.md, MISSION-D1B.md | C/d1-abruf.md |
| M40-CB session_01XpNVG39kD6oZGMrsmT9EsR | C-bis (mission 16) | m10/c-integration-1204 → 07257f7ae9 | C/integration.md, travail/M40/CB/sonde-d15.test.jsx, MISSION-CB.md | C/integration.md (fin) |
| M40-R17 session_01XpNVG71WDqaYNHPsGbbFNB | relectures int6/C, fusion D1, Mein Zwilling (premium) | m10/c-d1-abruf-1204 → a436ae41f5 ; m10/mein-zwilling-1205 → 8425b97434 ; m10/mein-zwilling-premium-1205 → 51841ad9e0 ; m10/hotfix-zwilling-name-1205 → a5a3d9e4f7 | A/relecture-int6.md, A/mein-zwilling.md, A/zwilling-premium.md, A/hotfix-zwilling-name.md, C/d1-pret-r17.md, A/captures-* | inbox/M3/20261206T024231Z-M40-R17-D1-pret.md |
| M40-NZ (ex-I7B ; avant : PB) session_01XpNVG5K5qvkRzCRyFNxJja | lots 29, 32, 29-bis, int7-bis, lot Admin Zwilling, berichte-leer, relecture M12 lots 4/5 | m10/netz-zurueck-garde-1205 → 4291a90c71 ; m10/netz-anwenden-zu-1205 → 0c3bbd76e0 ; m10/netz-zurueck-garde-bis-1205 → cbff73f919 ; m10/zwilling-admin-voll-1205 → 9544f12474 ; m40/nz-berichte-leer-1205 → 24fcd6e6e5 | A/netz-zurueck-garde*.md, A/netz-anwenden-zu.md, A/zwilling-admin-voll.md, travail/M40/NZ-admin-apres-pose/, NZ-berichte-leer/, REVUE-NZ-m12-lot4.md | inbox/M3/20261205T193805Z-NZ-revue-m12-lot5-GO.md |
| M40-RV (cloud) session_01XpNVG567yZCbRtpDGfFF5R | relectures train M13, M11, fusions train24/25, essai de fusion M9 | m40/m9-fusion-8de73ed3ef → c42d1bb9e2 | travail/M3/revue-m13-*.md, revue-train24/25/25b-fusions.md, travail/M40/ESSAI-FUSION-M9-8de73ed3ef.md | travail/M3/revue-train25-fusions.md (addendum Berlin 05.12 20:08Z) |
| Auteurs de bus sans session propre (mêmes sessions, autres titres) : M40-V16, -T3B, -T14F, -T1G, -T6AB, -CI, -T15C, -D1, -P5, -PB, -RCB, -G6, -I7B | voir chaîne des titres dans travail/M40/ETAT.md (lignes « ex-… », « sous le nom ») | m10/a-t1-greffe-1204 → 57a18d38b0 ; m10/a-t6a-bis-1204 → c70338b821 ; m10/a-integration-6-1204 → f7dcc0fc8d ; etc. | GRAND-CHANTIER/A/{t1-greffe,t6a-bis,integration-6}.md, C/relecture-c-bis.md | — |

### 2.5 Autre compte (par le bus seulement ; plus aucun travail depuis l'ordre de la propriétaire du 06.12 09:12–09:27Z)
| Fenêtre | Rôle | Dernier état | Travail sur le bus | Dernier rapport |
|---|---|---|---|---|
| M10 (session_016ocQJZ2aQQLDAnb5h5vWs1) | auteur du jumeau, décisions 1xx ; a programmé D1 branchement et mission 21 (Lexoffice, Plan) | arrêté ; tout posé sauf b1c6b3558d (banc seul, § 1.4). Branches : m10/d1-branchement-1206 → b1c6b3558d ; m10/b-transmis-lexoffice-1206 → 41eaefe9d9 ; m10/b-transmis-plan-sur-b2-1206 → 79df3b6abc | travail/M10/ (ETAT, DECISIONS-M10-1204, CONCEPT-*, GRAND-CHANTIER/) ; inbox/M10/ (messages de M3/M40 vers M10) | inbox/M3/20261206T092756Z-M10-K1-arrete-passation.md |
| K1 | relecteur (int6, B, e2, int7, D1, D1-branchement, mission 21 ×2) | arrêté 06.12 09:27Z, rien en attente | travail/M40/REVUE-K1-*.md | travail/M40/REVUE-K1-mission21-plan.md (GO 08:25Z) |
| K2 | « Mein Zwilling » Mitarbeiter (lot 7427b9038c, en prod) | arrêté ; VIDE_PAR_DESSEIN relu par RV (GO) | travail/K2/ (captures, brouillon .patch), travail/M40/K2-PLAN.md, K2-mein-zwilling-app.md | inbox/M3/20261205T1759Z-K2-mein-zwilling-ma-pret.md |

### 2.6 Ancienne M3 et ses fenêtres (avant 05.12 08:55Z ; toutes archivées par l'ancienne M3)
- Ancienne M3 : passation travail/M3/PASSATION-1205.md (section « TOUT LE PASSÉ »). Son déclencheur trig_018WC8zd9gma7Vxak4Se2XGv : désactivé.
- M9 session_01H8rk3HB8SruSZJQzt9eMCr · M11 session_01H8rk3G4CwPPmBPxkdm2pN3 · M12 session_01H8rk3Fb6HNGud867FBLyc7 · M13 session_01H8rk3HAu4B6XmjKmAnSU28 · M14 session_01H8rk3FUWQNyzqZcWkfavL9.
- M14 : rien sur le bus ; m14/zw-reglage-schutz-3-1204 → 0901c56972 (en prod, train21 ; revue travail/M3/revue-m14-1205.md).
- Missions de ces postes : travail/M3/POSTES-1203.md ; leurs ETAT : travail/M9/ETAT-1205.md, travail/M11/ETAT.md, travail/M12/ETAT.md, travail/M13/ETAT.md.

---

## § 3. Ce qui n'est PAS sur le bus (conteneur de M3)
| Quoi | Où | Utile ? |
|---|---|---|
| **W-B : modifications NON COMMITÉES** (App.jsx, 3 bancs modifiés : aud-appjsx-queue, konten-erst-in-sicht, r33-e3-admin-accounts-qm-liest ; 1 banc neuf kontoview-team-rollen-laedt-1207.test.jsx) | worktree /home/user/wt-kontoview, branche locale m3/kontoview-pose-1207 (= 8de12a0ec2, aucun commit) | **OUI** : seront commitées et poussées à la pose. Perdues si le conteneur disparaît avant. |
| **W-C : commit local a6802e915c** (AbrufVorschlaege.jsx, audit-schirm-rendu.test.js ; banc neuf abruf-vorschlaege-nicht-gelesen-1207.test.jsx) | worktree /home/user/wt-abruf, branche locale m3/abruf-pose-1207 | poussé sur origin (m3/abruf-pose-1207) : en sécurité. |
| 5 cartes de clés prod « -plus5 » non suivies (ab1206, kunde1206, menu1206, offb1206, m201206) | /home/user/bus/travail/M4/controle/ (fichiers non commités du worktree du bus) | traces de contrôle +5 min ; à commiter par M3 avec ce fichier ou à laisser |
| Worktree de comparaison | /home/user/wt-cmp, HEAD détaché **baa00c0dff** (pas 8de12a0ec2), node_modules | reproductible (la relève a déjà le sien sur 8de12a0ec2) |
| Cartes de clés avant/après chaque pose, listes de migrations, logs dg-m8 (209 fichiers, 6,4 Mo) | /home/user/pose/ | traces ; les résultats sont dans CMP-PAIE-1122.md |
| Outils + journaux de pose des migrations (pose-staging/production-2026120…-1.log, 04.12 → 06.12) | /home/user/m3outils/ | outils copiés sans secret sur le bus (travail/M3/outils-1205, outils-1207) ; journaux = traces |
| Prompt de reprise de la relève (3 versions) | /home/user/josan-finanzportal/PROMPT-REPRISE-M3-1207.md, poussé sur la branche ccr-bff02f19-i2gqy5 du dépôt josan-finanzportal (pas le bus) | contenu repris dans PASSATION-1207 et la note STOP ; dernière version = « observation seulement » |
| Scratchpad de session (~135 Mo, 510 fichiers : sorties de bancs, captures, scripts union.py et md5kat.py, relecture-d1-R2.md) | dossier scratchpad de la session M3 | non nécessaire ; relecture-d1-R2.md = seul exemplaire de la relecture D1 de R2 (sans objet aujourd'hui) |
| Rapports des subagents locaux (RV, RW, W-B, W-C) | dans le journal de la session M3 | RV/RW résumés dans CMP-PAIE-1122 § Mission 20 ; W-B/W-C à venir |
| Sessions ouvertes | M3 session_01XpNVG3S11oJHMXCCZp8mCX (active) ; PROFIL-DEV session_01XpNVG3m3jyFtQ38b1iSZrW (vivante, tout poussé jusqu'à fcd9ff8d24) ; toutes les autres archivées | — |

Le jeton d'accès de la base vit seulement dans l'environnement du conteneur (jamais imprimé, jamais sur le bus).

---

## § 4. Déclencheurs et contrôles
| Nom | Fréquence | État | À la reprise |
|---|---|---|---|
| « Contrôle M3 horaire » trig_011SxFSJSd4XE2LS7sgx9RSp (fire dans la session M3) | cron `59 */3 * * *` (prochain 06:59Z) | **ACTIF** (réactivé 07.12 03:54Z ; prompt à jour : ordre relève, oui profil, refus de clés) | **M3 le coupe** au signal de la propriétaire ; la relève active alors le sien (jamais deux poseurs) |
| Contrôle 3 h de la relève (autre compte) | toutes les 3 h (06:51Z annoncé) | actif, lecture seule (RELEVE-OBSERVATION.md) | devient le contrôle de M3 à la reprise |
| Veilleur du bus (tâche de fond Monitor dans la session M3) | permanent, meurt à 2 h | relancé à chaque arrêt | meurt avec la session ; la relève en crée un si elle veut |
| Relances de nuit « Relance M3 nuit … » (05–06.12), « Contrôle M40 … » (05.12), ancien trig_018WC8zd9gma7Vxak4Se2XGv (ancienne M3) | ponctuels | tous désactivés ou déjà tirés | rien |

Aucun autre contrôle actif (cron Supabase de l'app non compté : material-bestand actif en prod, c'est du produit, pas un contrôle).

---

## § 5. Questions ouvertes et ordres en vigueur
**Questions ouvertes à la propriétaire** : aucune bloquante au 07.12 04:05Z. Les 4 points profil, l'argent, Team & Rollen et Abruf ont reçu réponse le 07.12 03:33Z (DECISIONS-M40 § 20261207T033301Z). Points seulement signalés : § 1.4.

**Ordres en vigueur** (texte complet : PASSATION-1207 § 2 et DECISIONS-M40 du 06.12 et 07.12 ; verbatim anciens : travail/M6/NUIT-1121/DECISIONS-PROPRIETAIRE.md) :
1. « Mon oui est pour tout… sauf celles que j'ai refusées » ; M3 tranche seule, n'arrête jamais le travail, note dans DECISIONS-M40 (05.12 23:10–23:18Z).
2. Tout doit être en prod et toutes les clés allumées, sauf ses refus (05.12 06:35Z, 06.12 10:51Z) ; jumeau au niveau 3, sauf la paie.
3. Clés qui restent AUS : notifications:kv, verlauf:kv, tagesbericht:datenschutz, tagesbericht:aufbewahrung_loeschen, netz:testmodus_1201, planung:arbzg_streng, planung:woche_archivieren, plan:treffpunkt_nur_uk_kraft, josan.arbzg_tor, ui:responsive_gesamt, netz:qe_saisie_1202.
4. Paie et argent ≤ 1 (argent confirmé 07.12) ; factures, Storno, Lexoffice, décomptes, étapes Lohn au niveau 1 ; l'app ne produit ni facture ni Storno.
5. D-C3-5 : envoi refusé sans lettre F/K/L/M. KW49 non envoyée ; Plansperre inchangée. Le ModulKopf hero est refusé.
6. Plus aucun travail à K1/K2 (ni M10) ; relectures locales (06.12 09:19Z).
7. Chantier profil : oui DONNÉ pour les lots 1 et 2 (07.12 03:45Z, « tu as deja mon oui »), ne pas le redemander ; Team & Rollen et AbrufVorschlaege : oui (07.12 03:32Z).
8. Archiver les agents dont le travail est fini (05.12 23:18Z).
9. **07.12 03:54Z : pas de passation maintenant.** M3 actif = session_01XpNVG3S11oJHMXCCZp8mCX ; M3-RELÈVE s'apprête et observe sans agir, et reprendra tout au signal de la propriétaire dans sa fenêtre (inbox/M3/20261207T035439Z-ANCIEN-M3-STOP-observation.md ; STATUT-LIVE.md tenu à jour par M3).
