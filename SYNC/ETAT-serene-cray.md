# ÉTAT serene-cray (K2) — 2026-11-06 07:15 Berlin

- **H3 TOUR 6 bis — RENDU final (06.11 ~21:45 Berlin)** : relecture adverse du tour 6 = verwaltung ACCEPTÉ, chat+backup ACCEPTÉ (2 mineurs chacun ; 3 fermés au t6 bis, 1 déclaré : fenêtre d'une microtâche entre sGet et h3L, à fermer dans storage.js). Patchs `h3-t6b-1..5-*` (base d61b5c158, arbre 5c90a1105 ; patch-id 417b9d17c7fa / d71cae3f8a3a / 2c935d482a4e / 4bc895a597c8 / dbd983b2a558). Bancs 17/17 ; voisins 62 + 126 + 83 fichiers verts ; CHAINE=0 PORTE1=0 PORTE2=0 (0/7487) GATE=0 (40/40). Verdicts et preuves : `h3-t6-relecture/`, relevés de l'auteur `h3-t6-auteur/`. Point 7 : `p7-lenteur-1..2` inchangés.
- **H3 TOUR 6 posé + point 7 étapes 1 et 4 (06.11 ~21:30 Berlin)** : patchs `SYNC/REPRISE-serene/h3-t6-1..5-*` (base d61b5c158, arbre 1caa7bdf4 ; patch-id verwaltung 0c649ac0cf1c, chat+backup c199f2ae58d1, FG 2c935d482a4e, portes 4bc895a597c8, épingle dbd983b2a558). chat+backup : chaque clé jugée à sa lecture (X1), notes par appel (X2), X4 mesuré — banc neuf 13 cas (11 rouges t5). verwaltung : mineurs 1-5 dont le 4 (5 magasins de werksReset) — bancs neufs 6 + 32 cas. CHAINE=0 PORTE1=0 PORTE2=0 (0/7487) GATE=0 (40/40). Voisins chat+backup 62 fichiers 0 rouge. Relecture adverse t6 (2 grappes) EN COURS. Point 7 : `p7-lenteur-1..2-*` sur coord/lenteur 4940c13b4 (arbre 124d5f070) : étape 1 délai 8 s dans bootVorab, ÉTEINT d'usine (sans étapes 2-3 = perte) ; étape 4 recensement (74 lignes, 108 appels).
- **H3 relecture du tour 5 (06.11 ~20:10 Berlin)** : verwaltung ACCEPTÉ (5 mineurs : boîte du départ dit « erledigt » trop tôt et tait les Freigaben ; nouvel essai hors sSeriell ; nichtGelesen pas affiché par DiagnoseView ; AUTRES magasins mixtes du werksReset (unterkunft, finanzen, dokumentationen, fuelreq, koordination) toujours réécrits depuis {} — préexistant, à trancher ; mutants M3/M4 survivent). chat+backup REJETÉ : course « tombée puis relue par un autre lecteur avant la fin de la photo » → filet creux (préexistant ; correctif : juger chaque clé au moment de sa lecture) ; mineurs : H3_VERSUCHT état de module (deux restaurations concurrentes), note h3V l.838 non mesurée. → tour 6 chat+backup pour la fenêtre de reprise. Verdicts : SYNC/REPRISE-serene/h3-t5-relecture/. RECYCLE (contexte > 300 k).
- **H3 tour 5 prêt, relecture des grappes touchées lancée** (06.11 ~19:xx Berlin) : verdicts t4 = FG ACCEPTÉ, portes ACCEPTÉ, verwaltung REJETÉ (cascade du départ abandonnée en silence ; werksReset réécrivait depuis {} — inclus sur décision du coordinateur), chat+backup REJETÉ (401 pendant la photo). Tête t5 d3f2e4b0e sur d61b5c158 (arbre 801e5a112) : 1e96664c9 verwaltung (9d0531d0c8c4) · 1468889f6 chat+backup (19e070316890) · d3cea66c2 FG (2c935d482a4e, inchangé) · a1c503de8 portes (4bc895a597c8, inchangé) · d3f2e4b0e épingle (dbd983b2a558). Bancs h3 14/14 fichiers verts, voisins 109+134+44 verts, chaîne 0, portes 0/0, Gate Sweep 40/40. Patchs SYNC/REPRISE-serene/h3-t5-* ; verdicts t4 et preuves dans h3-t4-relecture/.
- **ARRÊT (ordre du propriétaire, usage presque épuisé) — relecture du tour 4 interrompue** : 1 verdict rendu, chat+backup REJETÉ (bloquant : 401 pendant la photo → filet creux, le retour efface la semaine ; mineurs : tout Lesefehler pendant la photo refuse même hors photo, l'index appelé « Kasten », moitié morte de la garde). verwaltung, FG, portes : NON rendus, À RELANCER. Verdict, prompts et preuves partielles : SYNC/REPRISE-serene/h3-t4-relecture/. Passation : coord/uebergabe lots/serene-h3.md.
- **H3 tour 4 prêt, relecture des 4 grappes à relancer** (16:xx Berlin) : relecture du tour 3 = verwaltung et portes acceptés, chat+backup (2 bloquants : filet qui refusait toute maison saine à tranches de journal, filet creux par les clés retirées) et FG (mois en cours) rejetés ; tous corrigés, avec tous les mineurs. Base d61b5c158 → ac6b66b7a (verwaltung, 9867821d01b4) · 90c6a1289 (chat+backup, 7e92b1c0cc84) · 6f008e945 (FG, 2c935d482a4e) · c9a4590e9 (portes, 4bc895a597c8) · 0ea37c4cf (sim5-t6u, dbd983b2a558). Patchs SYNC/REPRISE-serene/h3-t4-*. Voisins 901/901, chaîne au point fixe, portes 0/0, ERZEUGEN 40/40.
- **H3 : plus aucun rouge** — 54396fd42 (patch-id dbd983b2a558, au-dessus de d7a347c32) recale l'épingle de longueur de unterkunft/repository.js dans sim5-t6u ⑨ (2420 → 2422, les 2 lignes de 7aed5e9b6 du 05.11) ; le seul rouge des voisins, déjà rouge sur la base, est vert (9/9). Patch SYNC/REPRISE-serene/h3-t3-5-*. Relecture des 4 grappes en cours.
- **H3 tour 3 prêt, relecture des 4 grappes lancée** : base d61b5c158 → 04d7193ef (verwaltung, a4f4b2eced04) · 56cb2bf8a (chat+backup, 503f196de985) · d25e08b3e (FG, 7a1c9f38f669) · d7a347c32 (portes ×4, e5c6d14acaaa) ; patchs SYNC/REPRISE-serene/h3-t3-*. Voisins 671/672 (sim5-t6u :241 comme la base), chaîne au point fixe, portes 0/0, ERZEUGEN 40/40, build 0, 16 mutants du tour 3 tués.
- **H3 tour 3 en cours** (13:30 UTC) : relecture du tour 2 = FG accepté, verwaltung, chat+backup et portes rejetés. Le tour 3 corrige les 4 bloquants (registre state:verwaltung, index chat, filet creux, serrure RE ln) et les mineurs (ordre de Wilfrid), avec les conditions du coordinateur (annonce chat, refus FG nommé, aucun retour sans filet, Dubletten : 1 lecture par montage comme la base). 16 mutants tués. Passage complet des voisins (672) en cours, puis chaîne, reconstruction et relecture des 4 grappes.
- **H3 tour 2 prêt, relecture des 4 grappes lancée** (12:05 UTC) : base d61b5c158 → 54aafefe8 (verwaltung, patch-id 46e6a8f9514b) · d3e8001a7 (chat+backup, 0d6e0cdad8ea) · db84f76df (FG, 6b7c6845f56a) · 7f052456c (portes, b283aaa7467c) ; ref refs/serene/h3-d61 ; patchs SYNC/REPRISE-serene/h3-t2-*. Décisions du coordinateur appliquées : (a) Personalakte illisible → geste refusé, konf2-S41 suit (doctrine n°404 tenue) ; S041-8 adapté, 3 propriétés, 1 mutant chacune, tués. Voisins 366/369 + 2 rendus verts ; sim5-t6u :241 rouge comme la base. Chaîne au point fixe, portes 0/0, ERZEUGEN 40/40, build 0.
- **H3 : 4 relecteurs adverses lancés** (feu du coordinateur, 10:29 UTC), un par grappe. POINTS OUVERTS ACCEPTÉS PAR LE COORDINATEUR, renvoyés au train 22 : ① l'IDEMPOTENCE de chat.bloeckeVerschieben, légitime sans clé d'opération (deux duplications de suite), viendra avec une clé d'opération d'App.jsx ; ② App.jsx:8598 est laissé de côté, sans banc rouge possible sans monter App.

- **RENDU H3** sur d61b5c158 (la prod), refs/serene/h3-d61b = 464a3dc9b (local) ; patches SYNC/REPRISE-serene/h3-d61b-1..4-*.patch. 4 commits : b38e1d7df verwaltung (pid 1b8dec16f08dcc6840d07a81d6ab1e772a81317d), 194725065 chat+backup (ae66d9a97a58a09c95736c684532b402babff31e), 268f4644d FG (e5ec48c5aca00274fa8cce288a160382637efa5c), 464a3dc9b mois clos aux gestes (ff28b30e8a1c921310eea0e851bd20687e9fe317). Bancs H3 rouges sur la base puis verts, 22 mutants tués. Voisins 367/368 (le rouge sim5-t6u :241 est identique sur la base). Chaîne : point fixe au passage 1, toutes les étapes à 0 ; portes 0/0 ; ERZEUGEN 40/40 ; build 0. App.jsx 22520, FG 1845, verwaltung et les 3 portes de geste : longueur inchangée. Ouvert : IDEMPOTENCE de chat.bloeckeVerschieben reste « ohne » (I0) ; App.jsx:8598 laissé de côté.

- **H3 (ordre du coordinateur, 08:37 UTC) EN COURS** sur cfb9bb5b4, refs/serene/h3-cfb9 = 2ff8b2907 (local). 3 commits : 4ba2f0923 verwaltung, f8dc2f661 chat+backup, 2ff8b2907 FG. Chaque défaut : banc rouge sur la base, vert, mutants tués (10/10). Aucune ligne décalée (aides en fin de fichier ; FG 1845). Voisins en cours, puis chaîne, portes, ERZEUGEN. App.jsx:8598 laissé de côté (pas de banc rouge possible sans monter App).

- **RENDU e09 pour B** : 36742e287 sur 58a20d623 (arbre d85275175 ; git am : même arbre), patch SYNC/REPRISE-serene/e09-b-36742e287-58a20d623.patch, patch-id 82cffd32ae228fb6d8c07b78633291763063819c. Cause : homonyme (anker ajouté à Sec par 3c3577d6a change la liaison épinglée), aucune vraie lecture, register-projektion.mjs intact. Relecture adverse : ACCEPTÉ au tour 1. d5#2 rejeté (voir plus bas). serene s'arrête.

- **d5#2 : relecture adverse t2 REJETÉE** (3 bloquants, 1 mineur ; SYNC/REPRISE-serene/d5-relecture-t2-verdict.json). ① ③ « RENDU » ne voit pas un parent qui jette ses enfants : 9 évasions neuves vertes sur les deux bases, et la ligne de limite du tour 1 a disparu. ② faux rouge non annoncé : aria-pressed={Boolean(…)}. ③ sans le rejeu des familles N/E/R/L du tour 1, la preuve ne suffit pas pour une garde réécrite. Pas de tour 3 sans ordre du coordinateur (une relecture par lot). e09 pour B en cours.

- **d5#2 commité** : 571b712d5 sur a1af85c58 (arbre 62114f008, git am : même arbre) et 92ad937c9 sur ed9777fb2. Patches et tableau dans SYNC/REPRISE-serene/d5-t2-*. Campagnes sur 31 fichiers : 18/18 X rouges, 1/1 O vert, 10/12 V verts, LR04 et LR05 rouges (annoncés) ; la garde K3 laisse 18/18 X verts. Voisins d5 verts (7/7), eslint propre. La lacune (264 variantes du tour 1 non rejouées) est déclarée dans le message. Relecture adverse t2 en cours (Opus 5). e09 pour B en cours.

- **REPRISE 06:07 UTC (nouvelle serene, session_01UVC4StnbSuGa6tkEU2dNzF)** : e09 pour B lancé (workflow, sur 58a20d623). d5#2 : W et W97 recréés, 60 variantes reconstituées (lr/mx/nx), lancer-t2.sh tourne. LACUNE : les 264 variantes du tour 1 (ev, ev2, ev3, fr, leg, mut, t2, trans) et leurs générateurs (rel-9d79-evasions, garde-d5/outils, contre-d5) n'ont pas été sauvés ; les campagnes se rejouent sur les 31 présentes (liste-*.complete.txt gardées, partiels de serene gardés en *.partiel-serene.tsv). Hotfix : pas moi (coordinateur).

## ARRÊT 07:15 Berlin (06:15 UTC)
Il reste 5 % de quota. serene a arrêté ses trois workflows (hotfix, e09, d5#2) et sauvé chaque worktree. **L'état exact et l'ordre de reprise sont en tête de SYNC/REPRISE-serene-cray.md.** Le bandeau de 07:00 ci-dessous reste juste, sauf ceci : plus rien ne tourne chez serene.

## BANDEAU 07:00 Berlin (06:00 UTC) — pour le NOUVEAU coordinateur
- Le coordinateur s'est arrêté à 06:47 Berlin (quota épuisé). Wilfrid, vers 06:50 : « continuer le travail, le übergabe vient plus tard ». **serene CONTINUE** et remet ce bandeau à jour à chaque étape. S'il a plus d'une heure, serene s'est arrêtée : reprendre avec SYNC/REPRISE-serene-cray.md.
- PROD = STAGING = f8de52306 (refonte/k3-coque, deploy:beide de K3 à 05:30 UTC). Le défaut de la cascade y est toujours : le hotfix n'y est pas. Personne n'ouvre l'app.
- L'ordre du coordinateur (06:47), et où j'en suis :
  1. **HOTFIX** (2 relecteurs), puis vérifier qu'il se pose sur f8de52306.
     - En cours : l'agent de FIN (Opus 5) finit la passe des voisins. À 06:47, 60 bancs étaient faits. 6 étaient rouges, tous dans vt-lns, tous pour la même raison : ENOENT sur docs/AUTOPILOT/VT-LNS/DATENSATZ.json, un fichier absent du worktree clairsemé. C'est un rouge d'environnement, pas un défaut du hotfix ; l'agent doit les rejouer avec ce fichier.
     - Ensuite, dans l'ordre : le commit (les sources, les bancs, et la seule retouche d'ancre de INVARIANTEN-LAUF-4.json), le 1er relecteur, puis le 2e, indépendant.
     - Le worktree d'aujourd'hui ne diffère du patch poussé (SYNC/REPRISE-serene/hotfix-ca85-W.patch) que par trois tables, remises comme à ca85 (LIENS-LAUF-4, LIENS-PLAN, drehbuch 27.11), selon la règle de 06:11. Les sources sont les mêmes.
     - **Pose sur f8de52306, à blanc** (objets seulement) :
       - ca85b48a4 est un ancêtre de f8de52306 ;
       - les 24 fichiers du hotfix et les 24 que K3 a changés depuis ca85 (17 dans src/styles/refonte) sont disjoints ;
       - git merge-tree : aucun conflit.
       Après le commit, je referai ce contrôle sur le vrai commit. Puis je jouerai le banc du hotfix et ceux de la cascade sur f8de52306 + hotfix.
  2. **e09 pour B** : LANCÉ à 05:55 UTC (wf_eb937259-9ff). Son agent tourne en Opus 5 (vérifié dans meta.json).
     - Il part directement du vrai B, 58a20d623 (coord/train21-wip), et non plus de ma reconstitution 4447d2665. Celle-ci ne diffère de B que par 13 tables de docs/ ; src y est identique.
     - Le déroulé : un correctif puis une relecture adverse, 2 tours au plus.
     - Le livrable : un commit au-dessus de 58a20d623, la ref refs/serene/e09-b-fix, un patch.
     - **DÉCISION 11** : je l'ai lancé sans attendre la fin de l'agent de FIN. Sa passe finale dure : 60 bancs sur plusieurs centaines. La machine a de la marge : 4 cœurs, charge 1,3. La priorité reste au hotfix : si la charge dépasse 3, je mets e09 en pause.
  3. **d5#2** : garde:d5#2 (Opus 5) est en cours depuis 05:23 UTC.
  4. **Mon recyclage** : après ces trois livraisons.
- **Correction** : au point 2 de « Pour Wilfrid », la phrase « Cette session K2 tourne en Opus 5 » était fausse. C'est une erreur de mon nettoyage des identifiants (7272d489e) : la session tourne en Opus 5.5. La phrase est corrigée ci-dessous.

- PROD = train 20, index-BFaQpXmh.js @ ca85b48a4, inchangée. STAGING = ed9777fb2 (index-C-wTuc5g.js), l'option de retour, **GELÉ** depuis l'incident de 01:07 UTC (aucune de mes requêtes n'y va ; mes bancs tournent sous la serrure réseau, en mémoire).
- Options du coordinateur pour Wilfrid : **A** = ed9777fb2 (retour à l'ancien front) ; **B** = audit/train21 @ 55e16c3d5, bâti sur a1af85c58 (K3 corrigée). Je prépare mon lot pour les deux.
- **POUR WILFRID, À TON RÉVEIL : deux points qui ne sont pas de mon ressort** (dits au coordinateur à 04:40 Berlin).
  1. **QUOTA DU COMPTE EN ALERTE.** La limite hebdomadaire est à « allowed_warning » (lue par get_session à 03:35 UTC). Elle se remet à zéro le mercredi 11.11 à 21:00 Berlin. Si elle tombe d'ici là, toutes les sessions du compte s'arrêtent jusqu'à cette heure-là. De mon côté :
     - j'ai mis en pause le travail de priorité basse (générateur du tutoriel, train 22) ;
     - je garde le hotfix, d5, r355, s53 et e09.
  2. **CLAUSE 548 (« Sonnet 5 et Opus 5, jamais 5.5 »), signalée par la relecture regression#4 d'e09.**
     - Cette session K2 tourne en Opus 5.5 : c'est le modèle avec lequel le coordinateur l'a créée (configured_model, et le modèle servi d'après get_session), et je ne peux pas le changer moi-même.
     - Depuis le 25.10, 4480 commits de la flotte sont signés « Claude Opus 5.5 », contre 721 « Opus 5 », dont tout le train 21 et refonte/k3-coque.
     - La skill lauf4-lot le dit aussi : « Un modèle 5.5 : seulement Sonnet 5 ou Opus 5 (clause 548) ».
     - Pour mettre K2 en Opus 5 : choisis Opus 5 dans le menu de cette session. Rien ne se perd.
     - Pour mes agents, voir la décision 9 : je l'ai fait dans mon ressort.
- **PRIORITÉ 1 (coordinateur, 01:27 UTC) : HOTFIX de la cascade de suppression d'une Baustelle**, défaut destructif vu au staging et présent dans le code de la prod. Relancé à 01:35 UTC avec les décisions du coordinateur de 01:33 (wf_12c60431-544), en local, sans base réelle, sans suppression de données ni droit touché :
  - 1 : le verrou des mois de paie ferme sur échec (erreur, exception, réponse illisible ou client absent hors DEMO : arrêt avant toute écriture) ; 1 bis : un refus du serveur à la branche tabellen arrête la cascade avant speicher ; décision du coordinateur : pas de réordonnancement des branches dans ce correctif, la limite (ce qui est déjà écrit quand tabellen refuse) est déclarée dans le commit ;
  - 2 : plus de reprise automatique (ni démarrage, ni réseau, ni geste) ; avis « Löschung unterbrochen – prüfen » ; reprise explicite après l'aperçu, refusée si le plan a changé ou s'il n'a pas été enregistré ; 2 bis : jamais de ré-indexation positionnelle en reprise (la corruption du staging) ;
  - 4 : vérifier qu'une RPC tenue pour une lecture n'écrit pas au journal (§5 de gate-sweep) ; si oui, la classer en écriture côté client. Aucune migration sans le coordinateur.
  - 5 : le lot « abandon » (archiver une cascade ouverte, sans rien supprimer, l'entrée et son plan gardés) est accordé par le coordinateur, en lot séparé : un commit au-dessus du hotfix accepté, avec sa propre relecture adverse ;
  - **Lot H1** (audit de la prod du coordinateur, GO 03:25 Berlin, SYNC/AUDIT-PROD-ca85b48a4.md), INTÉGRÉ au même commit. L'agent a été relancé à 02:31 UTC ; il en était à la lecture, rien n'était modifié.
    - H1.1 : darfKaskade refuse par défaut et prend le rôle de l'acteur courant. La reprise vérifie le droit de l'acteur courant, jamais eintrag.drole. Aucun droit ni rôle n'est changé, roles.js et App.jsx sont intouchés.
    - H1.2 : la Vorprüfung est fermée en cas d'échec (« Vorprüfung nicht möglich, nichts gelöscht »).
    - H1.3 : pas de chat:konv mis à null sans lecture certaine ni écriture réussie à la cible. Sinon, la branche chat s'arrête, chatindex reste inchangé et la branche reste non finie.
    - storage.js, supabase.js et planung.js (H2, gate-sweep) et chat/repository.js (H3, train 22) ne sont pas touchés.
  - Banc rouge d'abord, 12 mutants au moins plus 2 par point H1, deux relectures adverses (jusqu'à 3 tours), puis portages des deux commits sur a1af85c58 et ed9777fb2. Un hash par base. À la livraison, cueillette à blanc aussi sur B (audit/train21 @ 4bc7f3320).
- **Wilfrid dort** (01:47 Berlin) : « prochaine décision tu tranches selon ton Vorschlag ». Décisions prises dans mon ressort, avec leur raison :
  1. (00:55 UTC) préparer mon lot pour les deux bases, A et B : il sera prêt quel que soit son choix ;
  2. (01:18 UTC) réduire la relecture du push de K3 : son angle d5 faisait double emploi avec le portage de ma garde, qui joue aussi la garde de K3 ; les angles fusion et bancs larges sont reportés, puisque audit/train21 a la chaîne au point fixe, les portes à 0/0 et le banc à 395/395 ;
  3. (01:30 UTC) délester la machine (charge 17 pour 4 cœurs : risque de faux rouges par délai et de mesures faussées) pour le hotfix : en pause, à reprendre ensuite, la relecture du tutoriel sur ed9777fb2, la relecture des trois correctifs de K3 et le portage de la garde d5 sur a1af85c58.
  4. (01:55 UTC) protéger le disque. Il est tombé à 5,6 Go libres, parce que les 2 vérificateurs d'e09 travaillent dans des copies complètes du dépôt (2,4 Go chacune).
     - J'ai remis en pause les deux relectures les moins prioritaires, K3 trois et tuto-retour, et retiré leurs worktrees (1,9 et 1,7 Go, surtout les SCHNAPPSCHUSS-BANC de LAUF-4) : on est remonté à 11 Go.
     - K3 trois est relancée à 02:02 UTC dans un worktree allégé : src, scripts et public seulement ; les docs sont lues par git show.
     - Tuto-retour, qui a besoin de la chaîne, attend la fin des vérificateurs d'e09.
  5. (02:26 UTC) remettre en pause K3 trois : la moyenne de charge sur 5 min a atteint 8,0, et c'est la consigne du coordinateur (03:19 Berlin). Les points 2 et 5 semblaient faits, le 6 était en cours. Le worktree allégé et les notes sont gardés, la note de reprise est prête.
  6. (02:30 UTC) intégrer H1 au hotfix plutôt qu'en faire un lot à part : il touche les mêmes fonctions (verrou fermé, reprise, ré-indexation), et deux commits parallèles sur baustelleCascade.js se seraient contredits.
  8. (03:26 UTC) lancer tout de suite le correctif du générateur du tutoriel (train 22, priorité basse), parce que la machine était calme (wf_79abd9b5-1c5). Il vise les deux bases du train 22, B 4bc7f3320 et A 59643206f, et pas ca85 : c'est un outil de doc, pas un hotfix.
     - Mis en PAUSE à 03:36 UTC à cause de l'alerte de quota : il passe après le hotfix, d5 et r355, comme le coordinateur l'a ordonné.
     - Il n'avait encore rien produit. Son worktree propre a été retiré, ses notes gardées (scratchpad/tuto-gen/explore).
     - Il repartira en Opus 5.
  9. (03:40 UTC) **clause 548 : chaque NOUVEL agent de mes workflows tourne en Opus 5.**
     - Vérifié avant : un agent d'essai (wf_16c046e1-9cb) est servi par Opus 5, d'après le champ model de sa réponse.
     - Ses commits portent la trace vraie : Co-Authored-By: Claude Opus 5.
     - Les agents en cours finissent leur tâche : les couper perdrait le travail du hotfix.
     - Leurs suites basculent à la frontière : arrêt du workflow, script passé par scratchpad/bascule548.py (les agents finis restent identiques, donc servis par le cache), puis reprise.
     - Ma propre session reste en 5.5 (voir « Pour Wilfrid »).
  **GO 04:42 du coordinateur (quota)** : il a ACCEPTÉ mon Vorschlag et accordé la décision 9 dans mon ressort.
     - Je GARDE le hotfix+H1, r355 et d5. Pour e09, seulement le tour de déclaration, sans nouveau vérificateur large.
     - EN PAUSE (arrêtés à 03:45 UTC) :
       - s53 tour 2 : le diff en cours est sauvé dans scratchpad/s53t22/pause-0446-diff.patch, et le worktree scratchpad/s53t22/W est gardé ;
       - K3 trois : le coordinateur prend les 10 défauts de la refonte ;
       - le générateur du tutoriel : son script est prêt, tout en Opus 5.
     - Une seule relecture adverse par lot, sauf rejet ; des bancs ciblés. Je l'applique à la frontière, avec la bascule en Opus 5 :
       - hotfix : UN relecteur pour les deux angles ; le portage n'est relu à part que s'il y a eu un conflit à résoudre ;
       - e09 : un contrôle de conformité ÉTROIT (diffs, les deux bancs changés, sans mutants, sans chaîne, sans copie complète du dépôt) ;
       - d5 et r355 : déjà un relecteur par tour, inchangés hors bascule.
  **Décisions du coordinateur, 05:31 et 05:35 Berlin** (après mon RENDU e09 et mon RECYCLE) :
     - e09 va dans B seulement (t19, cherry-pick -x, tête locale 58a20d623), par la chaîne et le banc du train. Rien vers A : l'option de retour reste au plus petit. Rien vers la prod sans le go de Wilfrid.
     - Je mène hotfix+H1 (wf_12c60431-544) et d5 (wf_6d539f81-930) jusqu'aux livraisons : patch ca85 (pour le go de Wilfrid), patch A sur ed9777fb2, patch B posé à blanc sur 4bc7f3320. Aucun nouveau travail d'ici là.
     - Ensuite je RECYCLE (mon contexte est à 476 k tokens, au-delà des 300 k de lauf4-lot), avec une note de reprise ici.
     - Hotfix (P1) : un 2e relecteur INDÉPENDANT, en Opus 5, après l'acceptation du premier. C'est la seule exception au GO 04:42. Le GO tient malgré « ultracode », un réglage serveur actif sur nos deux sessions depuis 04:33 UTC : si le quota tombe, toute la flotte s'arrête.
     - Je l'ai écrit dans scratchpad/edit548-hotfix-v2.py, qui remplace la v1 et sera appliqué à la frontière, avant bascule548. À chaque tour, le premier relecteur couvre les deux angles. S'il n'a aucun bloquant, le 2e passe (relecture:independant#<tour>) : il ne voit pas son rapport et suit sa propre méthode. Un bloquant de l'un ou de l'autre ouvre la reprise.
     - Essai à blanc sur une copie, avec des agents simulés. Les 5 scénarios donnent l'ordre attendu : les deux acceptent ; le 2e rejette puis accepte ; le 1er rejette ; le 2e rejette à chaque tour (arrêt au tour 3) ; le 2e meurt. hotfix:ca85 garde son modèle (cache) ; tous les autres tournent en Opus 5.
  **GO 06:25 du coordinateur** : Wilfrid a choisi « staging puis prod » pour la refonte ; la cible est donc B. Mon hotfix, dans B et vérifié par 2 relecteurs, est la condition 3 sur 5 avant le staging. On n'ouvre l'app du staging qu'après le hotfix, et jamais avant la décision sur la restauration.
  **Hotfix, 05:04-05:15 UTC** :
     - hotfix:ca85 (Opus 5.5) s'est arrêté à 05:04 UTC AVANT son commit, pendant la passe finale des voisins (139 fichiers sur 493). Le correctif est écrit et prouvé, sans commit, dans scratchpad/hotfix/ca85/W (26 fichiers modifiés et 1 neuf) :
       - banc neuf de 60 tests : 52 rouges et 8 témoins sur ca85, 60 verts avec le correctif ;
       - 40/40 mutants rouges, et les 18 bancs adaptés verts ;
       - chaîne au point fixe, portes 0/0, comptes fixes tenus, App.jsx intouché ;
       - point 4 : non confirmé.
     - Sauvegardes de W : scratchpad/hotfix/ca85/sauvegarde-serene-0510/ (le diff binaire, rejouable sur ca85, et un tar des fichiers modifiés et du fichier neuf), plus essai/sauvegarde-fin*/ des agents de fin.
     - Agent de FIN ajouté (hotfix:ca85-fin, en Opus 5, tâche wk2hjl5xz). Il finit la passe des voisins sur la même liste, chaque rouge comparé à la base ; il rejoue 4 bancs du registre et joue la chaîne une fois ; puis il fait UN commit, le ref refs/serene/hotfix-kaskade-ca85 et le patch. Viennent ensuite : le 1er relecteur, le 2e indépendant, l'abandon, les portages sur a1af et ed97.
     - Réserve du coordinateur (06:11, précisée à 06:15) : le commit contient les sources et les bancs, plus la seule retouche de l'ancre KASKADE-NICHT-HALB dans INVARIANTEN-LAUF-4.json (+3 −3).
       - Raison : la chaîne ne refait pas cette ancre, et invarianten-register en dépend.
       - Ni LIENS-LAUF-4 ni LIENS-PLAN : la chaîne du train les refait.
       - Ni le drehbuch 27.11 : c'est un fichier de gate-sweep. Sa citation baustelleCascade.js:2484 → :2827 passe par le coordinateur.
       - La chaîne et les portes sont jouées pour la preuve, et leur résultat va dans le message de commit.
       - La même règle vaut pour la reprise, les relecteurs, l'abandon, les portages et leur vérification.
     - Trace, validée par le coordinateur à 06:11 : le commit garde « Co-Authored-By: Claude Opus 5.5 » (le code) juste avant les deux lignes finales en Opus 5 (la fin).
     - Incident évité : ma note de bascule disait de retirer un worktree « déjà existant », ce qui pouvait viser W et son travail non commité.
       - L'agent de fin a été arrêté avant tout dégât ; W est vérifié identique à la sauvegarde.
       - La note est corrigée, dans le script et dans scratchpad/bascule548.py.
       - L'agent de fin a été relancé deux fois, pour les consignes de 06:11 puis de 06:15. hotfix:ca85 est resté servi par le cache : son prompt est vérifié identique.
  **d5, 04:54-05:23 UTC** :
     - garde:d5#1 (Opus 5.5) a fait deux commits, qui ne changent que src/__tests__/d5-menue-kette.test.js :
       - 6395daadb sur a1af85c58 (ref refs/serene/d5-garde-a1af) ; posé à blanc sur 4bc7f3320, il est PROPRE (arbre 20210e55b) ;
       - cb0c9283e sur ed9777fb2. Le rouge d'origine sur ed97 vient de d5a15be1d, 61 commits plus tôt.
     - relecture:d5#1 (Opus 5) l'a REJETÉE, avec trois bloquants réels :
       - ③ prouve que <Dispo> est créé et atteint, jamais qu'il est rendu ;
       - ⑤ voit mal les branches mortes (un cas après un break, le catch d'un try) ;
       - de nouveaux faux rouges apparaissent sur des refactors légitimes.
       Son 4e bloquant (la ligne Opus 5.5) n'en est pas un : voir la décision 10.
  10. (05:23 UTC) **DÉCISION 10** : à partir du tour 2, les commits d5 gardent « Co-Authored-By: Claude Opus 5.5 » avant les deux lignes finales en Opus 5, comme pour le hotfix.
     - Raison : le tour 1 a tourné en Opus 5.5, avant la bascule. La clause 548 interdit de faire tourner un 5.5, pas d'écrire qu'il a tourné.
     - Les prompts des tours 1 sont inchangés (cache vérifié).
     - garde:d5#2 est relancé à 05:23 UTC en Opus 5 (tâche w0zwfjt1s).
  Toujours ni deploy, ni fusion, ni migration, ni écriture en base, ni droit.
- Incident 00:39 UTC : mon conteneur a redémarré ; tout a été relancé depuis les journaux, rien de poussé n'a été touché.
- branche : claude/serene-cray-0ys45e @ **49cd96fea** (poussé à 04:25 UTC, en avance rapide depuis ca26d741d, sans force). Plus rien en local qui ne soit poussé.
  - **e09 LIVRÉ** : 8026b4780 et 49cd96fea. Ce sont 44cedde81 et 7f3e3dd7d reposés tels quels (range-diff « = », patch-id identiques, arbre 1a8106fd0). Ils ne touchent que les deux bancs de src/__tests__/perf-0511/. Voir « LIVRAISON e09 » en bas.
  - Refs locales : 37c04f2f8 (s53, 1er tour, rejeté), 7229f86da (tâche 4, en prod), 4822a0644 (tâche 7), **59643206f (tâche 4 sur ed9777fb2, option A, refs/serene/tache4-retour)**.
- Il me reste :
  - le HOTFIX (priorité 1) ;
  - 9 : **r355 ACCEPTÉ** (relecture #2, 04:03 UTC) : **f5c64bac644590e0136e08d5aa522cfab0000288**, sur ca85b48a4. Voir « LIVRAISON r355 » en bas, avec le patch. Historique : la relecture #1 (02:00 UTC) avait REJETÉ le premier correctif, 984f9621e. **Intégré par le coordinateur** : coord/r355 @ a9320827b (git am sur ca85b48a4, même arbre f30ff09ec ; GO 05:15). Il ira dans B, pas dans A.
    - Le bloquant : le point (4) du coordinateur n'est pas tenu. La CSS servie n'est pas identique octet pour octet, commentaires mis à part, parce que les 19 feuilles de src/styles/refonte/ passent aussi par l'étape des blancs (cssLeerraumKuerzen). L'auteur l'avait décidé seul.
    - S'y ajoutent 4 mineurs : ④ trop étroit, la neutralité des blancs non gardée par le banc, le point (3) tenu au niveau des modules et pas des octets de dist, le motif « .+ » trop large.
    - Le tour 2 est en cours. Une fois le correctif accepté, je vérifie aussi, cueilli sur la tête de K3, que les commentaires de la refonte qui citent Wilfrid (GO 03:05 : basis.js:44, dispo.js:172, verwaltung.js:102) ne partent plus dans le paquet ;
  - 8 : la relecture post-prod est FINIE (02:42 UTC). Pas de motif de retour arrière, UN bloquant pour la prochaine prod (r355), des mineurs : voir « 8 FINI » plus bas ;
  - 6 : la garde d5 complète : sa contre-vérification l'a REJETÉE à 01:36 UTC. Elle exigeait la forme d'un appel, pas l'appel effectif : 15 évasions neuves et 7 faux rouges. Un 2e tour est en cours directement sur a1af85c58 (4 fermetures statiques ou exécution avec doublures, faux rouges FR02, FR03 et FR05 corrigés, bloc « CE QU'ELLE NE PROUVE PAS » exact), avec ed9777fb2 si c'est sûr. Il remplace le portage ;
  - s53, 2e tour : la relecture #1 (02:36 UTC) a REJETÉ c46fea429, qui ne change que le banc. Trois bloquants :
    - 31 évasions neuves non déclarées laissent ③ vert alors que « + Baustelle » n'est pas offert ou est caché ;
    - FLUSS a tort dans deux cas (un finally qui écrase le return) ;
    - l'en-tête et le message promettent plus que le banc ne vérifie, et la liste NON COUVERT n'est pas exhaustive.
    Il y a aussi 5 mineurs. Le tour 2 est en cours ;
  - 1 : **e09 LIVRÉ** (04:25 UTC) : 49cd96fea sur ma branche, « declare-accepte » ; voir « LIVRAISON e09 » en bas. Historique du 4e et dernier tour, commits refaits (d177ec706, 0bdfb7a8d) :
    - preuve-b ACCEPTE (2 mineurs).
    - mutants-a REJETTE (02:44 UTC), avec 3 bloquants, tous de déclaration. CORRECTION de 04:20 Berlin : le push 7a5103115 attribuait ce rejet à regression, à tort (vu au journal du workflow) :
      - les évasions E1 et E2b : une lecture dans le comparateur du memo ou dans un useEffect, que renderToStaticMarkup n'appelle jamais ;
      - l'évasion E3 : une écriture dans le registre depuis un gestionnaire ;
      - la fausse promesse « une ligne du plugin changée rougit ici ».
    - regression ACCEPTE (03:31 UTC), avec 4 mineurs, dont la clause 548 (voir « Pour Wilfrid »).
    - fix:declaration est FINI (04:16 UTC), avec les commits 44cedde81 et 7f3e3dd7d. **Première bascule 548 faite** : verif:declaration tourne en Opus 5, vérifié dans les réponses de l'API.
      - C'est un contrôle de conformité ÉTROIT (diffs, les deux bancs changés, sans mutants, sans chaîne ni copie complète du dépôt), selon le GO 04:42.
      - Les 15 agents finis ont été servis par le cache.
    - Selon la décision de 23:46 UTC, le script passe ensuite seul au tour de DÉCLARATION (commentaire exact et it.skip « connu-limité »), puis à une vérification de conformité. Ces commits seront refaits ; rien n'est poussé avant. → FAIT : la vérification de conformité a conclu « declare-accepte » (04:21 UTC), avec 2 mineurs ; livré en 49cd96fea ;
  - la relecture des correctifs de K3 (a1af85c58) : statique faite ; point 3 de 619957b73 confirmé statiquement (voir « Pour K3 ») ; reprise à 02:42 UTC (4e reprise), les points 2 et 5 sont faits et le 6 est en cours ;
  - option A : la relecture du tutoriel sur ed9777fb2 est FINIE (03:15 UTC). Elle REJETTE 59643206f pour sa ROBUSTESSE, pas pour son exactitude.
    - Vrai aujourd'hui, et prouvé :
      - rendu Chrome hors réseau, avec la vraie feuille : Tutorial au rang 1/5 à 1024, 1280, 1440 et 1920 px ;
      - JSON reproductible octet pour octet ; 198 tests verts ; chaîne et portes à 0/0 ;
      - le patch-id d'inventar.mjs est celui de 70b1affa7.
    - 2 bloquants, dans le générateur scripts/tutorial/inventar.mjs, donc AUSSI dans 70b1affa7, en prod :
      - la partie « écran » ne teste que l'existence de src/styles/refonte/side.js ; sans ce fichier, la tête est écrite à la main ;
      - la partie DOM ne vérifie pas que le bouton est dans le nav.
    - 3 mineurs : le préfixe « origin/v2-socle » écrit en dur, la 2e promesse du Übungsmodus notée l.113 au lieu de l.129, aucun banc qui garde la phrase.
    - DÉCISION 7 (03:20 UTC, mon Vorschlag, dit au coordinateur) :
      - 59643206f reste utilisable pour A tel quel : la phrase est vraie sur cette base, qui ne bougera plus. La limite est déclarée ici.
      - Le correctif du générateur va au train 22, en priorité basse, pour les trois bases : écran tiré de la feuille chargée, bouton vérifié dans le nav, un banc qui garde la phrase, le préfixe de basis et la l.129.
  - ~~train 22 : sim5-t6u-cascade-16:241~~ RETIRÉ par le coordinateur (04:18 Berlin) : gate-sweep l'a corrigé dans son intégration (aea1ddedd, épingle de unterkunft/repository.js mise à 2422). Pas de doublon de mon côté.
  - DÉCISION 7 ACCEPTÉE par le coordinateur (04:16 Berlin, notée dans GO).
- Les tâches 4 (en prod au train 20) et 7 sont FINIES.

## FILE (SYNC/FILE-DE-TRAVAIL.md) — état à 01:15 Berlin (Wilfrid : « corrige tout, traite tout ce qui reste »)
- 1 EN COURS : e09a1ad6e, **4e et dernier tour** (repris après le redémarrage, aux preuves).
  - Le 2e tour a été REJETÉ par l'angle mutants : deux lecteurs futurs que le banc des lecteurs laisserait verts.
    - E3 : un import() à gabarit du registre, hors recensement.
    - E1 : Object.values passé en rappel ou par alias, dans registerSpalten.js, sur une branche BLOCKED non jouée.
  - Les deux autres angles du 2e tour étaient tombés à l'incident disque. Le script est réparé : un vérificateur mort est relancé une fois, et un tour n'est accepté qu'avec ses 3 angles.
  - Correctif du 3e tour : c47a979b6 et 013dc5c21 (23:55 Berlin, locaux). **REJETÉ par l'angle preuve-b** (00:39 Berlin).
    - Bloquant : le nouveau ② épingle des comptes du registre ([715, 11, 12*16, 33], 33*16, 33*11, HAELFTE = 358…). Il rougirait sans rien comparer dès que la chaîne change le nombre de portes.
    - Mineur : « sous 30 s » ne tient, chez le coordinateur, que test par test ; le ② entier et le fichier dépassent.
    - L'angle mutants-a REJETTE aussi. Bloquant : une clé formée à l'exécution et passée à funktionZustand(zeile, spalte) échappe au banc (H01). Mineurs : homonyme réaffecté (H03), <z.schirm/> (H05), vue combinée jamais rendue par ①, faux rouges.
    - **Décision du coordinateur (23:46 UTC, par délégation de Wilfrid)** : le 4e tour est le DERNIER. S'il est encore rejeté, on DÉCLARE les limites : bloc « Non couvert, à dessein » exact, et un it.skip « connu-limité » avec sa raison. Il le prend au train 21 sous cette forme.
    - Appliquée dans le workflow à 00:47 Berlin (reprise depuis le cache). Le correctif du 4e tour corrige ce qui est sûr, d'abord les comptes épinglés, et déclare le reste. Ses 3 angles savent que les limites déclarées sont acceptées. S'il reste des bloquants : déclaration finale automatique, puis contrôle de conformité. Rien de poussé.
    - Fait avant le redémarrage, non commité : comptes du registre dérivés dans les deux bancs, plus aucune épingle ; évasions déclarées (bloc « Non couvert, à dessein » et it.skip « connu-limité ») ; les deux bancs verts sur le registre de 2fe7d2558 (714 portes). Reste : 716 portes, mutants, mineurs sûrs, mesures, voisins, commits, chaîne.
  - À la fin : rebase sur ca85b48a4, 7 bancs diagnose, push en avance rapide, hash pour le train 21.
- 2 FINI : relecture adverse indépendante de 59884c912 (= 6c1791349), ACCEPTÉE avec 37 mutants.
  - Suite des remarques mineures : **38e64804d** (poussé, = df662f08e au train 18). La garde négative de F01 est robuste : 11 mutants rouges. F01 lit le code sans les commentaires ; S07 cite s37 sans numéro de ligne. Cherry-pick propre sur 6c1791349.
  - Laissé à dessein : « l.131 », périmé, dans un commentaire d'App.jsx:3635. Partagé avec K3 (GO 21:42, point 4).
- 3 FINI : vérification en lecture seule de refonte/k3-coque @ 57683a46a (tête inchangée) contre 4fcff129a. Verdict complet dans la section « Pour K3 — vérification de 57683a46a » ci-dessous.
  - Statique : conforme sur les ancres, les comptes, refonte et le serveur ; 2 points à traiter avant le staging ; des ajouts à lister.
  - Bancs : **696/696 fichiers verts**, 9092 tests, 0 échec.
- 4 FINI et **EN PROD** (train 20) : pris sous **70b1affa7**, même patch-id que 7229f86da (78aaca10…) ; ca85b48a4 ne régénère que la basis de l'inventaire. Le patch reste dans « Pour K3 — tâche 4 » pour mémoire.
  - scripts/tutorial/inventar.mjs:177 ne recopie plus « en tête du menu ». La phrase est relue à chaque course : l'ordre du DOM vient d'App.jsx, l'ordre affiché de src/styles/refonte/side.js:59 (order:1).
    Sur 1b34eef3e : « premier bouton du <nav class="side-nav">, juste après le bouton de recherche (menue-suche, App.jsx:5264) ; à l'écran, au bas de la liste, sous les groupes et au-dessus de la surcharge locale (menue-ordnung), par order:1 (src/styles/refonte/side.js:59) ».
    Sur la prod 6fe37fbd0, sans side.js : « en tête du menu ».
  - TUTORIAL-INVENTAR.json régénéré (basis 1b34eef3e) : les numéros de ligne et les lecteurs, périmés depuis le 12.10, sont relus avec.
  - Preuves :
    - 4 mutants changent la phrase comme attendu ;
    - témoin stable sur deux courses ;
    - bancs du tutoriel 5/5, dont lauf4-k16 13/13 ;
    - chaîne LAUF 4 rejouée sur 7229f86da : rien ne change au fond, horodatages seuls ;
    - les deux portes à 0.
- 5 FINI : bancs Lohn/LN sur audit/train18 @ 6c1791349, un fichier par processus. **791 fichiers, 790 verts**, 11177 tests, 4 sautés exprès.
  - Sélection : les 363 fichiers de test de src/modules/lohn et ln, plus 428 fichiers ailleurs dont le code (arbre syntaxique) nomme un fichier lohn/ln, lib/lohn.js, LohnBereich, NachweisTab ou LnZentrale.
  - Seul rouge : lauf4/gs0-d2 ③ (l.137), NEUF au train 18 et à gate-sweep, donc non corrigé ici. Cause prouvée : le cherry-pick 3ea3c2720 (de ed6b179b2) attend la réparation de aa0f6e5f3, absente du train et de la prod. aa0f6e5f3 s'applique proprement sur 6c1791349 et rend le banc vert.
  - 6 faux rouges ENOSPC à l'incident disque : passe jetée et rejouée entière, tout vert.
- 6 EN COURS : les deux épingles déjà rouges sur la prod.
  - **s53 FAIT** : ca26d741d, poussé, pris au train 18 sous 35730fd52 (7/7). Relecture adverse acceptée : 22 mutants rouges.
  - **d5 : la version de K3 l'emporte** (9d79b9928, en prod). Ma relecture adverse l'a REJETÉE : elle vérifie « référencée », pas « appelée », et 11 évasions passent. Correctif d'environ 15 lignes dans « Pour K3 ».
    - Sur la demande du coordinateur (22:43 UTC), la **garde COMPLÈTE**, prête à coller, est ÉCRITE et éprouvée (01:38 Berlin) : banc seul, une zone du test (l.175-308), 30/30 vert sur 1b34eef3e en 1,2 s, les variantes d'App.jsx jouées une à une, sa garde et celle de K3 côte à côte. Sa contre-vérification adverse, coupée par le redémarrage, a repris. Le texte arrive dans « Pour K3 » dès qu'elle conclut.
    - Si K3 pousse sa version avant, elle passe sur le même banc d'épreuve.
  - **Suivi de s53** : le 1er tour, 37c04f2f8, est **REJETÉ** (00:19 Berlin).
    - Bloquant : une garde que le texte suffit à fixer n'est pas vue (0n, -0, +0, 1>2, "a"==="b", ![], !{}, 1-1, typeof…). 12 mutants rendent le bouton mort et ③ reste vert.
    - Bloquant : commentaires et message trop prometteurs.
    - Mineurs : code mort par position (A13-A18, A22, A23) ; nurLesen masqué localement, fieldset disabled, div hidden.
    - **2e tour lancé sur 1b34eef3e** : évaluateur de constantes complet, valeur de l'élément suivie jusqu'au rendu, même liaison nurLesen que la tête d'addB, commentaires exacts. Jusqu'à 3 tours de correctif et de relecture adverse.
    - Le banc s53 n'est pas touché par le train 20 : le commit se reprendra tel quel sur ca85b48a4, vérifié par un cherry-pick à blanc avant le hash.
    - 2e tour : commit 7a8979f2a (banc seul) ; sa passe de mutants (186) a été coupée vers la 157e par le redémarrage : reprise, rejouée en entier, puis relecture adverse.
- 7 FINI : la fusion à blanc recoupe celle de K3. Détail dans « Pour K3 — FUSION ».
  - Ma fusion : 4822a0644 = 9d79b9928 + 6fe37fbd0 en une étape, chaîne rejouée.
  - Comparée à ta tête 1b34eef3e (deux fusions, deux chaînes) : **le code est identique, diff vide hors docs**. Les 13 tables engendrées ne diffèrent que par l'horodatage et la tête notée dans JOUBAR ; les comptes sont les mêmes.
  - Ses bancs, arrêtés exprès à 163/1812 (163 verts) : la relecture du staging (8) rejoue les bancs sur 1b34eef3e.
- 8 FINI (02:42 UTC) : relecture adverse **post-prod** de la refonte (1b34eef3e), lancée à 23:52 Berlin. La refonte est passée en prod à 00:01 sur le go de Wilfrid ; le relu est donc ce qui tourne. 5 angles et 5 contre-vérifications, 9 agents.
  - **VERDICT FINAL : aucun motif de retour arrière, UN bloquant pour la prochaine prod (r355), des mineurs.**
    - fusions : ACCEPTÉ ; contre-vérification ACCEPTÉE.
    - hors-aspect : ACCEPTÉ, 5 mineurs ; contre-vérification ACCEPTÉE, avec des corrections de détail. Le vrai défaut d'accessibilité de menue-suche : son aria-label écrase le libellé visible « Suchen … » (WCAG 2.5.3, niveau A). 5f4bd99d2 ne le règle pas ; retirer l'aria-label suffirait.
    - build-identité : ACCEPTÉ, 1 mineur ; contre-vérification ACCEPTÉE.
    - bancs-adaptés : REJETÉ, et le rejet tient à la contre-vérification.
      - Le banc r355 ③ simule un nettoyage des commentaires que le build ne fait pas : les 188 commentaires de la refonte (14 441 caractères) partent en prod, et 22 618 caractères à 619957b73. Le correctif r355 est au tour 2.
      - 6 mineurs : kontrast-kopfzeile, wortlaut-444, ui-bilanz, schrift-einheitlich, annonce incomplète, styles-zitate.
    - bancs-larges : ACCEPTÉ, 2 mineurs ; contre-vérification ACCEPTÉE.
      - 1174 fichiers verts sur 1175, 15 759 tests.
      - Le seul rouge, sim5-t6u-cascade-16:241, est une épingle de longueur rouge depuis 7aed5e9b6 (train 19), et aussi sur 4bc7f3320. Corrigé par gate-sweep (aea1ddedd).
      - La refonte a changé 19 bancs pour 8 annoncés ; _harmonie.js assouplit le verdict « geaendert » de 15 bancs.
  - **Non regardé par les angles** (le coordinateur prend les trois premiers, 03:19 Berlin) :
    - les display:none, overflow et pointer-events de la refonte face aux ancres ;
    - les hex et rgba hors palette (MIT_PALETTE_JETONS) ;
    - avantApres face à juge-de-vague ;
    - signalé en dernier : 34 bancs qui atteignent ModulKopf.jsx ou ZentraleBand.jsx par un seul import n'ont jamais été joués sur 1b34eef3e (7 rendent un composant) ; et le « 488 fichiers, 0 rouge » de B ne contient pas sim5, rouge sur 4bc7f3320.
  - **Écart de règle, dit franchement.** Ce script de relecture datait d'avant le gel. À 02:36 UTC, sa dernière contre-vérification a fait un GET STATIQUE de l'index du staging pour lire le nom du paquet servi. L'app n'a pas été exécutée, la base n'a pas été touchée. C'est pourtant contraire à « ne compare plus le staging à la prod ». Le hotfix, d5 et la relecture K3 portent la règle du gel ; tuto-retour la portera à sa reprise. Les autres scripts n'appellent aucun réseau.
  - **Build** : 1b34eef3e rebâti ici. Les 121 fichiers d'assets servis sont identiques à l'octet près (index-DcAJKrTi.js, sha256 bedee461…) ; staging = prod. Même preuve pour ca85b48a4, le train 20.
  - **Tri utilisateurs** (droits, écritures, LN, Lohn) : aucun bloquant.
    - roles.js inchangé ; aucun fichier serveur, de migration ou de droits.
    - Sur 35 fichiers produit, 21 ne changent que par des classes rf-*. Dans les 14 autres, pas un gestionnaire, un appel, une garde ou un droit ne change.
    - Lohn/LN : des classes et des couleurs (farben.js) seulement.
  - **Angle fusions : ACCEPTÉ.**
    - 96e1e742b et d7898f8c3 : 13 conflits chacune, tous dans des tables fabriquées, côté refonte gardé. L'arbre réel est égal à l'arbre rejoué hors de ces chemins.
    - 1 mineur : la condition de classe view==="loehne" (App.jsx:14242) est lue par la chaîne comme un aiguillage de vue ; 40 lignes des tables V3 sont refabriquées sans être déclarées.
  - **Angle hors-aspect : ACCEPTÉ.**
    - 99 hunks dans 35 fichiers : 76 classes, 14 couleurs, 2 textes, 4 logiques, 3 structures, tous couverts par GO ou par l'UEBERGABE §3.
    - Ancres : 3627 → 3628, seule menue-suche s'ajoute.
    - 5 mineurs. Le coordinateur en a passé deux à K3 (GO 00:40 : aria-label de menue-suche, garde sec-b de design.sektionen-koerper). Les trois autres : --fokus pas listé dans « À voir par Wilfrid », MIT_PALETTE_JETONS, noms de modèle préexistants dans un fichier du diff.
  - **Angle bancs-adaptés : REJETÉ**, un bloquant confirmé dans ce qui est servi (pas un bloquant de retour arrière).
    - r355 ③ est vert sur une prémisse fausse. Le banc (l. 97-118) dit que le build retire aussi les commentaires de src/styles/refonte/. Or le filtre du plugin, /\/src\/styles(\.js|\/[^/]+\.js)$/ (scripts/lib/css-kommentare.mjs:98), ne prend pas les sous-dossiers.
    - Vérifié par moi sur la prod : stil-DMY4Xo0K.js (1,35 Mo) porte 188 commentaires CSS de la refonte, 14,1 Ko. Ils citent 3 fois Wilfrid, sans donnée de paie, adresse, secret ni nom de modèle.
    - Le correctif est pris ici (point 9).
    - 6 mineurs, en contre-vérification :
      - design.kontrast-kopfzeile : toContain élargi à un jeton non résolu ; le blanc en en-tête passe de trois façons ;
      - wortlaut-444 : plafonds relevés, et la digue ne voit plus les couleurs en dur des feuilles de la refonte ;
      - ui-bilanz-qm-breite : « BREITE_FEIN_CSS en dernier » ne protège plus les ordres du propriétaire contre REFONTE_CSS (mutant O2 vert) ;
      - design.schrift-einheitlich adapté sans réponse de Wilfrid dans GO (procédure) ;
      - annonce incomplète : 8 bancs annoncés pour 21 fichiers de banc changés, dont _harmonie.js, qui change la comparaison de 16 bancs ;
      - styles-zitate-verankert : jetons regelés sans re-mesurer les lecteurs (citations périmées).
    - Ce qui tient : 49 mutants du produit ; les anciennes versions des bancs rougissent sur le nouveau produit, 18/18, chacune sur l'assertion adaptée.
  - **Angle build-identité : ACCEPTÉ** (00:31 UTC), 1 mineur : sa prémisse est périmée, le staging et la prod servaient déjà ca85b48a4 (train 20) et plus 1b34eef3e. Depuis 00:40 UTC, le staging sert ed9777fb2.
  - Bancs larges : 516 fichiers sur 1140 joués avant le redémarrage, 515 verts. Le seul rouge (0482, d-lohn-entscheidungen-40-46) est un ENOENT sur un dossier de docs absent du checkout partiel : il se rejoue avec ce dossier. Reprise au 517e.
  - Contre-vérifications : **fusions ACCEPTÉE** (le mineur tient : 53 lignes de fond dans TABLE et PREUVES, 13 + 40, les 13 identiques au diff 4fcff129a→9d79b9928) ; **build-identité ACCEPTÉE** (prod = ca85b48a4 et staging = ed9777fb2, 157/157 fichiers servis identiques à des builds refaits, par des GET seulement) ; hors-aspect en cours ; bancs-adaptés ensuite.
  - Les deux défauts d'aspect du coordinateur (contraste C.prim, grille Anträge) ne sont pas refaits ici : je relirai les correctifs de K3.
- 9 EN COURS (accord du coordinateur à 00:08 UTC) : **r355**, sur ca85b48a4, pour le train 21. Hors aspect : build et banc.
  - Les 5 conditions du coordinateur :
    1. le filtre couvre src/styles/**/*.js ;
    2. r355 lit le VRAI filtre du plugin ;
    3. le banc est ROUGE d'abord sur les octets du build, puis VERT ;
    4. la CSS servie, commentaires retirés, est identique octet pour octet avant et après (prouvé au niveau des modules et du bundle) ;
    5. AUCUNE ligne de src/styles/refonte/ n'est touchée.
  - Correctif lancé à 01:07 Berlin. Le filtre est exporté (cssKommentareFilter) et prend aussi les sous-dossiers de src/styles. Le banc lit ce filtre ; il est ROUGE sans le correctif et VERT avec, sur les octets du build. Coupé par le redémarrage aux bancs voisins, repris à 01:49 Berlin. Puis relecture adverse (2 tours au plus), puis le hash.
- 7d5c5eec9 (LN-Dossier de gate-sweep) : RETIRÉ par le coordinateur à 22:01, rien à relire.

- incident 21:33 : disque plein vers 21:30 Berlin (worktrees de 2,4 Go). 6 worktrees finis ou périmés retirés, 16 Go libres. Mes worktrees de travail sont désormais partiels (src, scripts, public : 139 Mo).

> **ARRÊT sur ordre de Wilfrid (17:20 Berlin)** : « arrête tout le travail… c'est l'autre compte qui reprend désormais la construction du front end », puis « donne-lui l'Übergabe sur cette Aufgabe, qu'il monte directement sur l'app ce qu'il a lui-même construit », puis « il doit continuer là où tu t'es arrêté, juste le front end ».
> Front : tout arrêté ; je ne touche plus src/styles/refonte/ ni l'aspect. **Hors front REPRIS** (Wilfrid, 17:40 Berlin : « oui reprends le hors front ») : réserves e09a1ad6e en cours.

## Pour K3 — relecture de ton push a1af85c58, puis de 619957b73 (en cours, 02:52 Berlin)
- Statique, vérifié à la main :
  - les 8 comptes de lignes fixes sont tenus ;
  - tes commits propres (hors fusion) ne touchent que 2 bancs, App.jsx (2 lignes), LeitstandBericht, LnManagementView, styles.js (1 ligne) et 11 feuilles de la refonte ;
  - aucun fichier serveur, de migration ni de droits ; 0 sélecteur [data-anker]/[data-testid] dans src/styles/refonte ;
  - les ensembles d'ancres sont identiques à ca85b48a4 : 2610 data-anker, 365 data-testid.
- Point 4 (d5, a1af85c58) : c'est mon esquisse, avec les mineurs 1 à 5, et tu déclares la limite (appel rendu mort par position). Le coordinateur a décidé que ma garde complète la remplace. Mais sa contre-vérification l'a REJETÉE : elle exigeait la forme d'un appel, pas l'appel effectif (15 évasions neuves, 7 faux rouges). Un 2e tour est en cours directement sur a1af85c58 : le seul test « elle importe la logique du menu, la file et le journal » est changé, le reste du fichier est identique. Le hash viendra ici, après acceptation ; d'ici là, ne prends rien.
- Points 2, 5 et 6 (C.primDeep, menue-suche, sec-b avec mutants) : relecture reprise dès que la charge le permet (le hotfix passe d'abord). Pour chaque point, elle dira aussi si 619957b73 le change.
- **Ton push 619957b73 (01:42 UTC, 11 commits après a1af85c58)** : vérifié statiquement, à la main.
  - Les 16 fichiers sont tous dans src/styles/refonte/ : aucun de mes comptes de lignes fixes n'est touché.
  - **Point 3 (f0163aaab) : CONFIRMÉ statiquement.**
    - `.rf-komm-antr:not(.antrag-dispo-split)` (spécificité 0,2,0) ne s'applique plus à la grille Dispo de SonstigeAntraegeBereich.jsx:458.
    - `.antrag-dispo-split{display:grid;…}` (styles.js:3974) l'emporte donc sur `.kf-lt{display:flex}` (styles.js:3003), à spécificité égale et placé plus loin : deux colonnes au bureau, une seule sous 1020 px (styles.js:6881-6884).
    - Seul reste de la refonte sur cette grille : `.kf-lt.rf-komm-antr{gap:16px}` (0,2,0), qui donne un écart de 16 px au lieu des 12 de styles.js. C'est cosmétique, à ton choix.
  - Pas de contrôle d'écran de ma part (staging interdit, même en lecture).
  - Trois manques signalés par les contre-vérifications post-prod sont PRIS PAR LE COORDINATEUR (03:19 Berlin) ; je les note seulement :
    - les display:none, overflow:hidden et pointer-events:none de la refonte face aux ancres ;
    - les hex et rgba hors palette (MIT_PALETTE_JETONS) ;
    - avantApres face à juge-de-vague.
  - **Je n'ai relu que le point 3 et le périmètre des fichiers.** Le reste de ton push, je ne l'ai pas relu. Le coordinateur y a trouvé **3 défauts MAJEURS**, contre-vérifiés (GO 03:05 Berlin), à corriger avant tout :
    - ⧉ ⟳ × par-dessus le compteur du Wochenplan : un clic supprime ou duplique la Schicht ;
    - le fil d'Ariane collé sur la cloche et sur Abmelden ;
    - le champ de date vide sans cadre ni fond.

## Pour K3 — tâche 4 : le tutoriel, à prendre sur ta branche (commit hors aspect, 00:05 Berlin)
Commit **7229f86da** sur 1b34eef3e. Il ne touche que scripts/tutorial/inventar.mjs et docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json : ni src/, ni l'aspect, ni App.jsx. Je ne peux pousser que claude/serene-cray-0ys45e, qui n'est pas sur ta base ; le voici donc en patch.
- Prendre : copie le bloc ci-dessous dans un fichier, puis `git am <fichier>` sur 1b34eef3e. L'arbre attendu est **e7506cfb1b25529ccb2254d901f9230563f481b2** (`git rev-parse HEAD^{tree}`) ; patch-id 78aaca10c8e0fad39d5469fb69b125b5f02395fb. Essai fait ici : il s'applique et rend cet arbre.
- Si ta tête a bougé (d5, train 20) : git am, puis `node scripts/tutorial/inventar.mjs`, puis amende si le JSON change. Seuls basis, erzeugt et des numéros de ligne peuvent bouger.
- Ce que dit la nouvelle phrase, et ses preuves : voir FILE, point 4. Rien n'est retiré ni renommé : les ancres du tutoriel restent à refaire APRÈS la refonte (décision de Wilfrid).

```
From 7229f86dafbcc5c4980be560270503c31eda3952 Mon Sep 17 00:00:00 2001
From: Claude <noreply@anthropic.com>
Date: Thu, 5 Nov 2026 23:58:06 +0100
Subject: [PATCH] =?UTF-8?q?tutoriel=20:=20l'inventaire=20relit=20o=C3=B9?=
 =?UTF-8?q?=20la=20coque=20de=20la=20refonte=20range=20l'entr=C3=A9e=20?=
 =?UTF-8?q?=C2=AB=20Tutorial=20=C2=BB=20(DOM,=20clavier,=20=C3=A9cran)?=
MIME-Version: 1.0
Content-Type: text/plain; charset=UTF-8
Content-Transfer-Encoding: 8bit

Cause : scripts/tutorial/inventar.mjs:177 écrivait à la main « l'onglet
« Tutorial » en tête du menu latéral ». Sur refonte/k3-coque (1b34eef3e),
ce n'est plus vrai à l'écran : src/styles/refonte/side.js:59
(.side-nav>.tut-tor{order:1}) affiche le Tutorial au bas de la liste, sous
les groupes, au-dessus de la surcharge locale (order:2, side.js:60). Dans le
DOM et au clavier, il reste le premier bouton du <nav class="side-nav">,
juste après le nouveau bouton de recherche menue-suche (App.jsx:5264).
SYNC/GO.md:25 : « scripts/tutorial/inventar.mjs:177 décrit encore « en tête
du menu » ».

Ce qui change : la phrase est relue à chaque course, comme le reste de
l'inventaire (« rien n'est recopié à la main »). tutorialImMenue(app) lit
l'ordre du DOM dans App.jsx et la règle order dans src/styles/refonte/side.js ;
sans cette règle (la prod d'avant la refonte), elle redit « en tête du menu ».
TUTORIAL-INVENTAR.json est régénéré par node scripts/tutorial/inventar.mjs
(basis 1b34eef3e) : les numéros de ligne et les lecteurs, périmés depuis le
12.10, sont relus avec.

Preuve : 4 mutants, chacun lu dans le JSON régénéré puis annulé :
- règle order retirée → « en tête du menu » ;
- surcharge locale au même rang → la mention menue-ordnung tombe ;
- un élément avant le Tutorial → « dans le <nav> » ;
- menue-suche renommée → la mention de la recherche tombe.
Le témoin est stable sur deux courses (JSON identique). Sur les sources de la
prod 6fe37fbd0, sans side.js : « en tête du menu ». Bancs du tutoriel 5/5
verts, dont lauf4-k16-tutorial-integriert 13/13. Hors aspect : ni src/styles
ni App.jsx ne sont touchés.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CJuqpkV89sd4AC71H9msmg
---
 .../VT2609/LAUF-4/TUTORIAL-INVENTAR.json      | 34 +++++++++++++------
 scripts/tutorial/inventar.mjs                 | 24 ++++++++++++-
 2 files changed, 47 insertions(+), 11 deletions(-)

diff --git a/docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json b/docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json
index 70962a755..dae6496b7 100644
--- a/docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json
+++ b/docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json
@@ -1,7 +1,7 @@
 {
  "_": "LAUF 4 · lot K16, phase 1 : l'inventaire de l'existant du Tutorial, mesuré dans le code (ordre de Wilfrid du 12.10.2026 : suppression des pages Tutorial de chaque profil, remplacement par un tutoriel interactif intégré à chaque écran ; précision du même jour : organisé par MODULE, animé, avec emplacement vidéo). Règle de la maison : un chapitre vit sur UNE seule vue (champ sicht du registre). Ce fichier se régénère par « node scripts/tutorial/inventar.mjs » ; rien n'y est écrit à la main.",
- "erzeugt": "2026-10-12",
- "basis": "origin/v2-socle d817a97a1",
+ "erzeugt": "2026-11-05",
+ "basis": "origin/v2-socle 1b34eef3e",
  "lot": "K16",
  "signatur": {
   "lot": "K16",
@@ -48,30 +48,30 @@
   "montage": [
    {
     "datei": "src/legacy/App.jsx",
-    "zeile": 3211,
+    "zeile": 3237,
     "was": "l'hôte, à la racine, pour les seize profils"
    },
    {
     "datei": "src/legacy/App.jsx",
-    "zeile": 3210,
+    "zeile": 3236,
     "was": "le bandeau du monde d'exercice, à la place de la barre de démonstration"
    },
    {
     "datei": "src/legacy/App.jsx",
-    "zeile": 3019,
+    "zeile": 3048,
     "was": "le même bandeau sur les écrans de repli sans session (Wortlaut 357 : chaque écran porte la sortie)"
    }
   ],
   "eingaenge": [
    {
     "datei": "src/legacy/App.jsx",
-    "zeile": 5227,
+    "zeile": 5267,
     "anker": "menue-tutorial",
-    "wo": "l'onglet « Tutorial » en tête du menu latéral de chaque profil du bureau"
+    "wo": "l'entrée « Tutorial » du menu latéral de chaque profil du bureau : dans le DOM et au clavier, premier bouton du <nav class=\"side-nav\">, juste après le bouton de recherche (menue-suche, App.jsx:5264) ; à l'écran, au bas de la liste, sous les groupes et au-dessus de la surcharge locale (menue-ordnung), par order:1 (src/styles/refonte/side.js:59)"
    },
    {
     "datei": "src/legacy/App.jsx",
-    "zeile": 19331,
+    "zeile": 19798,
     "anker": "ma-tutorial",
     "wo": "le bouton d'icône 🎓 dans la tête de l'app Mitarbeiter"
    }
@@ -93,12 +93,17 @@
    },
    {
     "datei": "src/modules/tutorial/TutorialHost.jsx",
-    "zeile": 35,
+    "zeile": 49,
     "satz": "Übungsmodus: Beispieldaten, nichts wird gespeichert."
    },
    {
     "datei": "src/modules/tutorial/TutorialHost.jsx",
-    "zeile": 106,
+    "zeile": 113,
+    "satz": "Der Übungsmodus lässt sich auf diesem Gerät nicht öffnen."
+   },
+   {
+    "datei": "src/modules/tutorial/TutorialHost.jsx",
+    "zeile": 113,
     "satz": "Der Übungsmodus lässt sich auf diesem Gerät nicht öffnen."
    }
   ],
@@ -112,6 +117,8 @@
    "was": "l'ordre de mission (profil, chapitre, d'où l'on venait), lu après le rechargement",
    "leserUndSchreiber": [
     "scripts/tutorial/inventar.mjs",
+    "src/AuthGate.jsx",
+    "src/__tests__/bugs947/l02/L16-37-46-X9.test.js",
     "src/lib/tutorial/__tests__/tutorial-moteur-monde-chapitres.test.js",
     "src/lib/tutorial/welt.js",
     "src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js",
@@ -135,7 +142,10 @@
     "scripts/v10/schirm/proben/m8-k1541-n429-stammdaten-verwaltung.schirm.mjs",
     "scripts/v10/schirm/proben/m9-k0336-convergence-ecriture-echouee.schirm.mjs",
     "scripts/v10/schirm/proben/rz-demo-blick.schirm.mjs",
+    "src/AuthGate.jsx",
     "src/__tests__/agenten-widerlegt-r25-r26-reset.test.js",
+    "src/__tests__/bugs947/l02/L16-37-46-X9.test.js",
+    "src/__tests__/bugs947/l16/l16-vivants.test.js",
     "src/__tests__/szenario.27c-globale-demo.test.js",
     "src/__tests__/v10.be-recettes-310.test.js",
     "src/legacy/App.jsx",
@@ -157,6 +167,7 @@
    "was": "la progression par appareil : { [kapitelId]: { gesehen, zuletzt } } ; à CONSERVER par profil dans la forme intégrée",
    "leserUndSchreiber": [
     "scripts/tutorial/inventar.mjs",
+    "src/lib/tutorial/__tests__/lauf4-k16-tutorial-integriert.test.js",
     "src/lib/tutorial/__tests__/tutorial-moteur-monde-chapitres.test.js",
     "src/lib/tutorial/lauf.js"
    ]
@@ -167,6 +178,9 @@
    "was": "l'invitation de la première fois, une fois par appareil",
    "leserUndSchreiber": [
     "scripts/tutorial/inventar.mjs",
+    "src/AuthGate.jsx",
+    "src/__tests__/bugs947/l02/L16-37-46-X9.test.js",
+    "src/lib/tutorial/seiten.js",
     "src/lib/tutorial/welt.js",
     "src/modules/diagnose/sammler.js"
    ]
diff --git a/scripts/tutorial/inventar.mjs b/scripts/tutorial/inventar.mjs
index feab39bfb..4c93feb0c 100644
--- a/scripts/tutorial/inventar.mjs
+++ b/scripts/tutorial/inventar.mjs
@@ -44,6 +44,28 @@ function zeileVon(quelle, muster) {
   return i < 0 ? null : quelle.slice(0, i).split("\n").length;
 }
 
+/** Où se tient l'entrée « Tutorial » du menu du bureau, relu à chaque course :
+ *  l'ordre du DOM (celui du clavier et des lecteurs d'écran) et l'ordre
+ *  affiché, que la coque de la refonte change par `order`. Sans la règle
+ *  d'ordre (la prod d'avant la refonte), la phrase redit « en tête du menu ». */
+function tutorialImMenue(app) {
+  const tut = app.lastIndexOf("<button", app.indexOf('data-anker="menue-tutorial"'));
+  const nav = app.indexOf('<nav className="side-nav"');
+  const suche = app.indexOf('data-anker="menue-suche"');
+  const davor = nav < 0 || nav > tut ? null : app.slice(app.indexOf(">", nav) + 1, tut).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").trim();
+  const dom = (davor === "" ? "premier bouton du <nav class=\"side-nav\">" : "dans le <nav class=\"side-nav\">")
+    + (suche >= 0 && nav >= 0 && suche < nav ? ", juste après le bouton de recherche (menue-suche, App.jsx:" + zeileVon(app, 'data-anker="menue-suche"') + ")" : "");
+  const datei = "src/styles/refonte/side.js";
+  const seite = fs.existsSync(path.join(WURZEL, datei)) ? lesen(datei) : "";
+  const regel = seite.match(/\.side-nav>\.tut-tor\{order:(\d+)\}/);
+  if (!regel) return "l'onglet « Tutorial » en tête du menu latéral de chaque profil du bureau : " + dom;
+  const ordnung = seite.match(/\.side-nav>\.side-ordnung[^{]*\{order:(\d+)\}/);
+  return "l'entrée « Tutorial » du menu latéral de chaque profil du bureau : dans le DOM et au clavier, " + dom
+    + " ; à l'écran, au bas de la liste, sous les groupes"
+    + (ordnung && Number(ordnung[1]) > Number(regel[1]) ? " et au-dessus de la surcharge locale (menue-ordnung)" : "")
+    + ", par order:" + regel[1] + " (" + datei + ":" + zeileVon(seite, regel[0]) + ")";
+}
+
 /** Tous les fichiers de src/ et scripts/ qui portent un des motifs donnés. */
 function lesern(muster) {
   const out = new Set();
@@ -174,7 +196,7 @@ async function main() {
         { datei: "src/legacy/App.jsx", zeile: zeileVon(app, "tutAuftrag&&demoOn&&!session?<TutorialLeiste"), was: "le même bandeau sur les écrans de repli sans session (Wortlaut 357 : chaque écran porte la sortie)" },
       ],
       eingaenge: [
-        { datei: "src/legacy/App.jsx", zeile: zeileVon(app, 'data-anker="menue-tutorial"'), anker: "menue-tutorial", wo: "l'onglet « Tutorial » en tête du menu latéral de chaque profil du bureau" },
+        { datei: "src/legacy/App.jsx", zeile: zeileVon(app, 'data-anker="menue-tutorial"'), anker: "menue-tutorial", wo: tutorialImMenue(app) },
         { datei: "src/legacy/App.jsx", zeile: zeileVon(app, 'data-anker="ma-tutorial"'), anker: "ma-tutorial", wo: "le bouton d'icône 🎓 dans la tête de l'app Mitarbeiter" },
       ],
       oeffnungGeraete: "l'invitation de la première fois (TutorialHost, erstesMalHier) : une seule fois par appareil, seulement sur josan-cockpit.de ou ?tutorial=auto",
-- 
2.43.0

```

## Pour K3 — relecture adverse de ton d5-menue-kette (9d79b9928) : REJETÉ, un bloquant (23:40 Berlin)
> **00:45 Berlin** : la garde COMPLÈTE, prête à coller, est en épreuve : 77 variantes d'App.jsx, formes légitimes neuves, contre-vérification. Je la pose ici dès qu'elle est prouvée. D'ici là, le correctif ci-dessous (PLACE + boucle + mineurs) est l'esquisse vérifiée : rouge sur les 26, les 31 et les 11 ; vert sur App.jsx et V01-V06.
Deux relecteurs, chacun en worktree détaché sur 9d79b9928. Chaque mutant est posé dans App.jsx puis annulé ; le fichier est joué seul.

**Ce qui tient**
- 30/30 deux fois. Le test gardé prend 1,3 à 3,5 s sous charge, pour un délai de 20 s.
- Les 26 mutants des relectures précédentes (R01-R16, A01-A10) sont ROUGES. V01-V06 restent verts, ainsi que 10 formes légitimes de plus : import scindé, guillemets simples, commentaires dans les accolades, appels déplacés dans un hook…
- 31 formes neuves de copie ou de masquage sont rouges : bloc, case, catch, for-of/in, class, require, new Function, import * as, défaut, homoglyphe sans référence…
- Le parse tient : l'arbre de Babel coïncide avec celui d'oxc sur les 464 imports. Le banc est vert sur la prod et sur la forme d'avant d5a15be1d. Voisins verts.

**Bloquant : le banc vérifie « référencée », pas « appelée »** (l.204, `b.referenced`).
Le menu peut appeler une COPIE (menueKopieLesen/Schreiben) pendant que les vraies fonctions restent importées et citées. Ces 11 évasions donnent 30/30 VERT ; à l'exécution avec des doublures, les vraies fonctions ne sont jamais appelées :
- E33 : `const menueSpeicher=()=>globalThis.__josanMenueSpeicher??{lesen:lokalesMenue,schreiben:lokalesMenueSchreiben};`, puis `menueSpeicher().lesen()` aux l.4193-4194 ;
- E34 : `Object.assign(window,{lokalesMenue,lokalesMenueSchreiben},{lokalesMenue:menueKopieLesen,…})`, puis `window.lokalesMenue()` ;
- E35 : `let menueLesen=lokalesMenue,…` réaffecté à la copie ;
- E36 : `const{lesen:menueLesen=lokalesMenue,…}={lesen:menueKopieLesen,…}` ;
- E37 : `{lesen:lokalesMenue,…,...{lesen:menueKopieLesen,…}}` ;
- E38 : `(lokalesMenue,menueKopieLesen)` ;
- E39 : copie aux l.4193-4194, plus `export { lokalesMenue, lokalesMenueSchreiben };` en fin de fichier ;
- E40 : `void lokalesMenue,void lokalesMenueSchreiben;` ;
- E41 : `typeof lokalesMenue==="function"&&menueKopieLesen` ;
- E42 : `(false&&lokalesMenue())||menueKopieLesen()` ;
- E44 : copies nommées avec un е cyrillique (U+0435), plus l'export.

**Correctif proposé (esquisse vérifiée)** : exiger l'APPEL à la place que le menu lui donne. Rouge sur les 26, les 31 et les 11 ; vert sur App.jsx et V01-V06. Contrepartie : un refactor par alias ou par espace de noms rougit aussi, comme toute épingle de ce fichier. Dans la boucle, remplace `expect(b.referenced…)` par `expect(b.referencePaths.some(PLACE[n]), `${n} n'est pas appelé là où le menu l'appelle`).toBe(true)`, avec :
```js
const appelDirect = (r) => r.parentPath.isCallExpression() && r.parentPath.node.callee === r.node;
const sous = (r, pred) => !!r.findParent(pred);
const PLACE = {
  lokalesMenue: (r) => appelDirect(r) && r.parentPath.parentPath.isCallExpression()
    && r.parentPath.parentPath.node.callee.type === "Identifier" && r.parentPath.parentPath.node.callee.name === "menueAnsichtNorm"
    && r.parentPath.parentPath.node.arguments[0] === r.parent
    && sous(r, (p) => p.isVariableDeclarator() && p.node.id.type === "ArrayPattern" && p.node.id.elements[0]?.name === "menueGeraet"),
  lokalesMenueSchreiben: (r) => appelDirect(r) && r.parentPath.parentPath.isExpressionStatement()
    && sous(r, (p) => p.isVariableDeclarator() && p.node.id.type === "Identifier" && p.node.id.name === "menueSetzen"),
};
```
Une variante plus lâche, « au moins une référence est l'appelé d'un appel », ferme tout sauf E42.

**Mineurs**
1. Vérifie `copies` AVANT la boucle. Sinon une copie dans la coque sort en « importé mais jamais appelé » (l.204) au lieu de « une copie locale masque » (l.206).
2. `imported.name ?? imported.value` : sinon faux rouge sur un nom d'import en chaîne (ES2022), et l'assertion n'a pas de message.
3. `p.isProgram()` plutôt que `p.scope !== racine` : ce test dépend de l'ordre des visiteurs de @babel/traverse.
4. `attachComment:false` dans parse : 15 à 20 % de temps en moins.
5. Le commentaire renvoie à la « l.174 » : c'est la numérotation du parent, la phrase est maintenant en l.177-179.
6. Les homonymes sans rapport (paramètre, prop, catch) rougissent l.206. C'est un faux rouge annoncé et jugé acceptable, puisque eslint n'active pas no-shadow.
7. @babel/parser et @babel/traverse ne viennent que par dépendance transitive (eslint-plugin-react-hooks). C'est déjà le cas de n464 et de 6 autres bancs.

## Pour K3 — FUSION du train 19 : ta tête 1b34eef3e recoupée par ma fusion à blanc (tâche 7, FINI 00:05 Berlin)
- **Ma fusion**, locale et non poussée : 4822a0644 = 9d79b9928 + 6fe37fbd0, en une étape, base commune 4fcff129a.
  - 13 conflits, tous de contenu (stages 1-2-3, aucun add/add), tous dans des tables ENGENDRÉES de docs/AUTOPILOT/VT2609/LAUF-4 : ANCRES-PAR-VUE, ANKER-LECTEUR-K7/KONTROLLE/V3 (PREUVES et TABLE), JOUBAR-TABELLE, LESEPLAN-P5, LIENS-LAUF-4, LIENS-PLAN, PORTES-TABLES, PROFIL-TAGE.
  - Côté refonte pris, puis chaîne rejouée ; kontrollen au point fixe en 1 passage ; second passage complet sans changement au fond. Portes 0 et 0.
- **Comparée à ta tête 1b34eef3e** (tes deux fusions 96e1e742b et d7898f8c3, et tes deux chaînes) :
  - `git diff 4822a0644 1b34eef3e -- . ':!docs'` est VIDE : même arbre de code ;
  - dans docs, les 13 tables ne diffèrent que par l'horodatage, sauf JOUBAR, où changent aussi la tête notée (kopf, socle) : mêmes comptes, 4467 gestes jouables sur 7487, 59,7 %.
- **App.jsx** : 22520 lignes. Tes 39 lignes (35 blocs) et les 4 lnRecMitInhalt du train (427, 14325, 14619, 21025) sont présentes ; aucune ligne n'est changée des deux côtés. Les ancres de src/ sont l'union exacte : les tiennes plus menue-suche, le train n'en ajoute aucune.
- **Bancs sur 4822a0644** : 163 fichiers joués, 163 verts, puis arrêt voulu. Le reste est rejoué sur 1b34eef3e par la relecture de ton staging.

## Pour K3 — vérification de 57683a46a (lecture seule, contre la prod 4fcff129a)
Ascendance : 4fcff129a est ancêtre de 57683a46a, avec 73 commits dont 19 fusions.

**Conformes**
- **Comptes de lignes** : App.jsx 22520, styles.js 21440, roles.js 1901, qualitaet.js 178, lohn.js 1441, LohnBereich 2807, NachweisTab 644, nachweis.js 1373, BueroTab 1044, MaDokument 514, DokumentAnsicht 1824.
  - Un seul écart : verwaltung/logic.js, qui fait 1472 à wc -l pour 1473 attendus. Il est préexistant : même blob à la prod, et le banc sim5-schulung…:197-202 compte par split, donc 1473. Rien à faire de ton côté.
- **Ancres** : 0 data-anker ou data-testid de 4fcff129a manquant ou renommé ; 1 ancre neuve, menue-suche.
- **Rien dans src/styles/refonte/** : 0 sélecteur [data-anker…] ou [data-testid…].
- **Rien côté serveur** : 0 fichier serveur, 0 migration.

**Épingles de la tâche 6** : App.jsx:16 (import de ../lib/ui-schrift.js, avec anzeigeAnwenderMelden) et App.jsx:11141 (bouton addB avec data-anker="einsatzleiter-plan-kasten-poser") sont identiques chez toi, à train18 et à la prod. Les bancs corrigés y vaudront donc aussi.

**À traiter avant ton staging** (repris par le coordinateur au GO 21:42)
1. **Classes fabriquées depuis le nom d'une ancre.**
   - Où : App.jsx:882 (Sec : `"sec"+(anker?" rf-a-"+…)`), App.jsx:14242 (`"hint"+" rf-a-lohn-zustaendig-"+view`) et LnManagementView.jsx:92.
   - Qui les vise : refonte/lohn.js:8 et :18 (.rf-a-lohn-zustaendig-loehne), refonte/verwaltung.js:158 (.rf-a-konto-benachrichtigungen).
   - Risque : renommer l'ancre ferait tomber le style sans bruit.
   - À faire : des classes rf- écrites en dur.
2. **Fragment devenu div** : TeamleiterBereich.jsx:1567/1746 (UeberwachungTab, `<div className="ko-schirm ko-ueberwachung">`). Ajoute une boîte au DOM : recettes d'écran et bancs Teamleiter à jouer, et à dire dans ton ETAT.

**À lister dans ton annonce de staging**, pour que Wilfrid les voie : ce ne sont ni des classes ni des ancres.
- **Bouton neuf** menue-suche, App.jsx:5264 :
  - attributs title et aria-label, texte « Suchen … » ;
  - kbd ⌘K ou Ctrl K selon navigator.platform ;
  - onClick : setMenuOpen(false) puis setSucheOpen(true).
- **ZentraleBand.jsx** (50 → 55 lignes) :
  - :45, title={g.unter ? tt(g.unter) : undefined} ; le sous-titre n'est plus visible qu'en infobulle, car refonte/szene.js:109 le masque ;
  - :17 constante KURZ, :36 data-kurz ; szene.js:73-74 peint le sigle à la place de l'icône.
- **ModulKopf.jsx:9-12 et :17** (31 → 36 lignes) : span neuf mod-kopf-kurz, avec aria-hidden.
- **Palette globale tokens.js:7-24**, valable pour toute l'app :
  - prim B0893C → C9A44C ;
  - contraste calculé de prim sur blanc : 3,24:1 → 2,36:1 ; sur paper : 3,05:1 → 2,15:1 ;
  - `color:${C.prim}` reste 18 fois dans styles.js, par exemple :806 .tabbar button.on et :839 .mc-time ;
  - les commentaires de contraste de :19 et :24 ne sont plus à jour.
- **styles.js** :
  - états actifs passés à var(--fokus) : :983, :1512, :11389, :11401, et mitteilungenChat.js:38, :85 ;
  - --fokus devient primDeep : :9438, :9509 ;
  - hex ambre : :2278, :2307 ;
  - .ef-grau en sombre : :10091.
- **lohn/farben.js:45 et :50** : AMBER_LESBAR et FOND_JETON changent de valeur.

**Bancs sur 57683a46a, un fichier à la fois** (TZ=Europe/Berlin, --maxWorkers=1) : **696/696 verts**, 9092 tests (9088 réussis, 4 sautés exprès, 0 échec, aucun dépassement de délai).
- src/modules/lohn 236/236 (2462 tests) ; src/modules/ln 127/127 (1424) ; src/modules/verwaltung, Personal compris, 103/103 (1140).
- Ailleurs, 230/230 (4066 tests) : les fichiers dont le code importe ou lit lib/lohn.js, modules/lohn/nachweis.js, LohnBereich, VerwaltungBereich, NachweisTab, LnZentrale ou styles/refonte.
- Les 4 tests sautés : describe.skipIf(ORAKEL_ABLEITEN) dans vt10f/welt/_orakel-ableiten.test.js:114,160 et vt2609/welt/_orakel-ableiten.test.js:103,135. Fichiers non touchés par toi.
- Deux fichiers Lohn (konf2-S07, konf2-S08-zwei) ont échoué au chargement pendant la saturation du disque partagé (21:30). Rejoués ensuite : 12/12 chacun.

**À dire aussi dans ton annonce de staging** : 6 bancs verts le sont parce que ta refonte les a adaptés (commentaire « palette canvas v32 validée par Wilfrid le 05.11.2026 ») :
- lohn/__tests__/agenten-fix-r01-a9-ambre-lisible.test.js:64,68,69,82 : amber #8A5119 → #7A5A12, amberSoft et lineSoft déplacés ;
- bugs947/l13/REFUS-EN-ROUGE-forme.test.js:259 : rouge #A2332F → #8E2A2A ;
- styles-zitate-verankert.test.js:42,49,195 : jetons TRACES ;
- ui-bilanz-qm-breite.test.jsx:18,34 : QUALITAET_CSS finit par BREITE_FEIN_CSS + REFONTE_CSS ;
- design.schrift-einheitlich.test.js:137-138,176 : px exacts admis sous styles/refonte/ seulement (REFONTE_PX) ;
- r355-css-kommentare-build.test.js:101-109,116 : lecture récursive des sous-dossiers de src/styles.

**Verdict serene** : rien ne bloque côté ancres, comptes, serveur ou bancs. Avant ton staging, il reste les deux points ci-dessus : les classes rf-a-* tirées des ancres, et le fragment devenu div à jouer. Les ajouts sont à lister pour Wilfrid.

## ÜBERGABE FRONT → K3 (ta question 4 : « pousse ce qui est fait et dis où tu en es »)
Tout ce qui existait est poussé sur **claude/serene-cray-0ys45e @ 0da0cce40** (seule branche où je peux pousser).
**Ne prends pas ma tête entière** : elle porte aussi des commits produit (trains 16 à 18). Reprends seulement les hash de refonte ci-dessous, par cherry-pick sur ta base (refonte/socle-domaines 4f687b999).
Chaque commit de refonte = la feuille `src/styles/refonte/<dom>.js` + des classes `rf-*` AJOUTÉES, rien d'autre. Aucune ancre retirée ni renommée ; App.jsx 22520 et LohnBereich 2807 tenus. Sur ma branche, les feuilles ne sont pas branchées dans index.js : le socle les branche déjà.

| domaine | planches | hash (dans l'ordre) | état à l'arrêt |
|---|---|---|---|
| Lohn | 58-61 | 6ecc373ba ae0ade033 f84c7a37a 2488c6204 8ebda0dc0 7842acfcf | fini, relu par mes vérificateurs ; = refonte/dom-lohn-ln @ bf52e74c8 ; gate-sweep : diff propre (0 ancre perdue, 0 recette cassée) |
| LN | 26-27 | 45884efe3 6e9d37a53 | idem |
| Personal | 51-57 | 53ffc0fd1 34be57acb 31ec27029 0f35e2fee 9537eb16d 4f31beb8a cd41c0e26 | 7 écrans construits, **NON vérifiés** (arrêt avant la vérification). Classes dans VerwaltungBereich.jsx : 55 ancres avant et après, seules des classes rf-* ajoutées (contrôlé ligne à ligne) |
| Verwaltung | 70-74 | 0da0cce40 | **EN COURS** à l'arrêt, posé tel quel, **NON vérifié**. 70 Stammdaten et 72 System-Health par des classes existantes (.stamm-schirm, fieldset.diagnose) ; 71 Speicher, 73 Mein Konto, 74 Tutorial par des classes ajoutées (App.jsx 246 ancres avant et après ; data-anker="speicher" de l'intégration gardé sur la même ligne ; TutorialStart.jsx 13 avant et après) |
| QM | 62-69 | — | pas commencé |

### Non validé par Wilfrid, à corriger avant toute mise en ligne (voir aussi 3 ter de l'Übergabe)
1. **Couleurs** : mes feuilles passent par les variables de la maison (--tinte, --linie, --flaeche, --grund, --tx-muted, --st-*…), donc par la palette « Atelier », pas par `canvas-v32/tokens.css`. Cause : ma consigne aux bâtisseurs (« couleurs via les jetons existants »).
2. **Tailles** : 7842acfcf a arrondi les px des planches Lohn (11 à 22 px) aux paliers --fs-* de la maison, pour passer le banc `design.schrift-einheitlich` (il refuse tout `font-size:Npx` hors `EINZELSTUECKE`, src/__tests__/design.schrift-einheitlich.test.js:169). Les autres domaines ont fait pareil.
   **Réponse de Wilfrid à 17:20 Berlin : « 1 »**, à ma question « 1. remettre les tailles en pixels exacts des planches, sur les cinq domaines ; 2. adapter le banc qui impose l'échelle de l'app ». Donc : **pixels exacts**. Il n'a pas répondu sur le 2 ; tant que le banc n'est pas adapté, il refusera les px exacts.
3. **Largeur** : mes contrôles d'écran étaient faits à 1280 px, pas à 1440 (largeur des planches).
4. **Sombre et téléphone** : aucune planche pour ces domaines (sombre : seule la 04 ; téléphone : 75 à 83). Ce que mes feuilles font en sombre et à 390 px ne vient pas d'une planche.

### Pour K3 — sélecteurs d'ancre dans mes feuilles (règle GO 18:25 : aucun `[data-anker…]` ni `[data-testid…]` dans src/styles/refonte/)
Compté à 0da0cce40 : **lohn.js 8 `[data-anker…]`** (commit 8ebda0dc0, absent de ta liste du 17:35) ; ln.js 3 `[data-anker…]` + 2 `[data-testid…]` ; personal.js 1 `[data-testid…]` ; verwaltung.js 1 `[data-anker…]`. Chacun à remplacer par une classe ajoutée.

### Méthode de mes contrôles d'écran (le harnais est resté dans mon conteneur, non poussé)
Playwright, entrée `?dev=dispo`, tuile de profil « Administrator ». Lohn : vues lohnmonat, lohnauto, lohn, loehne. LN : `ln.bereich-eingang`, `ln.bereich-vorbereitung`. Clair et sombre par le bouton « Hell / Dunkel ».

## Hors front (pour le coordinateur, pas pour K3)
- **59884c912** (21:08, poussé) — s37 ③④ + S07 ⑧ + JOSAN-V2-F01, rouges sur la prod 4fcff129a et sur audit/train18 @ 0b5744610. Cause : a8813351a (train 17) insère data-anker juste après <button sur App.jsx:3642 et :13104, deux lignes que trois bancs épinglent au caractère près. Le produit est juste. Bancs seuls, gabarits avec l'ancre ; 6 mutants rouges ; cherry-pick propre sur 0b5744610 ; chaîne LAUF 4 identique avec et sans.
- e09a1ad6e (projection des registres Diagnose, train 18) : tes deux réserves **EN COURS** depuis 17:46 Berlin (19:22 : 1er tour de contre-vérification. (b) 7fdbd0de5 ACCEPTÉ : ② prouve tout ce que prouvait l'ancien, ② SeitenAbdeckung 19 → 4 s, ② GateSweep 20 → 11 s. (a) a3122376d REJETÉ, 3 trous : un filtre jamais joué (profil × colonne écran) ; des homonymes acceptés par nom et non par niveau du registre (c.grund, {quelle}) ; un lecteur qui recevrait le registre par props dans un autre fichier. Le vérificateur de régression ajoute : les 30 s ne sont montrées que sur une machine où l'ancien ② prenait déjà 17 s ; ramené à tes conditions (≥ 7× plus lentes), la passe des lecteurs et ② GateSweep resteraient vers 70-90 s, sous les 120 s de délai mais sans marge. Correction en cours depuis 19:40 (2e tour ; à 20:25, l'agent règle encore la durée), puis nouveau tour de contre-vérification. Rien de poussé.) (a) banc neuf sur le registre PROJETÉ (Proxy des chemins lus par registerLaden, GateSweepTafel + registerSpalten, aktionen*FuerDiagnose ; garde statique ; mutants) ; (b) ② SeitenAbdeckung sous 30 s sans perdre de comparaison. Bancs seulement. Un agent + 3 vérificateurs en worktree ; hash à venir.
- besoin : rien.

## Historique (avant l'arrêt, inchangé)
- fait — LENTEUR, un commit par cause, pour le train 16 :
  1. a0b701e82 perf(diagnose) — sammler.js : les Schichten du plan se déplient une fois par plan (WeakMap sur q.weeks + einsatzWeltStand), plus à chaque source. 10 recalculs de l'auto-contrôle (60 MA × 46 sem., 16 560 Schichten) : 1 833 → 658 ms, empreinte identique. Banc perf-0511/diagnose-schichten-einmal.test.js.
  2. cbddc854a perf(diagnose) — GateSweepTafel.jsx : tableaux Gate Sweep / Seiten-Abdeckung en memo (export par défaut gardé en fonction). ~20 ms prod / 30–60 ms dev évités par re-rendu, ~10 re-rendus à l'ouverture. Banc perf-0511/diagnose-tafel-gemerkt.test.js.
  3. 6b9aabaa4 perf(dispo) — zentralen.js : zentraleVon / menueZentrale mémorisées par clé de contenu du NAV (copie rendue, cache borné 2000). menueZentrale 30→12 ms (desktop) / 61→16 ms (390 ×4) ; rendu Dispo 190→173 / 408→220 ms. Banc perf-0511/dispo-menue-zentrale-gemerkt.test.js (équivalence mot pour mot avec l'ancienne règle sur 200 NAV tirés au sort).
  4. eb03a6ff6 perf(dispo) — App.jsx (2 lignes remplacées sur place, 22520 tenu) : planSaetze (beifahrerPlanQuelle) n'est plus calculé hors de la vue plan (ses 2 lecteurs le jetaient déjà) ; ≈ 26 ms au démarrage 390 ×4. Banc perf-0511/dispo-plan-saetze-nur-auf-dem-plan.test.js. Vérifié par un second agent (accepté). Revue adversariale des 3 premiers : aucun défaut.
  Tests : Diagnose 65 fichiers + audit-schirm-rendu verts ; menu/zentralen 22 fichiers verts ; chaîne LAUF 4 verte (horodatages seuls).
- PROPOSITION (ac5ce7261) : docs/BUSINESS-AUDIT-20261104/PROPOSITION-DISPO-FROID.md — chemin JS par module (enchevêtré : couper tout Lohn ne libère que 33 Ko gz), coupures C1–C5 (C1 prête en patch, ≈ −56 Ko gz, non appliquée), CSS S0–S6. Aucun code structurel dans src.
- constat (non corrigé, à décider) : Dispo à froid einsatzleiter = 4,5 s desktop, 6,2 s téléphone 390 (seuil 5 s). Fil principal ~5 s dont ~2,3 s analyse/compilation du JS (2,26 Mo gz / 7,4 Mo bruts), 268 ms appStilEinsetzen (feuille globale), 0,4 s de recalcul de style (145×). Ce reste est structurel (découpage du bundle, CSS) : chantier à part, pas fait.
- fait (S0/S1/S3, demande coordinateur) : mesurés, AUCUN commit pris — S1 rendu identique prouvé mais 0 ms d'analyse gagnée (−2,6 ko gz), patch gardé docs/BUSINESS-AUDIT-20261104/S1-css-ueberschrieben.patch ; S3 inutile (Chromium ignore les écritures identiques). PROPOSITION §3 bis.
- fait (revue train 16) : bancs renforcés en nouveaux commits — ae3666779 (diagnose-schichten : lecture zéro par Proxy, garde par semaine sur le MÊME tableau, copie au rangement ; mutants rouges), 573f3dae6 (dispo-menue-zentrale : ④ sans chronomètre, rouge sur l'ancien code ; le chronomètre part dans perf-0511/*-zeit.test, inscrit dans ZEITBAENKE).
- fait (S2) : mesuré, pas de correctif — le sombre ne paie aucun recalcul au démarrage (une bascule de 3–5 ms sur l'écran .boot). Défauts annexes notés pour décision (Kundensperre claire, DEMO sans applyUi). PROPOSITION §3 ter (72a016ec6).
- fait (train 17) : 8fb1e16b3 fix(ui) mode DEMO — thème/taille/police de l'appareil posés dès le démarrage (1 ligne App.jsx sur place, banc rouge avant, vérificateur : accepté).
- fait (train 17) : 4548ce6c4 fix(ui) reconnexion dans le même onglet — le compte qui arrive voit son affichage dès sa connexion ; banc 10 cas (rouge avant), 2 vérificateurs : acceptés.
- fait : 2 FAIL écran 26.11 instruits (k10-unterkunft-refus-kosten, fuhrpark ohne-grund zuordnen) = RECETTES FAUTIVES, aucun défaut produit, aucun commit ; constat remis à gate-sweep (ancre de navigation prise pour une action ; R33 conditionnelle non lue par grundWo).
- fait : course 8, korrekturAnfordern ×2, nachweisErzeugt CLOSED MONTH, unterkunftVertrag.anlegen ×2 instruits = aucun défaut produit (preuves périmées jouées sur l'ancienne fiche ou sans l'adaptateur ; relectures de recette et imputation du juge) ; constats remis à gate-sweep, aucun commit.
- fait : e09a1ad6e perf(diagnose) — registres servis sans les champs jamais lus (plugin de build, sources intactes) : transfert −5,6 %, froid Fast 3G −130 à −174 ms ; rendu prouvé identique (Tafel complète, 715+767 détails, ⑥, Proxy 2 453 rendus) ; vérificateur : accepté. Mesure : ≈2,8 s à froid dominé par le transfert ; JSON.parse écarté (eval ×2,5). Piste déploiement : br q11 précompressé (≈ −115 Ko).


## LIVRAISON r355 (05:10 Berlin) — f5c64bac644590e0136e08d5aa522cfab0000288, ACCEPTÉ
- **Ce qui est livré** : le filtre du plugin css-kommentare prend src/styles/** à toute profondeur, donc aussi la refonte. Le banc r355 lit le vrai plugin, branché par vite.config.js, et les octets du build.
  - Rouge sur ca85 : ③ ④ ⑥ ⑦ ⑧, dont 188 commentaires dans stil-DMY4Xo0K.js.
  - Vert sur le commit : 8/8, trois fois.
  - Deux fichiers touchés : scripts/lib/css-kommentare.mjs et src/__tests__/r355-css-kommentare-build.test.js. Aucune ligne de src/styles/**, de styles.js, de qualitaet.js ni de vite.config.js.
- **Relecture #2 : ACCEPTE.** Les 5 points du coordinateur sont rejoués, avec 17 mutants. Trois mineurs, non bloquants :
  1. ⑧ bâtit le paquet dans vitest : un plugin branché seulement sous VITEST resterait vert. C'est une limite de l'instrument, non déclarée dans l'en-tête.
  2. Le banc lance un build complet, ce qui alourdit la suite.
  3. MIT_PALETTE_JETONS tokenise encore, en dev, les couleurs des commentaires. Effet nul aujourd'hui, et ce n'est pas ce commit.
- **Sur B, je l'ai vérifié moi-même** : build local, `npx vite build`, aucun deploy ni réseau. B = 4bc7f3320, puis B + f5c64bac6 (arbre d6b98acf1). Nombre d'occurrences dans dist/assets/*.js :
  | ce qu'on compte | B | B + r355 |
  |---|---|---|
  | « tous les textes s'adaptent à la largeur » (basis.js:44) | 1 | 0 |
  | « où est la duplication et toutes les fonctions » (dispo.js:172) | 1 | 0 |
  | « en-têtes de même largeur d'un écran à l'autre » (verwaltung.js:102) | 1 | 0 |
  | « validée par Wilfrid », « choix « A » de Wilfrid » (kopf.js:64, :69) | 1 + 1 | 0 + 0 |
  | commentaires CSS dans les chaînes de stil-*.js | 230 | 0 |
  | « Wilfrid » en tout | 26 | 21 |
  - Les 21 qui restent ne sont PAS des commentaires. Ce sont des données et des textes de l'app :
    - le profil de démo (name `Wilfrid`) ;
    - les textes du gate-sweep et du Wortlaut (« von Wilfrid entschieden », von:`Wilfrid`) ;
    - la ligne de crédit « Romuald Wilfrid Nya » d'index.
    Ils sont hors du périmètre de r355. Je les signale seulement.
- **Cueillette** (git apply sur un index temporaire, objets seuls) :
  - ca85b48a4 → arbre f30ff09ec, a1af85c58 → 05a07d07e, 4bc7f3320 → d6b98acf1. Les trois sont propres, comptes fixes tenus.
  - ed9777fb2 (A) : conflit dans le banc (A n'a pas l'adaptation K3 ed1f9f0c5). A n'en a pas besoin : aucun fichier .js à profondeur ≥ 2 sous src/styles/ (B en a 19), et son plugin est le même blob 0efc91a13 que celui de la prod. Son filtre prend donc déjà toute sa feuille.
- **Pas d'avance rapide possible sur ma branche** : claude/serene-cray-0ys45e @ ca26d741d n'est pas sur ca85 (base commune 40211a70b), et elle a l'ancien banc r355. D'où ce patch, à appliquer par `git am` sur ca85, a1af ou B :

```
From f5c64bac644590e0136e08d5aa522cfab0000288 Mon Sep 17 00:00:00 2001
From: Claude <noreply@anthropic.com>
Date: Fri, 6 Nov 2026 03:42:10 +0100
Subject: [PATCH] =?UTF-8?q?r355=20:=20le=20filtre=20du=20plugin=20prend=20?=
 =?UTF-8?q?src/styles/**=20=C3=A0=20toute=20profondeur=20;=20le=20banc=20l?=
 =?UTF-8?q?it=20le=20vrai=20plugin=20et=20les=20octets=20du=20build?=
MIME-Version: 1.0
Content-Type: text/plain; charset=UTF-8
Content-Transfer-Encoding: 8bit

Cause : le plugin josan-css-kommentare (scripts/lib/css-kommentare.mjs) ne
transformait que les ids /\/src\/styles(\.js|\/[^/]+\.js)$/, soit src/styles.js
et les fichiers posés directement dans src/styles. Les 19 fichiers du
sous-dossier src/styles/refonte/ (branché par qualitaet.js) n'étaient jamais
nettoyés. Le banc r355 ③, adapté par K3, nettoyait sa copie de tout l'arbre par
ses propres règles : vert sur une prémisse fausse (« le build en retire aussi
les commentaires »), alors que son ④ épinglait le motif fautif.

Preuve du défaut : le build de ca85b48a4 refait ici est celui de la prod
(stil-DMY4Xo0K.js, index-BFaQpXmh.js et index.html identiques au cmp aux
copies de la prod). stil-DMY4Xo0K.js (1 351 946 o) sert 188 commentaires CSS
de refonte/ (14 441 caractères, 16 fichiers) ; la CSS servie (export t,
1 480 099 car.) en compte 224 une fois évaluée (lohn.js répète les siens par
portée).

Reprise de 984f9621e, selon sa relecture : l'étape des blancs y gagnait
refonte/ (la relecture mesurait 1 616 blancs changés dans la CSS servie :
point 4 non tenu) ; ④ ne voyait pas une seconde garde du plugin ; aucune
clause ne lisait les octets du build ; le motif « .+ » prenait tout .js sous un
ancêtre nommé src/styles.

Ce qui change (décision du coordinateur, 00:08 UTC, tenue point par point) :
- css-kommentare.mjs : le filtre a une seule forme, cssKommentareFilter(id),
  exportée et employée par le plugin : src/styles.js et tout fichier .js de
  src/styles, à toute profondeur, sous la racine de CE dépôt seulement (un
  dépôt cloné sous un dossier …/src/styles/ ne fait plus prendre toute l'app
  ni node_modules). L'étape des blancs (P18-Zusatz) garde son périmètre
  d'origine, exporté lui aussi (cssLeerraumFilter : src/styles.js et les
  fichiers posés directement dans src/styles) : refonte/ ne perd que ses
  commentaires. Les deux étapes elles-mêmes ne changent pas.
- r355 lit le VRAI plugin (l'instance que vite.config.js branche) et le filtre
  exporté :
  ③ (c) la copie ne nettoie que ce que le vrai plugin prend ; chaque écart nommé ;
  ④ le plugin, au build seulement, ne décide que par cssKommentareFilter : sur
    les 5 828 modules de src et 16 ids de bord, il prend une sonde commentée si
    et seulement si le filtre la prend (une seconde garde : rouge) ;
  ⑥ (a) le filtre prend les 51 fichiers de styles, à toute profondeur, aucun des
    5 777 autres modules de src, rien hors de la racine ; le périmètre des
    blancs est l'ancien ;
  ⑦ (b) passé par la transformation réelle, aucun fichier ne garde de
    commentaire CSS, et la sortie est exactement la source moins ses
    commentaires (refonte/) ou « commentaires, puis blancs » (ancien périmètre) ;
  ⑧ (3) les octets du build : vite build (vite.config.js, en mémoire, rien
    d'écrit) ; aucun morceau du paquet ne sert un commentaire CSS de src/styles.
  Rouge sur le plugin de la prod (③ ④ ⑥ ⑦ ⑧ ; ⑧ : stil-DMY4Xo0K.js ← 16
  fichiers de refonte/, 188 commentaires) et sur le correctif privé de celui du
  filtre (③ ⑥ ⑦ ⑧, qui nomment les fichiers de refonte/) ; vert avec (8/8).
- Aucune ligne de src/styles/ ni de src/styles.js n'est touchée : les
  commentaires restent dans les sources, seul le build les retire.

Build après (npx vite build, aucun déploiement) : stil-Twp_dYy5.js,
1 337 123 o (−14 823 o ; gzip 225,26 → 217,75 kB), 0 commentaire CSS. Il est
octet pour octet stil-DMY4Xo0K.js moins ses 188 commentaires
(cssKommentareEntfernen appliqué au morceau d'avant : même sha256). Seul
stil-*.js change de contenu ; 93 noms hachés changent (stil-*.js et la
cascade de ses importeurs) : les 92 autres et index.html sont identiques aux
noms près ; 56 fichiers gardent nom et contenu. Restent 10 commentaires CSS dans
index-*.js : ceux de src/AuthGate.jsx, hors de src/styles, inchangés.

Rendu (point 4) : la CSS servie, commentaires retirés, est identique octet pour
octet avant et après — au paquet (export t de stil-*.js : 1 463 259 car. des
deux côtés, même sha256) et aux modules (les 58 exports chaîne de src/styles.js
et de src/styles/**, passés par le vrai plugin de chaque état, importés sous
node : 58 identiques, 19 changent de texte, 896 commentaires → 0).

Mutants (21, chacun appliqué puis annulé, banc au code nu, état remis vérifié) :
- filtre remis à l'ancien motif : ③ ⑥ ⑦ ⑧ rouges ;
- filtre trop étroit qui exclut refonte/side.js : ③ ⑥ ⑦ ⑧ ; qui exclut
  refonte/qm.js (sans commentaire) : ⑥ ; limité à un sous-dossier, sans la
  requête ?…, sans les barres \, non ancré (le motif « .+ » de 984f) : ⑥ ;
- transformation qui laisse le premier commentaire de chaque partie :
  ① ③ ④ ⑤ ⑥ ⑦ ⑧ ; plugin qui remet un seul commentaire (side.js, le logo) :
  ⑦ ⑧ ; plugin qui ne retire les commentaires que dans l'ancien périmètre :
  ③ ④ ⑥ ⑦ ⑧ ;
- seconde garde du plugin sur refonte/qm.js (le M4c de la relecture, vert sur
  984f) : ④ ⑥ ; plugin qui contourne le filtre exporté : ③ ④ ⑥ ⑦ ⑧ ;
- blancs étendus à refonte/ (984f) : ⑦ ; blancs ôtés de l'ancien périmètre :
  ⑦ ; périmètre des blancs élargi à toute profondeur : ⑥ ⑦ ;
- vite.config.js sans le plugin : ③ ④ ⑥ ⑦ ⑧ ; plugin en serve : ③ ④ ⑤ ⑧ ;
- commentaire ouvert à travers ${…} dans refonte/side.js : ③ ⑦ ⑧ ;
- import ?raw d'une feuille de refonte/ dans main.jsx : ⑧ seul (index-*.js ←
  refonte/side.js, 8) ; plugin tiers qui remet un commentaire au rendu de
  stil : ⑧ seul ;
- fichier de styles neuf dans un sous-sous-dossier (refonte/neu/) : pris,
  8/8 verts (⑥ : 52 fichiers, dont 20 en sous-dossier).

Voisins, un fichier à la fois (TZ=Europe/Berlin, --maxWorkers=1, code nu) :
66 fichiers, 782 tests, tous verts — r355 ; k4-chunk-plan et r35-chunk-gruppen
(vite.config.js) ; styles-zitate-verankert, wortlaut-444 (2),
p0.design-premium, design.schrift-einheitlich, ui-bilanz-qm-breite, les 17
lauf4/harmonie-* ; les bancs qui lisent vite.config.js ou parcourent
src/__tests__ ; puis le banc du train (lauf4/{ecran-schirmnamen, kontrollen,
kontrollen-motif, liens, ecran-befehle, invarianten-register,
code-anker-register, leser-anker, leser-anker-tragen, leser-anker-uebertragen,
leser-anker-poser, ecran-p5} et gate-sweep). Worktree propre après.

Chaîne LAUF 4 (kontrollen au point fixe en 1 passage, liens ×4, profil-tage,
joubar, leseplan, leser-anker ×3, leser-anker-poser, wortlaut-abdeckung, puis
les deux portes liens --plan --controle et refus-motif-leer) jouée sans et
avec ce commit : 16 codes 0 des deux côtés, les mêmes 14 artefacts, identiques
à l'horodatage près (et à la tête jouée, « kopf » de JOUBAR-TABELLE.json).
Comptes fixes intacts (App.jsx 22520, styles.js 21440, roles.js 1901,
qualitaet.js 178, LohnBereich 2807, NachweisTab 644, nachweis.js 1373,
lib/lohn.js 1441). Aucun déploiement.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CJuqpkV89sd4AC71H9msmg
---
 scripts/lib/css-kommentare.mjs                |  49 +++-
 .../r355-css-kommentare-build.test.js         | 209 ++++++++++++++++--
 2 files changed, 234 insertions(+), 24 deletions(-)

diff --git a/scripts/lib/css-kommentare.mjs b/scripts/lib/css-kommentare.mjs
index 0efc91a13..6ba5ceb55 100644
--- a/scripts/lib/css-kommentare.mjs
+++ b/scripts/lib/css-kommentare.mjs
@@ -9,8 +9,12 @@
 //  offener Kommentar über ein ${…} hinweg bleibt, wie er ist ; JS-Strings,
 //  Regex und alles außerhalb von Template-Strings werden nie angefasst.
 //  Banc : src/__tests__/r355-css-kommentare-build.test.js
+//  06.11.2026 · r355-2 : le filtre du plugin (cssKommentareFilter, en bas) prend
+//  src/styles/** à toute profondeur ; l'étape des blancs garde son périmètre.
 // ============================================================
 import { parseAst } from "vite";
+import fs from "node:fs";
+import { fileURLToPath } from "node:url";
 
 const KOMMENTAR = /\/\*[\s\S]*?\*\//g;
 
@@ -89,15 +93,54 @@ export function cssLeerraumKuerzen(code) {
   return { code: aus, entfernt };
 }
 
-/** Vite : nur im Build, nur src/styles.js und src/styles/*.js (tablet.js … per ${…} eingefügt). */
+// 06.11.2026 · r355-2 (décision du coordinateur, 00:08 UTC) — LE FILTRE DU PLUGIN, SOUS SA SEULE FORME.
+// Mesuré sur la prod (ca85b48a4, stil-DMY4Xo0K.js) : l'ancien motif /\/src\/styles(\.js|\/[^/]+\.js)$/
+// ne prenait que src/styles.js et les fichiers posés directement dans src/styles ; les 19 fichiers du
+// sous-dossier refonte/ (branché par qualitaet.js) n'étaient jamais nettoyés : 188 commentaires CSS servis.
+// Le filtre est désormais exporté ; le plugin ci-dessous et le banc r355 emploient le même.
+//  · Il prend src/styles.js et tout fichier .js de src/styles, À TOUTE PROFONDEUR, et rien d'autre.
+//  · Il ne regarde que sous la racine de CE dépôt (celle de ce fichier, scripts/lib → ../..) : un dépôt
+//    cloné sous un dossier nommé …/src/styles/ ne fait pas transformer toute l'app ni node_modules.
+//  · L'étape des blancs (P18-Zusatz) garde son périmètre d'origine, src/styles.js et les fichiers posés
+//    directement dans src/styles : la CSS servie, commentaires retirés, reste identique octet pour
+//    octet (point 4 de la décision). L'étendre à refonte/ changerait des blancs servis : autre décision.
+const RACINE = (() => {
+  const r = fileURLToPath(new URL("../../", import.meta.url));
+  let echt = r;
+  try { echt = fs.realpathSync(r); } catch { echt = r; }
+  return echt.split("\\").join("/").replace(/\/$/, "");
+})();
+
+/** Le chemin d'un id de Vite sous la racine du dépôt (sans requête ?…, barres \ admises) ; null hors de la racine. */
+function sousRacine(id) {
+  const p = String(id).split("?")[0].split("\\").join("/");
+  return p.startsWith(RACINE + "/") ? p.slice(RACINE.length + 1) : null;
+}
+
+/** LE filtre du plugin : src/styles.js et tout fichier .js de src/styles, à toute profondeur (refonte/ compris).
+ *  `id` : l'identifiant de module que Vite passe à `transform` (chemin absolu). */
+export function cssKommentareFilter(id) {
+  const r = sousRacine(id);
+  return r !== null && /^src\/styles(?:\.js|\/(?:[^/]+\/)*[^/]+\.js)$/.test(r);
+}
+
+/** Le périmètre de l'étape des blancs, inchangé depuis P18-Zusatz : src/styles.js et les seuls fichiers .js
+ *  posés directement dans src/styles (pas les sous-dossiers). */
+export function cssLeerraumFilter(id) {
+  const r = sousRacine(id);
+  return r !== null && /^src\/styles(?:\.js|\/[^/]+\.js)$/.test(r);
+}
+
+/** Vite : seulement au build. Le plugin ne prend que ce que prend `cssKommentareFilter` : il en retire les
+ *  commentaires CSS ; puis, dans le seul périmètre de `cssLeerraumFilter`, les blancs (tablet.js … insérés par ${…}). */
 export function cssKommentarePlugin() {
   return {
     name: "josan-css-kommentare",
     apply: "build",
     transform(code, id) {
-      if (!/\/src\/styles(\.js|\/[^/]+\.js)$/.test(id.split("?")[0].split("\\").join("/"))) return null;
+      if (!cssKommentareFilter(id)) return null;
       const k = cssKommentareEntfernen(code);
-      const l = cssLeerraumKuerzen(k.code);
+      const l = cssLeerraumFilter(id) ? cssLeerraumKuerzen(k.code) : { code: k.code, entfernt: 0 };
       return k.entfernt + l.entfernt ? { code: l.code, map: null } : null;
     },
   };
diff --git a/src/__tests__/r355-css-kommentare-build.test.js b/src/__tests__/r355-css-kommentare-build.test.js
index edebcbd11..04142a11d 100644
--- a/src/__tests__/r355-css-kommentare-build.test.js
+++ b/src/__tests__/r355-css-kommentare-build.test.js
@@ -19,6 +19,25 @@
 //     dieselben Regeln in derselben Reihenfolge (minifiziert gleich) ;
 //     geschützt : Strings, url(…), Leerraum neben , : + > ~ ( ) (nach Komma : lightningcss
 //     hält in color-mix(… var() …) den Leerraum als Token — darum bleibt er).
+//
+// 06.11.2026 · r355-2 (décision du coordinateur, 00:08 UTC) — LE BANC LIT LE VRAI FILTRE, ET LES OCTETS DU BUILD.
+//   Mesuré sur la prod (ca85b48a4, stil-DMY4Xo0K.js) : le filtre du plugin ne prenait que src/styles.js et
+//   les fichiers posés directement dans src/styles ; les 19 fichiers de src/styles/refonte/ n'étaient jamais
+//   nettoyés et le paquet servi portait leurs 188 commentaires CSS. ③ restait vert : sa copie nettoyait tout
+//   l'arbre par ses propres règles, pas par celles du plugin.
+//   Le filtre a UNE forme, `cssKommentareFilter` (scripts/lib/css-kommentare.mjs), que le plugin emploie.
+//   Le banc lit CE filtre, et le VRAI plugin : l'instance que vite.config.js branche.
+//   ③ (c) la copie ne nettoie plus que ce que le vrai plugin prend ; le reste, et l'égalité de chaque export
+//     avec l'original sans ses commentaires, comme avant ;
+//   ④ le plugin, au build seulement, ne décide QUE par cssKommentareFilter : sur chaque module de src et sur
+//     des ids de bord, il prend une sonde commentée si et seulement si le filtre la prend ;
+//   ⑥ (a) le filtre prend chaque fichier .js de src/styles, à toute profondeur, et rien d'autre (ni hors de
+//     src/styles, ni hors de la racine du dépôt) ; l'étape des blancs garde son périmètre d'origine ;
+//   ⑦ (b) passé par la transformation RÉELLE du plugin, chaque fichier ne garde aucun commentaire CSS, et n'y
+//     perd rien d'autre : refonte/ ne perd que ses commentaires — la CSS servie, commentaires retirés, reste
+//     donc identique octet pour octet (point 4) ;
+//   ⑧ (3) les OCTETS du build : `vite build` (vite.config.js, en mémoire, rien d'écrit) ; aucun morceau du
+//     paquet ne sert un commentaire CSS d'un fichier de src/styles. Rouge sur ca85b48a4 (refonte/), vert après.
 // ============================================================
 import { describe, it, expect } from "vitest";
 import fs from "node:fs";
@@ -26,10 +45,35 @@ import path from "node:path";
 import process from "node:process";
 import os from "node:os";
 import { pathToFileURL } from "node:url";
-import { cssKommentareEntfernen, cssLeerraumKuerzen, cssLeerraumTeil } from "../../scripts/lib/css-kommentare.mjs";
+import { build, parseAst } from "vite";
+import * as CK from "../../scripts/lib/css-kommentare.mjs";
+import config from "../../vite.config.js";
 import { transform } from "lightningcss";
 import { Buffer } from "node:buffer";
 
+const { cssKommentareEntfernen, cssLeerraumKuerzen, cssLeerraumTeil } = CK;
+
+// r355-2 : la racine ; src/styles.js et chaque fichier .js de src/styles, à toute profondeur (chemins absolus, comme les ids de Vite).
+const RACINE = process.cwd();
+const STILE = path.join(RACINE, "src/styles");
+const STYLES_JS = path.join(RACINE, "src/styles.js");
+const alleStile = () => [STYLES_JS, ...fs.readdirSync(STILE, { recursive: true }).map((r) => path.join(STILE, r))
+  .filter((p) => p.endsWith(".js") && fs.statSync(p).isFile()).sort()];
+const rel = (p) => path.relative(RACINE, p).split(path.sep).join("/");
+// Le périmètre des blancs que la décision garde (P18-Zusatz) : src/styles.js et les fichiers posés directement dans src/styles.
+const blancsGardes = (p) => p === STYLES_JS || path.dirname(p) === STILE;
+// Le VRAI plugin : l'instance que vite.config.js branche, celle que Vite appelle au build.
+const PLUGIN = (config.plugins || []).flat(Infinity).find((p) => p && p.name === "josan-css-kommentare");
+// Ce que le vrai plugin prend, lu sur son comportement : une sonde qui porte un commentaire CSS en ressort sans lui.
+const SONDE = "export const SONDE = `.sonde{color:red}/* sonde r355 */.sonde-b{top:0}`;\n";
+const nimmt = (id) => { const r = PLUGIN && PLUGIN.transform(SONDE, id); return !!r && !r.code.includes("/* sonde r355 */"); };
+// Des ids de bord : ce que Vite peut passer (requête, barres de Windows), un sous-sous-dossier ; des voisins de nom ;
+// et des chemins hors de la racine du dépôt (un dépôt cloné sous un dossier …/src/styles/, un autre dépôt).
+const ID_PRIS = [STILE + "/refonte/side.js?import", (STILE + "/refonte/side.js").split("/").join("\\"), STILE + "/a/b/c.js", STYLES_JS + "?v=1"];
+const ID_LAISSES = [RACINE + "/src/styles.jsx", STILE + "/a.jsx", STILE + "/a.css", RACINE + "/src/stylesheet.js", RACINE + "/src/styles2/a.js",
+  RACINE + "/src/lib/styles.js", RACINE + "/src/styles.json", RACINE + "/node_modules/x/src/styles/a.js", "/x/src/styles/klon/src/App.js",
+  "/x/src/styles/klon/node_modules/react/index.js", "/x/src/styles/a.js", path.dirname(RACINE) + "/autre/src/styles/a.js"];
+
 /** CSS-bewusst : Kommentare außerhalb von "…"/'…' entfernen. */
 function cssOhneKommentare(s) {
   let aus = ""; let i = 0; let q = null;
@@ -43,6 +87,35 @@ function cssOhneKommentare(s) {
   return aus;
 }
 
+/** r355-2 : les commentaires CSS d'un code, lus sur l'arbre comme le plugin les lit.
+ *  Sans `paquet` : chaque « /* » des gabarits, commentaire complet ou ouvert jusqu'au bout du morceau (⑦).
+ *  Avec `paquet` (les octets du build, ⑧) : les commentaires COMPLETS des gabarits et des chaînes — le code minifié
+ *  porte aussi des « /* » qui n'ouvrent rien (accept="image/*", motifs de fichiers). */
+function kommentareImCode(code, paquet = false) {
+  const aus = [];
+  const geh = (k) => {
+    if (!k || typeof k !== "object") return;
+    if (Array.isArray(k)) { k.forEach(geh); return; }
+    const s = k.type === "TemplateElement" ? code.slice(k.start, k.end) : (paquet && k.type === "Literal" && typeof k.value === "string" ? k.value : null);
+    if (s && s.includes("/*")) aus.push(...(s.match(paquet ? /\/\*[\s\S]*?\*\//g : /\/\*(?:[\s\S]*?\*\/|[\s\S]*$)/g) || []));
+    for (const [n, v] of Object.entries(k)) if (n !== "parent" && v && typeof v === "object") geh(v);
+  };
+  geh(parseAst(code));
+  return aus;
+}
+
+/** r355-2 : le build, tel que `npx vite build` le fait (vite.config.js, NODE_ENV=production), mais en mémoire : rien n'est écrit. */
+async function bauen() {
+  const vorher = process.env.NODE_ENV;
+  process.env.NODE_ENV = "production";
+  try {
+    const r = await build({ configFile: path.join(RACINE, "vite.config.js"), root: RACINE, logLevel: "silent", build: { write: false } });
+    return [].concat(r).flatMap((o) => o.output);
+  } finally {
+    if (vorher === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = vorher;
+  }
+}
+
 
 // 28.10.2026 (EXT-27) : die ausgewertete Kopie liegt NICHT mehr in src/ (parallel laufende Bänke, die src/ durchsuchen —
 // gate-sweep —, fanden sie und lasen sie nach dem Löschen : ENOENT). Sie liegt im System-Temp ; ihre relativen
@@ -71,7 +144,7 @@ describe("R3.5.5 · P18 : CSS-Kommentare beim Build entfernt", () => {
     expect(cssKommentareEntfernen(ein).code).toBe(ein);
   });
 
-  it("③ src/styles.js und src/styles/*.js : derselbe CSS ohne Kommentare, > 500 KB kürzer", async () => {
+  it("③ src/styles.js und src/styles/**/*.js : derselbe CSS ohne Kommentare, > 500 KB kürzer", async () => {
     const lade = async (rel) => {
       const pfad = path.join(process.cwd(), rel);
       const { code, entfernt } = cssKommentareEntfernen(fs.readFileSync(pfad, "utf8"));
@@ -91,18 +164,22 @@ describe("R3.5.5 · P18 : CSS-Kommentare beim Build entfernt", () => {
     // `wieImBuild` bindet sie ohne Kommentare ein, wie der Build : DER Text muss gleich dem Original ohne alle
     // Kommentare sein. Kein Geschwister zählt doppelt in rest.
     const wieImBuild = async (f) => {
-      const dir = path.join(process.cwd(), "src/styles");
+      const dir = STILE;
       const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "r355-css-"));
       try {
         // 05.11.2026 · refonte (K3) : src/styles/refonte/ est un SOUS-DOSSIER branché par
-        // qualitaet.js (« ./refonte/index.js ») ; le build en retire aussi les commentaires.
-        // La copie descend donc dans les sous-dossiers, au même chemin relatif. Banc rouge
-        // depuis 8a8b22ce2 (point d'accroche de la refonte), noté dans la passation à K3.
+        // qualitaet.js (« ./refonte/index.js ») ; la copie descend donc dans les sous-dossiers,
+        // au même chemin relatif. Banc rouge depuis 8a8b22ce2 (point d'accroche de la refonte),
+        // noté dans la passation à K3.
+        // 06.11.2026 · r355-2 : K3 écrivait ici « le build en retire aussi les commentaires » ; c'était
+        // faux sur la prod (ca85b48a4) : le filtre du plugin ne prenait pas refonte/. La copie ne nettoie
+        // donc plus tout l'arbre par ses propres règles : seulement ce que prend le VRAI plugin (nimmt).
         const copier = (von, nach) => {
           for (const e of fs.readdirSync(von, { withFileTypes: true })) {
             if (e.isDirectory()) { fs.mkdirSync(path.join(nach, e.name)); copier(path.join(von, e.name), path.join(nach, e.name)); continue; }
             if (!/^[^.]+\.js$/.test(e.name)) continue;
-            const { code } = cssKommentareEntfernen(fs.readFileSync(path.join(von, e.name), "utf8"));
+            const quelle = path.join(von, e.name); const roh = fs.readFileSync(quelle, "utf8");
+            const code = nimmt(quelle) ? cssKommentareEntfernen(roh).code : roh;
             fs.writeFileSync(path.join(nach, e.name), code.replace(/(from\s+|import\()(["'])(\.\.\/[^"']+)\2/g, (_, a, q, rel) => a + q + pathToFileURL(path.join(von, rel)).href + q));
           }
         };
@@ -110,30 +187,36 @@ describe("R3.5.5 · P18 : CSS-Kommentare beim Build entfernt", () => {
         return await import(pathToFileURL(path.join(tmp, f)).href + "?t=" + Date.now());
       } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
     };
-    let rest = 0;
+    let rest = 0; const abweichend = [];
     // 05.11.2026 · refonte (K3) : les fichiers du sous-dossier src/styles/refonte/ comptent aussi
-    // leurs propres commentaires (le build les retire comme les autres).
-    const dateien = fs.readdirSync(path.join(process.cwd(), "src/styles"), { withFileTypes: true }).flatMap((e) =>
-      e.isDirectory() ? fs.readdirSync(path.join(process.cwd(), "src/styles", e.name)).filter((x) => /^[^.]+\.js$/.test(x)).map((x) => e.name + "/" + x)
-        : (/^[^.]+\.js$/.test(e.name) ? [e.name] : []));
+    // leurs propres commentaires. 06.11.2026 · r355-2 : à toute profondeur, comme ⑥ ; chaque écart nommé.
+    const dateien = alleStile().slice(1).map((p) => path.relative(STILE, p).split(path.sep).join("/"))
+      .filter((r) => /^[^.]+\.js$/.test(path.basename(r)));
     for (const f of dateien) {
       const t = await lade("src/styles/" + f);
       const b = await wieImBuild(f);
       for (const [k, v] of Object.entries(t.original)) {
-        if (typeof v === "string") { expect(b[k], f + "#" + k).toBe(cssOhneKommentare(v)); rest += v.length - t.ohne[k].length; }
-        else expect(JSON.stringify(b[k]), f + "#" + k).toBe(JSON.stringify(v));
+        if (typeof v === "string") { if (b[k] !== cssOhneKommentare(v)) abweichend.push(f + "#" + k); rest += v.length - t.ohne[k].length; }
+        else if (JSON.stringify(b[k]) !== JSON.stringify(v)) abweichend.push(f + "#" + k + " (pas une chaîne)");
       }
     }
+    expect(abweichend, "exports dont le CSS, tel que le build le sert, n'est pas l'original sans ses commentaires").toEqual([]);
     expect(st.ohne.css.length - cssOhneKommentare(st.ohne.css).length).toBeLessThanOrEqual(rest);
   }, 60000);
 
-  it("④ vite.config.js : Plugin für den Build, nur styles.js", () => {
-    const V = fs.readFileSync(path.join(process.cwd(), "vite.config.js"), "utf8");
-    expect(V).toMatch(/import \{ cssKommentarePlugin \} from '\.\/scripts\/lib\/css-kommentare\.mjs'/);
-    expect(V).toMatch(/plugins: \[react\(\), cssKommentarePlugin\(\)\]/);
-    const SRC = fs.readFileSync(path.join(process.cwd(), "scripts/lib/css-kommentare.mjs"), "utf8");
-    expect(SRC).toMatch(/apply: "build"/);
-    expect(SRC).toContain("\\/src\\/styles(\\.js|\\/[^/]+\\.js)$");
+  it("④ vite.config.js : le VRAI plugin, au build seulement ; il ne décide QUE par cssKommentareFilter", () => {
+    // 06.11.2026 · r355-2 : plus d'épingle sur le texte (celle du motif épinglait le défaut) : le plugin est lu
+    // tel que vite.config.js le branche, et sur son comportement.
+    expect(PLUGIN, "vite.config.js ne branche pas le plugin josan-css-kommentare").toBeTruthy();
+    expect(PLUGIN.apply).toBe("build");
+    expect(typeof CK.cssKommentareFilter, "le filtre du plugin n'est pas exporté sous sa forme unique (cssKommentareFilter)").toBe("function");
+    // sur chaque module de src (feuilles de styles comprises) et sur les ids de bord : le plugin prend une sonde
+    // commentée SI ET SEULEMENT SI le filtre la prend — une seconde garde, un motif à lui, un contournement : rouge.
+    const src = path.join(RACINE, "src");
+    const ids = [...fs.readdirSync(src, { recursive: true }).map((r) => path.join(src, r)).filter((p) => /\.(m?js|jsx)$/.test(p)), ...ID_PRIS, ...ID_LAISSES];
+    expect(ids.length).toBeGreaterThan(1000);
+    const uneinig = ids.filter((id) => nimmt(id) !== CK.cssKommentareFilter(id)).map((id) => `${id.startsWith(RACINE) ? rel(id) : id} : plugin ${nimmt(id) ? "prend" : "laisse"}, filtre ${CK.cssKommentareFilter(id) ? "prend" : "laisse"}`);
+    expect(uneinig, "ids où le plugin ne suit pas cssKommentareFilter").toEqual([]);
   });
 
   it("⑤ Leerraum : nur Leerraum weg, dieselben Regeln (lightningcss), Strings / url / Kombinatoren geschützt", async () => {
@@ -160,4 +243,88 @@ describe("R3.5.5 · P18 : CSS-Kommentare beim Build entfernt", () => {
     expect(ma === mb).toBe(true);
     console.log(`P18 Leerraum : ${l.entfernt} Zeichen weniger in styles.js (nach ${k.entfernt} Kommentarzeichen)`);
   }, 120000);
+
+  it("⑥ (a) le VRAI filtre du plugin prend chaque fichier .js de src/styles, à toute profondeur — et rien d'autre", () => {
+    const stile = alleStile();
+    expect(stile.length).toBeGreaterThan(40);
+    expect(stile.some((p) => p.includes(path.sep + "refonte" + path.sep))).toBe(true);
+    // lu deux fois : sur le comportement du vrai plugin (une sonde commentée) et sur le filtre exporté qu'il emploie
+    const filterDa = typeof CK.cssKommentareFilter === "function";
+    expect({
+      plugin: stile.filter((p) => !nimmt(p)).map(rel),
+      filtre: filterDa ? stile.filter((p) => !CK.cssKommentareFilter(p)).map(rel) : ["cssKommentareFilter n'est pas exporté"],
+    }, "fichiers de styles que le build sert avec leurs commentaires").toEqual({ plugin: [], filtre: [] });
+    for (const id of ID_PRIS) expect(CK.cssKommentareFilter(id), id).toBe(true);
+    // et rien d'autre : aucun module de src hors de src/styles, aucun voisin de nom, rien hors de la racine du dépôt
+    const src = path.join(RACINE, "src");
+    const ausserhalb = fs.readdirSync(src, { recursive: true }).map((r) => path.join(src, r))
+      .filter((p) => /\.(m?js|jsx)$/.test(p) && p !== STYLES_JS && !p.startsWith(STILE + path.sep));
+    expect(ausserhalb.length).toBeGreaterThan(1000);
+    expect(ausserhalb.filter((p) => CK.cssKommentareFilter(p)).map(rel)).toEqual([]);
+    for (const id of ID_LAISSES) expect(CK.cssKommentareFilter(id), id).toBe(false);
+    // l'étape des blancs garde son périmètre (P18-Zusatz) : src/styles.js et les fichiers posés directement dans
+    // src/styles ; un sous-dossier ne perd que ses commentaires (point 4 : la CSS servie ne change pas d'un blanc)
+    expect(typeof CK.cssLeerraumFilter, "le périmètre des blancs n'est pas exporté (cssLeerraumFilter)").toBe("function");
+    expect(stile.filter((p) => CK.cssLeerraumFilter(p) !== blancsGardes(p)).map(rel)).toEqual([]);
+    const tief = stile.filter((p) => !blancsGardes(p));
+    expect(tief.length).toBeGreaterThan(0);
+    console.log(`r355-2 ⑥ : ${stile.length} fichiers de styles, tous pris (dont ${tief.length} en sous-dossier : commentaires seulement) ; ${ausserhalb.length} modules hors de src/styles, aucun pris`);
+  });
+
+  it("⑦ (b) passé par la transformation RÉELLE du plugin, chaque fichier ne garde aucun commentaire CSS — et n'y perd rien d'autre", () => {
+    // les « /* » des gabarits (TemplateElement), lus sur l'arbre comme le fait le plugin : complets ou ouverts
+    const zaehle = (code) => kommentareImCode(code).length;
+    const restent = []; const autrement = []; let vorher = 0;
+    for (const p of alleStile()) {
+      const roh = fs.readFileSync(p, "utf8");
+      const r = PLUGIN ? PLUGIN.transform(roh, p) : null;
+      const aus = r ? r.code : roh;
+      vorher += zaehle(roh);
+      const n = zaehle(aus);
+      if (n) restent.push(`${rel(p)} : ${n} commentaire(s) CSS restent${r ? "" : " (fichier non transformé)"}`);
+      // ce que la décision fixe : les commentaires partent de chaque fichier ; les blancs, là seulement où P18-Zusatz
+      // les raccourcissait déjà. Ailleurs (refonte/), la sortie est la source moins ses commentaires, octet pour octet.
+      const ohne = cssKommentareEntfernen(roh).code;
+      const soll = blancsGardes(p) ? cssLeerraumKuerzen(ohne).code : ohne;
+      if (aus !== soll) autrement.push(`${rel(p)} : ${blancsGardes(p) ? "la sortie n'est pas « commentaires, puis blancs » (P18)" : "la sortie n'est pas la source moins ses commentaires (point 4)"}`);
+    }
+    expect(vorher).toBeGreaterThan(2000);
+    expect({ restent, autrement }, "fichiers dont le build sert encore des commentaires CSS, ou que le plugin change autrement").toEqual({ restent: [], autrement: [] });
+  }, 60000);
+
+  it("⑧ (3) les OCTETS du build : vite build (vite.config.js, en mémoire) ne sert plus aucun commentaire CSS de src/styles/**", async () => {
+    const sortie = await bauen();
+    const chunks = sortie.filter((o) => o.type === "chunk");
+    const istStil = (id) => { const p = String(id).split("?")[0]; return p === STYLES_JS || p.startsWith(STILE + path.sep); };
+    const stilModule = [...new Set(chunks.flatMap((c) => Object.keys(c.modules).filter(istStil)))];
+    expect(stilModule.length, "le paquet porte les feuilles de src/styles").toBeGreaterThan(40);
+    // Chaque morceau, lu sur ses octets (gabarits et chaînes du code final) : un commentaire CSS servi doit venir d'un
+    // module HORS de src/styles du même morceau (son code rendu le porte, ex. src/AuthGate.jsx). Sinon il est nommé,
+    // avec le fichier de src/styles qui le porte (« ? » : aucun — un autre plugin l'aurait ajouté).
+    const servis = {}; const fremde = {}; let serviert = 0;
+    for (const c of chunks) {
+      const kom = kommentareImCode(c.code, true);
+      if (!kom.length) continue;
+      const mods = Object.entries(c.modules);
+      const fremd = mods.filter(([id]) => !istStil(id));
+      for (const k of kom) {
+        serviert++;
+        const traeger = fremd.find(([, m]) => (m.code || "").includes(k));
+        if (traeger) { const t = rel(String(traeger[0]).split("?")[0]); fremde[t] = (fremde[t] || 0) + 1; continue; }
+        const von = mods.filter(([id, m]) => istStil(id) && (m.code || "").includes(k)).map(([id]) => rel(String(id).split("?")[0]));
+        const s = `${c.fileName} ← ${von.join(", ") || "?"}`;
+        servis[s] = (servis[s] || 0) + 1;
+      }
+    }
+    // et les autres fichiers du paquet (index.html …) : aucun commentaire tiré d'une feuille de src/styles
+    const ausStilen = new Set(alleStile().flatMap((p) => kommentareImCode(fs.readFileSync(p, "utf8"), true)));
+    expect(ausStilen.size).toBeGreaterThan(1000);
+    for (const a of sortie.filter((o) => o.type === "asset")) {
+      const text = typeof a.source === "string" ? a.source : (/\.(html|css|m?js|json|svg|txt|webmanifest)$/.test(a.fileName) ? Buffer.from(a.source).toString("utf8") : "");
+      const n = (text.match(/\/\*[\s\S]*?\*\//g) || []).filter((k) => ausStilen.has(k)).length;
+      if (n) servis[`${a.fileName} ← (une feuille de src/styles)`] = n;
+    }
+    expect(servis, "commentaires CSS de src/styles/** que le paquet sert (morceau ← fichier : nombre)").toEqual({});
+    console.log(`r355-2 ⑧ : ${sortie.length} fichiers de build, ${stilModule.length} modules de src/styles (${ausStilen.size} commentaires distincts dans leurs sources, aucun servi) ; ${serviert} commentaire(s) CSS servi(s), tous d'un module hors de src/styles : ${JSON.stringify(fremde)}`);
+  }, 180000);
 });
-- 
2.43.0
```

## LIVRAISON e09 (05:30 Berlin) — 49cd96fea, DÉCLARÉ-ACCEPTÉ
- Sur ma branche claude/serene-cray-0ys45e, poussé à 04:25 UTC en avance rapide depuis ca26d741d, sans force. Des bancs seulement :
  - **8026b4780** « test(diagnose) : ce que l'app lit des deux registres survit à la projection du build » : banc neuf src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx (+2240) ;
  - **49cd96fea** « test(diagnose) : ② de la projection, chaque ligne dans chaque mode… » : src/__tests__/perf-0511/diagnose-register-projektion.test.jsx (+357 −57).
  - Ce sont 44cedde81 et 7f3e3dd7d (faits sur 0da0cce40), reposés tels quels sur ca26d741d : range-diff « = », patch-id identiques (843d1c1f93fa, d8d2647409ca), arbre 1a8106fd0, le même que la cueillette à blanc. Les 3 commits de ca26d741d touchent 4 autres fichiers de test : aucun recouvrement.
  - Trace : « Co-Authored-By: Claude Opus 5.5 ». C'est la vraie, puisque fix:declaration a tourné avant la bascule 548.
- Verdict du contrôle de conformité ÉTROIT (verif:declaration, en Opus 5, 04:21 UTC) : **declare-accepte**. Deux mineurs, non bloquants :
  - la phrase « E1, E2, E3 traités au tour 3 » prête à confusion ;
  - le passage unique du connu-limité sans skip (sur copie) ne se rejoue pas tel quel.
- Bancs, un fichier à la fois (TZ=Europe/Berlin, --maxWorkers=1), EXIT=0 partout :

  | commit | projection | lecteurs |
  |---|---|---|
  | 49cd96fea (ma branche) | 14/14 | 13 verts + 1 sauté (le it.skip connu-limité) |
  | beb033160 = B 4bc7f3320 + e09a1ad6e + les deux | 14/14 | 13 + 1 sauté |
  | 9c032519c = A ed9777fb2 + e09a1ad6e + les deux | 14/14 | 13 + 1 sauté |

  Les essais B et A sont des objets seulement, sans aucune ref. Leur worktree clairsemé est retiré.
- **Pour un train**, les deux commits ont besoin de **e09a1ad6e** (perf(diagnose) : le plugin scripts/lib/register-projektion.mjs, 3 lignes de vite.config.js et le banc de projection d'origine).
  - e09a1ad6e n'est sur aucune base : ni ca85b48a4, ni a1af85c58, ni ed9777fb2, ni 4bc7f3320. Sans lui, les deux commits y donnent un conflit modify/delete.
  - La suite e09a1ad6e, 8026b4780, 49cd96fea, posée à blanc, est PROPRE sur les 4 bases (arbres fcc314c99, fb3f8d74a, 43816659c, a507de74a), et les 16 comptes fixes sont tenus. 573f3dae6 n'y change rien : sur ca85 et B, son contenu y est déjà (même arbre avec ou sans lui).
  - e09a1ad6e change le build, donc le bundle. Il ne part que sur le go du coordinateur, et sur celui de Wilfrid pour la prod.
- **Décision du coordinateur (05:31 Berlin)** : la suite e09a1ad6e + 8026b4780 + 49cd96fea va dans B seulement (t19, cherry-pick -x, tête locale 58a20d623), par la chaîne et le banc du train, puis le push. Rien vers A. Rien vers la prod sans le go de Wilfrid.
- Reste : rien de mon côté. Les worktrees d'e09 sont retirés (.claude/worktrees vide).
