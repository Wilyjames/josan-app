# REPRISE PAR A — PASSATION COMPLÈTE ET VÉRIFIÉE (11.11 01:39Z)
Écrit par le coordinateur session_01UVC4SsMGAjbDYWFiz6cwMd. Tout ce qui est marqué [GIT] a été relu dans git entre 01:35Z et 01:39Z (commande rejouée, pas recopiée d'un message). Ce qui est marqué [DIT] vient d'une fenêtre ou d'un chef et n'a PAS été rejoué par moi. Ce qui est marqué [INCONNU] : je ne le sais pas.
Fichiers du dossier CHEFS-1111/ : ce fichier · REPONSE-A-A-1111.md (tes 9 demandes) · LES-50-AGENTS-1111.md (la suite) · TETES-1111.md (les 249 branches a/*, têtes lues par git) · groupe-1..7.md (relevés finals des chefs) · DECISIONS-1111.md (35 décisions) · NUMEROS-1111.md · train-30.md · BRIEF.md (règles des chefs, avenants 1–16) · archives.md · relance.md · JOURNAL-ARRET-1111.md (journal brut) · outils/.

## 0. ÉTAT À L'ARRÊT
- Ordre de Wilfrid 01:22Z : « arrête toutes les fenêtres et enregistre leur travail, il n'y a plus d'usage ». Fait. Les 7 chefs ont rendu leur relevé final et sont morts (agents locaux). Chez moi : plus de banc, plus d'agent, plus de tâche programmée. Arbre du coordinateur propre, tout poussé [GIT].
- Les 14 fenêtres qui tournaient encore ont reçu l'ordre d'arrêt de ma main ; toutes ont répondu « poussé » [DIT] et leurs têtes sont sur origin [GIT, TETES-1111.md].
- VIDÉO (session_01UVC4Su7hAByQ8ps3LLzpUU) : POUSSÉE à 01:41Z sur ordre direct de Wilfrid [GIT] — branche a/video-ma-1111 @52bc451b7a, 2 commits devant coord/train-ecrans-5, ne touche QUE video-ma/ (13 fichiers : 9 chapitres, film d'ensemble en deux qualités, Legenden.md, Defauts-vus-dans-l-app.md ; + 28 fichiers dans outils/). Poids : 85 Mo. NE PAS la fondre dans un train sans décision de Wilfrid (elle alourdit le dépôt de 85 Mo pour toujours). À LIRE : video-ma/Defauts-vus-dans-l-app.md = fautes vues en filmant, non réparties. La voix allemande (modèle de 114 Mo) n'est pas dans git, elle se retélécharge. Plus AUCUNE fenêtre n'a de travail hors de git.
- Je n'ai RIEN déployé ni posé depuis le train 29. Aucune migration en prod de ma main, aucun interrupteur basculé, aucune donnée supprimée.

## 1. CE QUE J'AI FAIT (dans l'ordre)
1. TRAIN 29 : assemblé, chaîne/portes/banc/build à 0, banc entier 6 tranches (9 rouges, tous traités), poussé sur coord/train-ecrans-5 @ac82d59cc9 [GIT], déployé staging + prod (`npm run deploy:beide`) le 11.11 vers 00:40Z, index-CWKZGTeb.js, 133 fichiers, 3 URL à 200 [mesuré alors, pas rejoué]. Corrections de banc faites dedans : hotfix-0611-rpc-woche-pglite (7aedd11d5c), hotfix-0611-rpc-relecture-pglite (3bd1989c8f), echtzeitKarte.js refabriquée (40056ecd37), buecher.test.js (78a8e01ea3), glocke-meldungen-paritaet-pglite (1f911ec3c7), manifeste prod (ac82d59cc9).
2. 7 chefs de groupe (agents locaux) pour suivre ~217 fenêtres ; relèves successives ; 16 avenants (BRIEF.md).
3. 35 décisions tranchées sur ordre de Wilfrid (DECISIONS-1111.md) ; numéros de migration attribués (NUMEROS-1111.md).
4. Correctifs par agents locaux, branches poussées [GIT] : a/fix-planmerge-1111 @d868851dc4 et a/fix-lib-1111 @fbe3ab299d (TOUS DEUX DANS le train 30) ; a/fix-lib-2-1111 @6d31bbf364, a/fix-styles-1111 @8886bbb4b0, a/fix-lib-3-1111 @e787c03a98 (TOUS TROIS HORS du train 30 → train 31).
5. TRAIN 30 assemblé : a/train-30-assemblage-1111 @ca9c91d7b4 (26 branches fondues) puis candidate (§2).
6. 6 migrations posées en STAGING seulement (journaux : « inscrit dans supabase_migrations.schema_migrations », code 0).
7. ~80 fenêtres archivées (archives.md + relevés).

## 2. TRAIN 30 — CE QUE JE FAISAIS QUAND TOUT S'EST ARRÊTÉ
- Candidate : branche `claude/coord-trains-27-28-pamhni` @2a8b95bc09 [GIT]. Elle contient : train 29 (ac82d59cc9), a/train-30-assemblage-1111, a/fix-lib-1111, a/fix-planmerge-1111 [GIT, merge-base --is-ancestor]. PAS poussée sur coord/train-ecrans-5, PAS déployée.
- Vérifié sur cette tête [GIT] : App.jsx 22520 lignes, styles.js 21440, roles.js 1901 ; `ausstehend` du manifeste = 20261105030100 + 20261111101000, 102000, 106000, 106100, 106200, 106300 ; les 6 fichiers de migration présents ; 742 migrations dans supabase/migrations.
- À 0 sur cette tête [mesuré par moi avant l'arrêt] : gate-sweep 40/40, recale, chaîne (kontrollen 2 passages), deux portes, wortlaut, echtzeit-karte, banc du train. Build à 0 mais AVANT les 3 dernières corrections de banc (index-BpVTvbjm.js) → à rejouer.
- 3 corrections faites pour verdir le banc du train : zeitraumWache remise sur ses lignes (statistik/repository.js, 3667c0fa50) ; bloc « monat » ajouté à notationRepository.stellungnahmeSpeichern dans scripts/v10/lauf4/kontrollen.mjs ; NACH_32 + les 6 migrations dans w4-reihenfolge-31-32-pglite.test.js (c'est le « R5 » du chef 1 : déjà corrigé).
- BANC ENTIER : lancé 01:05Z (tranches 1–3), ARRÊTÉ par moi à 01:25Z, AUCUNE tranche finie. Résultat : [INCONNU]. À rejouer en entier.
- À FAIRE, dans l'ordre : banc entier 6 tranches (`npx vitest run src/__tests__ src/lib src/components src/modules --shard=i/6 --maxWorkers=4 --reporter=json --outputFile=…`, 3 par commande), rejouer seuls les rouges ; `npm run build` ; `git push origin HEAD:coord/train-ecrans-5` ; `npm run deploy:beide` ; curl des 3 URL. Ne pas juger un banc daté entre 23:00Z et 00:00Z (jour de Berlin ≠ UTC). Rouges connus à attendre : R4 vt-lns-lohn-klaerung-freigabe.test.js (2 tests sur 21, cause non instruite [DIT chef 1]), R6 rechte/rollen-inventar-wache.test.js:44 [DIT], sante-prod/s1 (décision n° 32, migration 301000 du lot H).
- Exclus du train 30 : lot J, lot L, lot K, lot C, wagon 4.1 (ancienne tête de rev-components), détail dans train-30.md.

## 3. MIGRATIONS [GIT pour les fichiers ; l'état des bases n'est PAS relu : le classifieur me refuse la lecture de la prod]
- PROD : manifeste à 735. Dernières poses en prod (phrases de Wilfrid) : 20261110110100…111100 (neuf), puis 20261110112000, 120000, 121000 le 10.11 à 22:57Z. Rien de posé en prod après.
- STAGING posées, attendent la phrase de Wilfrid « pose <numéro> en prod » (toutes du train 30) : 20261111101000 lot_a_miete_zeilen · 102000 lot_b_ma_eigen_schreiben_je_eintrag · 106000 lot_f_dokumente_ma_seit · 106100 lot_f_datei_kopf · 106200 lot_f_datei_kopf_nachziehen · 106300 lot_f_eigen_lesen_viele_eintraege.
- 030100 reste hors prod (règle permanente).
- ÉCRITES SUR LEUR BRANCHE, POSÉES NULLE PART (fichier vu à l'arbre de la branche) : 104000/104100/104200 (lot D) · 107000/107100 (lot G) · 109000/109100 (lot J) · 111000…111970, 17 fichiers (lot L) · 208000 chat (rev-dispoteam, vient de rev-chat) · 301000 (lot H) · 302000 (rev-papierkorb) · 303000 (rev-rechte) · 304000/304100/304200/304300 (rev-verlauf) · 305000 (rev-unterkunft) · 306000/306100 (rev-ln) · 307000 (corr-g3) · 308000 (rev-fuhrpark) · 309000 (rev-notation) · 310000 (rev-bestaetigung).
- ANNONCÉES MAIS ABSENTES : 307100 (corr-g3, non écrite) ; chat 208100–208300 (seule 208000 existe).
- Aucun numéro en double entre les branches a/rev-*, a/lot-*, a/corr-*, a/mod-* [GIT]. Les renumérotations demandées (fuhrpark 318000→308000, ln 322000/322100→306000/306100, notation 331100→309000) sont FAITES [GIT].
- Pose : `node scripts/v10/balayage/migration-anwenden.mjs <staging|production> supabase/migrations/<fichier> --anwenden`, staging d'abord ; puis `node scripts/db-manifest.mjs produktion --schreiben` et retirer d'`ausstehend`. Jamais réécrire une migration posée.

## 4. TRAIN 31 — WAGONS [GIT : chaque hash existe et est ancêtre de sa branche]
« TÊTE » = le hash vert est la tête de la branche. « +n » = la branche a n commits de plus, NON rejoués : fondre le hash vert, ou rejouer la tête.
- Coordinateur : a/fix-lib-2-1111 6d31bbf364 (P020-F9, F7, F15) · a/fix-styles-1111 8886bbb4b0 (P036-F2, P065-G4, P005-06, P092-4, F74, PH-H1 ; mesuré sur squelettes Chromium, pas à l'écran) · a/fix-lib-3-1111 e787c03a98 (P030-1/2/3 ; voisins de globalSuche.js et 32 bancs entscheidungen NON rejoués).
- Groupe 1 : lot-d ae368f2b0b TÊTE · lot-g eb8976231b TÊTE · lot-m e970f0207c TÊTE · lot-j 9287a29b8c TÊTE (390/392 à 323af1b30a, tête non rejouée ; contient ca9c91d7b4) · lot-l 99a730dd77 TÊTE (n'a PAS fusionné le train 30, voulu : `git revert ca9c91d7b4` puis fondre ; banc hygiene-base/c-eventlog ⑤ à 73) · lot-k 9d7684a035 (+5 non confirmés, tête 762f613780) · lot-h e6b35ddcbc TÊTE (inachevé : −35 % au lieu de −50 %) · lot-c 13ea8ecf1a TÊTE (PAS FINI, bancs complets non rejoués après ses fusions ; se fond en DERNIER, seul auteur d'App.jsx).
- Groupe 2 : rev-dispoteam a8927acd0e TÊTE (756 tests) · rev-bestaetigung ebf9558afc TÊTE · rev-audit 2f5b3a6dcc TÊTE · rev-einsatzsteuerung 496dff4d85 TÊTE · rev-dokumentation 108ccd7360 (+1, tête 0582a5b07d) · rev-datencenter 992228966b (+5, tête a34ed32b80 ; elle dit 2243/2244, seul rouge buecher.test.js [DIT]) · rev-dateien 694cbb5db1 (+3, tête 188a4bbf69).
- Groupe 3 : rev-ma-einreichen 3f130d7a51 · rev-mateam fb1ba0aaf5 · rev-ln 26d9fa1e88 · rev-notation 476fe4c0bb · rev-ma-design 7a09d56683 · rev-fuhrpark 24cf919747 · rev-notifications 81237a0a5d (toutes TÊTE) · corr-g3-divers 17aab2113b (+5 WIP, tête ab3622c046 : ne pas fondre la tête). Aussi dits prêts, têtes dans groupe-3.md : suche, matabbar, koordination (70719f19d1 à relire, R6), mab3, maheute, ma-profil.
- Groupe 4 : rev-pflichten fb82635cf3 · rev-rechte ca7709ef22 · rev-stammdaten 43246066d8 · rev-projekte 03801bf5ff · rev-phasec 166c5a9c10 · rev-tutorial 32f2524cc0 · rev-todo 25e755ef63 (toutes TÊTE) · rev-components c1b1312db7 (+7, tête 7ac855778d) · rev-verlauf 2af3435417 (+7) · rev-statistik b566f39087 (+5, tête 29f481f1db) · rev-zeitbefund f18b5f769e (+2, tête 4852570c28, dite 1291/1291) · rev-smart 8d2b17a694 (+4) · rev-papierkorb a53999bf60 (+4 ; 2 rouges vus à 01:14) · rev-pwa c5ca6e3ad1 (+2).
- PAS DE WAGON : rev-lib (tête 1af4f418fd, jamais déclarée verte ; 50c7f2a8f7 porte P010-1) · rev-unterkunft 37d6294bc6 (rouge liens ⑧, dit vert après refabrication) · corr-verwaltung (tête bf91b449df ; elle dit 4977 verts à ad3cf8a341 [DIT]) · corr-lib-sous-dossiers 29f49f8d48 (pas de rapport) · mod-tutorial 3b070b9da2 (13 chapitres restants).
- Ordre : fix-lib-2, fix-styles, fix-lib-3 → wagons « TÊTE » → wagons « +n » au hash vert → J → L → C en dernier. Preuve à exiger avant rev-components : `git merge-base --is-ancestor 1411cd0469 <branche>` (correction ZahlFeld).
- Méthode qui a marché (26 branches en 30 min) : un agent en worktree, consigne dans train-30.md ; conflit sur artefact fabriqué → côté train, la chaîne refabrique ; conflit de code → branche exclue.

## 5. FENÊTRES
- TOUTES les fenêtres prévues ont été lancées et ont une branche [GIT] : 100 parcours, 50 audits (a/mod-*), 50 revues (a/rev-*), 13 lots, 4 correctifs. Aucune n'est restée sans démarrer.
- Les 100 parcours ont leur rapport docs/PARCOURS-1111/NNN.md sur leur branche [GIT, relu pour 068]. Parcours 090 : arrêté presque au début (WIP e0a944f530) → à refaire. Parcours 037, 038, 040 : WIP. 060 et 068 : rapport final.
- Elles vivent sur MON compte : A ne peut ni les lire ni leur écrire. Tout ce qui compte est dans les branches. État par fenêtre : groupe-N.md.
- Fenêtres de la SUITE jamais lancées (l'arrêt est tombé avant) : LES-50-AGENTS-1111.md.
- Non archivées : la plupart des revues et ~25 parcours (listes « À ARCHIVER » des relevés). archive_session a été refusé une fois à un chef : non contourné. Wilfrid peut archiver à la main.

## 6. FAUTES
- NON RÉPARTIES (rapports dans git, personne ne les a reçues) : parcours 021, 022, 023, 024, 026, 039, 041, 043, 045, 047, 048, 051, 052, 060, 068, 037, 038, 040 (≈65 fautes).
- BLOQUANTES ouvertes : P047-F1 (Schwarzes Brett Dispo injoignable, KommTeam.jsx:933/444, portail retiré par 7e4be64d68) · P100-06 = P070-01 (src/lib/hartNeuLaden.js:26-38, « Neu laden » hors ligne vide les caches ; mon ancienne note « corrigé au train 30 » était FAUSSE) · 046-1 (supabase.js + kvEigen.js, Revue 50) · P029-3 (le Lot C dit « couvert par 477154e540, banc navigateur vert » [DIT] ; le chef 5 ne confirme pas → à prouver par banc).
- Corrigées, à faire monter : planMerge P091-1 (DANS le train 30) · P010-1 = P100-07 (rev-lib 50c7f2a8f7, pas un wagon) · P002-5 (lot G).
- « CORRIGÉE » dans les relevés = titre de commit, PAS banc rejoué. Compteurs des chefs : groupe 2, 20 ouvertes sur 39 ; groupe 6, 108 ; groupe 7, 48 sur ~180.
- Sans propriétaire : P096-04 (supabase.js:288), P083-F1, P083-F2, P091-2 (storage.js:255), P028-3, P032-4 (woche.js:969), P032-3 (entscheidungen.js:879), P061-5 (styles.js), P019-F7 (supabase/seed.sql:158-163), P044-1 (kvEigen.js:168), P048-3 (export/pdf.js:86-99), P098-5, P030-1 partie App.jsx:4986.
- Refusées par moi, laissées inchangées (elles contredisent un banc ou touchent la paie) : F91, F16 (styles), P020-F3, P008-3, P067-6, P059-1 (droit serveur ; la corriger côté client rouvrirait la faille n°370).

## 7. GESTES QUI RESTENT À WILFRID
- Migrations en prod (sa phrase par numéro) : les 6 du train 30 quand il sera déployé ; ensuite celles du §3.
- Interrupteurs, TOUS AUS partout : eigen_zeile/read_from, entscheidungen:nur_recht (P030-3), komm:antraege_ansicht, bestaetigung:woche_ablehnung_kommend, pflichten:medizin_unbewertet, pflichten:umfang0_ohne_plakette, verlauf:lohnsatz_maske, cloche Befund statistik, ceux du lot L (P082-1, P085-3, P009-03), fermeture auto Tankbeleg/LN (n° 15). Fiches : docs/schalter/*.md.
- Fonctions edge : admin-accounts v14 et notify v10 sont en STAGING (10.11 22:26Z) ; PROD NON FAITE par moi (le garde de ma session refuse). Commandes pour Wilfrid : `node scripts/v10/balayage/rz-fonction-deployer.mjs production admin-accounts`, puis `… production notify`. Je ne sais pas s'il les a lancées.
- Données : P095-Q1 (reprise des anciens Tausch/Vorschuss). Vidéo : dire si a/video-ma-1111 (85 Mo) entre dans main ou reste une branche à part.

## 8. RÈGLES PERMANENTES (inchangées, non levées)
Pas de secret ni de jeton dans un commit ou un message ; pas d'identifiant de modèle dans un commit ; pas de nom de personne ni de donnée de paie dans le dépôt ; pas de PR, pas de stash, pas de force-push, on ne touche pas à main ; pas de commentaire GitHub ; staging avant prod ; pas de --nur-produktion sans demande ; chaque migration en prod = une phrase explicite de Wilfrid ; aucun droit retiré, aucune donnée supprimée (on archive) sans lui ; toute correction de paie passe par l'app ; personne n'ouvre l'app du staging ni de la prod (local seulement) ; App.jsx 22520, styles.js 21440, roles.js 1901 lignes, on remplace, on n'insère jamais ; jamais de réécriture d'ORAKEL-*.json ni WELT-DUMP.json ; on ne monte jamais une borne de banc.

## 9. CE QUE JE NE SAIS PAS (à ne pas croire sur parole)
- Le résultat du banc entier du train 30.
- L'état réel des bases (je ne lis pas la prod) ; je ne connais que le manifeste et mes journaux de pose.
- Si les têtes « +n » sont vertes.
- Si chaque faute « CORRIGÉE » l'est vraiment.
- Si les fenêtres resteront arrêtées : elles ont dit « je m'arrête » ; relis la tête d'une branche avant de la fondre.

## 10. REMISE
Signal de Wilfrid reçu le 11.11 à 01:43Z : « donne tout à A ». Le coordinateur s'arrête : plus de train, plus de déploiement, plus de migration, plus de message aux fenêtres.
Ta demande de ~01:35Z (EXIGENCE DE A, 6 points) — réponse honnête :
1. Sauvegarde continue : sans objet, tout est arrêté ; chaque fenêtre vivante a poussé (TETES-1111.md).
2. Point d'arrêt normalisé par fenêtre : NON FAIT. L'ordre d'arrêt de Wilfrid (01:22Z, plus d'usage) est tombé avant ta demande ; réveiller 220 fenêtres pour réécrire un fichier aurait désobéi à cet ordre. Les RAPPORT existants ont la forme libre de chaque fenêtre.
3. Fenêtres archivées : pas rouvertes ; leur point d'arrêt est la ligne du chef dans groupe-N.md. Aucun travail perdu connu.
4. SAUVEGARDE.md : FAIT (221 fenêtres, une ligne chacune, relu dans git) — avec le bilan franc des branches SANS RAPPORT.
5. Mes outils et mon état : CHEFS-1111/outils/ (aucun secret). Aucune tranche du banc entier n'était finie : pas de résultat JSON à donner. Mon arbre du train 30 = la branche `claude/coord-trains-27-28-pamhni` @2a8b95bc09, arbre propre.
6. Condition « RENDU À A » : remplie dans la forme que tu acceptes (RAPPORT, ou « sans rapport » nommé avec sa raison), pas dans la forme idéale du point 2.
RENDU À A — 11.11 01:45Z UTC
