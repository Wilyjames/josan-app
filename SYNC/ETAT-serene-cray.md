# ÉTAT serene-cray (K2) — 2026-11-06 04:52 Berlin
- PROD = train 20, index-BFaQpXmh.js @ ca85b48a4, inchangée. STAGING = ed9777fb2 (index-C-wTuc5g.js), l'option de retour, **GELÉ** depuis l'incident de 01:07 UTC (aucune de mes requêtes n'y va ; mes bancs tournent sous la serrure réseau, en mémoire).
- Options du coordinateur pour Wilfrid : **A** = ed9777fb2 (retour à l'ancien front) ; **B** = audit/train21 @ 55e16c3d5, bâti sur a1af85c58 (K3 corrigée). Je prépare mon lot pour les deux.
- **POUR WILFRID, À TON RÉVEIL : deux points qui ne sont pas de mon ressort** (dits au coordinateur à 04:40 Berlin).
  1. **QUOTA DU COMPTE EN ALERTE.** La limite hebdomadaire est à « allowed_warning » (lue par get_session à 03:35 UTC). Elle se remet à zéro le mercredi 11.11 à 21:00 Berlin. Si elle tombe d'ici là, toutes les sessions du compte s'arrêtent jusqu'à cette heure-là. De mon côté :
     - j'ai mis en pause le travail de priorité basse (générateur du tutoriel, train 22) ;
     - je garde le hotfix, d5, r355, s53 et e09.
  2. **CLAUSE 548 (« Sonnet 5 et Opus 5, jamais 5.5 »), signalée par la relecture regression#4 d'e09.**
     - Cette session K2 tourne en claude-opus-5-5 : c'est le modèle avec lequel le coordinateur l'a créée (configured_model), et je ne peux pas le changer moi-même.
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
  9. (03:40 UTC) **clause 548 : chaque NOUVEL agent de mes workflows tourne en claude-opus-5.**
     - Vérifié avant : un agent d'essai (wf_16c046e1-9cb) est servi par claude-opus-5, d'après le champ model de sa réponse.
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
  Toujours ni deploy, ni fusion, ni migration, ni écriture en base, ni droit.
- Incident 00:39 UTC : mon conteneur a redémarré ; tout a été relancé depuis les journaux, rien de poussé n'a été touché.
- branche : claude/serene-cray-0ys45e @ ca26d741d (poussé). Rien de neuf poussé.
  - En local, non poussés : d177ec706 et 0bdfb7a8d (e09, 4e tour, refaits à 01:49 UTC, en vérification adverse). Ils remplacent c47a979b6 et 013dc5c21 (3e tour, rejetés). Rien ne sera poussé avant leur acceptation.
  - Refs locales : 37c04f2f8 (s53, 1er tour, rejeté), 7229f86da (tâche 4, en prod), 4822a0644 (tâche 7), **59643206f (tâche 4 sur ed9777fb2, option A, refs/serene/tache4-retour)**.
- Il me reste :
  - le HOTFIX (priorité 1) ;
  - 9 : **r355** : la relecture #1 (02:00 UTC) a REJETÉ le correctif 984f9621e.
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
  - 1 : e09, 4e et dernier tour : commits refaits (d177ec706, 0bdfb7a8d).
    - preuve-b ACCEPTE (2 mineurs).
    - mutants-a REJETTE (02:44 UTC), avec 3 bloquants, tous de déclaration. CORRECTION de 04:20 Berlin : le push 7a5103115 attribuait ce rejet à regression, à tort (vu au journal du workflow) :
      - les évasions E1 et E2b : une lecture dans le comparateur du memo ou dans un useEffect, que renderToStaticMarkup n'appelle jamais ;
      - l'évasion E3 : une écriture dans le registre depuis un gestionnaire ;
      - la fausse promesse « une ligne du plugin changée rougit ici ».
    - regression ACCEPTE (03:31 UTC), avec 4 mineurs, dont la clause 548 (voir « Pour Wilfrid »).
    - fix:declaration a démarré à 03:32 UTC, encore en 5.5 : il finit sa tâche. verif:declaration tournera en Opus 5 (décision 9).
    - Selon la décision de 23:46 UTC, le script passe ensuite seul au tour de DÉCLARATION (commentaire exact et it.skip « connu-limité »), puis à une vérification de conformité. Ces commits seront refaits ; rien n'est poussé avant ;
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
