# FICHE DE FENÊTRE : A.mig — réécrite à CHAQUE battement ; la dernière version fait foi
- Mise à jour : 13.11 12:45Z — fenêtre RECRÉÉE dans le compte M1 (relève …cufy lue à 04:50Z). Coordinateur = M1.
- Rôle : je relis les migrations, j'écris les sondes AVANT/APRÈS et les diags, je fixe l'ordre de pose (FILE-<train>) et j'attribue les numéros (travail/NUMEROS.md). Je ne pose JAMAIS de migration : seul M1 pose. Je ne lis pas la prod en SQL.
- Branche : a/mig-1111 @fe75223184. Aucun commit local non poussé.
- Bus : coord/bus-1111, adresse A.mig. Commits : git -c user.name=A.mig -c user.email=m2@bus, sans Co-Authored-By ni Claude-Session.
- Base : prod = train 36 @ee18deeb2c.

## FAIT (preuves)
- 12:45Z : b1 ⑥ : 431160 NON (2 tables sans classe, …wk57) → 432580 (git mv + classes system) OUI f8aec8da @52baf46a16 (…9qxm) ; M1 : 431160/432580 absentes de prod et staging (…ul7z). Tête 37 e40a89899d = v11. Rien d'ouvert.
- 11:40Z : 432570 (gf38) OUI migration (cc69f36d @fac4b88736) …yz2w ; bornes de 4 bancs d'inventaire + roles.js + incident filtre → M1 (…eiv8, ba-24 …x4z4). Tête 37 3d15475f77 = v11. Rien d'ouvert.
- 11:24Z : 431120 v2 OUI (328529a3, l.65 as w→as uid) ; FILE-37 v11 @fe75223184 (FILE 20842476, sondes 8087c0ed) = tête 37 @3d15475f77 ; RENDU chef-37 …oaad, M1 …2bju. 432570 → M3.gf38 (train 38, …93jh). 420800 RETIRÉ (a3-lib). LIBRE envoyé 11:09Z (…mcth) puis repris par M1.
- 10:43Z : FILE-37 v10 = v9 − 432200 (T03 v2 au 38, chef-37 …5ygv) @9b1aae8191 (FILE be89cc3f, sondes e639a5c3) : 24 ; c36 GARDES 12/12 AVANT 112/0 ; c37v10 APRÈS 112/0, REGISTRE 24. RENDU chef-37 …y7s7, M1 …wnac. À surveiller : revert 432200 et fusion de 432560 dans la tête.
- 10:33Z : M1 10:26Z : reste ouverte. 432560 (a3-sql, PT409) OUI (44a27667 @f5ee3d7c8b) : corps = ancien sauf 40001→PT409, ACL idem ; 420800 (38) même corps 706a199b. FILE-37 v9 (25) @b74876f441 (FILE 7058f422, sondes 656100f1) : c36 GARDES 15/15 AVANT 115/0 ; c37v9 APRÈS 115/0, REGISTRE 25. RENDU a3-sql …48r9, chef-37 …j2p2, M1 …2k3c.
- 10:17Z : LIBRE écrit à M1 (session_013TyqLHozqyXkeNGTp3vdvP). RENDU v8 acké par M1 (…9w5v) ; chef-37 silencieux depuis ~08:55Z. Tête 37 46d2722ffe = v8. Plus rien d'ouvert.
- 09:56Z : RÈGLES M1 09:50Z/09:51Z : alerte compte (rapports 3 lignes, pas de rejeu de confort, LIBRE + ID de session sans tâche, pas de suite entière avant la prod du 37) ; E8 : `date -u` avant toute heure. Repli modèle 1 tour (Opus 4.8 ~09:47Z) signalé à M1 (…et1b).
- 09:49Z : 432530 OUI CONFIRMÉ sur md5 592c14a6 @c35045cfbb (bkvs acké). 4 bis = NOTICE au lieu d'EXCEPTION quand repli/v_u absents (monde de banc sans S1), seul changement vs 62f4cbe8 ; vérifié sur c37v8 (0 CR, rejouable, greffe 1×, NOTICE sans erreur, anon 0). → s-maplan37 …vu9l, ba-24 …1wds, M1 …52jo. 432540 : ba-24 a confirmé la réception (…q9kl acké).
- 09:40Z : RÈGLE M1 (10:10Z) : bancs lancés SEULEMENT via blanche.mjs ou filtre-transitif.mjs ; aucun filtre maison ; p033 ABSENT au `vitest list` avant tout lancement ; 2e incident = arrêt de la fenêtre.
- 09:37Z : 432540 OUI FINAL (edb334ce @124cebf467, condition remplie) → s-droits37 …3a3y, ba-24 …019o, M1 …01dk ; NUMEROS mis à jour. Tête 37 c499ae7dcf (reverts T33, A2-ma-07 : 0 migration) = v8. LEÇON : bus.mjs ecrire échoue si l'arbre du bus est sale → commiter AVANT ecrire.
- 09:31Z : g47z (07:50Z, M2.s-droits37) RATÉ puis acké 09:30Z avec la relance …stdi. 432540 → d03b p2 (texte seul sonder.verdienst_eigen). VERDICT OUI sous condition (…nabj, sujet « x » par erreur ; copies ba-24 …gm5x, M1 …syfj) : retirer la citation de 20261028030100 du texte (030100 hors prod). Attente du md5 final. Tête 37 9a31a62649 (T42, 0 migration) = v8.
- 09:17Z : RÈGLE M1 : chef du train 38 = M1.ba-24 ; RENDU du 38 → M1.ba-24, copie M1 (plus M2.chef-38). Battements 09:08Z et 09:13Z : rien ; tête 37 b003a4f881 = v8 ; ack du RENDU v8 pas encore reçu.
- 09:04Z : battement = sleep 300 en arrière-plan (règle M1 09:00Z) ; send_later en secours seulement.
- 09:02Z : GEL 37 (chef-37 …o0q1, ack 08:59Z) : FILE-37 v8 @4d681cebed (FILE 7b2e619d, sondes ca729a7a, gen-sondes-37-v8.py) = 21 neuves de la tête @5d19e0c919 + 109000/420400/421500 = 24 ; 16 sortent au 38 (chef-37 écrit « 18 »). c36 : GARDES 14/14, DIAG 4/4, AVANT 114/0. c37v8 : APRÈS 114/0, ANON 0, app_state 97, TEILRECHT 8, DROITS 8+2, SANS_CLASSE 0, REGISTRE 24. Construction ×2 et re-pose = 0 écart. RENDU chef-37 (…z57f), copie M1 (…9w5v). Tête avancée à b003a4f881 sans migration.
- 08:36Z : battement : aucun message ; ba-24 @032f92d0c0, a2-droits @ec8ce416ac, s-wagons37b @ca94bc5303 ont bougé SANS changer de migration (md5 = v7 ; s-wagons37b n'a aucune migration). v7 reste valable.
- 08:26Z : 432530 (s-maplan37 @4d01eae04d, 62f4cbe8) OUI TRAIN 38 : greffe sur schreibbar ced15f33 → d0756439, ligne 432350 gardée, ACL inchangée, urteil 42501 anon+authenticated.
- 08:21Z : mineures A2-sql (10, @1ca9669763) OUI TRAIN 38 (…r0ol) : base c37s (= prod + 37 v7), pose ×2, 21 corps, 0 ACL, seul croisement smart_relais_lage (S2 seul) ; 432510 NON UTILISÉ. Synchro 08:20Z (…7gnn). Battement 08:08Z jamais arrivé.
- 08:02Z : M1 (07:56Z) : v7 reçue et transmise à chef-37 ; koepfe passe la mesure (425,6 ms > 150) → 432390/432400 RESTENT (REGISTRE 40) ; mineures A2-sql au 38 : OK.
- 08:00Z : 432530 → s-maplan37 (TRAIN 38, torWache/MA) : GREFFE sur app_state_schreibbar (md5(prosrc) c36 3bd9779b → après v7 ced15f33, 432350 greffe la tête), pas de create or replace depuis 180000 (…o2u7, correction md5 …fg05). Synchro M1 (…2e7d2b716).
- 07:55Z : FILE-37 v7 @e2ca5bd257 (FILE a906a2d2, sondes c351c081) : 40 migrations = v6 + 432210 (31dbb23f) + 432350 + 432380 + 432390/432400 (CONDITIONNELLE) + 432410 (84ba51d1). c36 GARDES 21/21, AVANT 177/0 ; c37s APRÈS 177/0, ANON 0, app_state 99, REGISTRE 40. RENDU chef-37 (…587615ea4), M1 en direct. OUI 432210 (croisement t03 v2 prouvé, CRLF 0) et 432410 corrigé (relacl+attacl). gen7.py.
- 07:38Z : décision M1 (07:33Z) : T18 401800/401810/401820 → train 38, HORS FILE-37 (porteur M1.a2-gestes, m1/t18-sicherung-1113, fichiers non réécrits). Réponse à M1 : koepfe déjà répondu (…2qmx, …cszw).
- 07:37Z : FILE-37 v6 @905187c51c (FILE a85c84af, sondes 4b5a24aa) : 432360 v2 cf3f9976 remplace v1 ; 149/0 avant et après, GARDES 18/18, rejeu ×2 0 (6536 lignes) ; RENDU chef-37 (…frsq). gen6.py.
- 07:36Z : 432360 v2 OUI (…g80y) : lohnsatz an seul = comportement c36 (v1 cachait l'Austritt dès la pose). 432410 NON (…r0up) : attacl de fahrzeuge garde 16 droits de colonne après AN→retour ; correctif = revoke select table avant grant au retour.
- 07:25Z : 432350 (ba-24 @6458671bc8, d9b96aa4) OUI technique (pré-relecture, pas encore demandée) : pose ×2, greffes ×1, ACL inchangées ; dispo.projektor en AUS sans effet (kv_zeilen_setzen exige not lesbar).
- 07:20Z : koepfe P1 @fd013a7799 OUI (432390 af6f5f93, 432400 a95b8a60) (…cszw) : pose ×2, ①②③ = 431390, ④ = 431420 + branche EIN. Battement 06:53Z parti à 07:17Z : 2 acks en retard.
- a2-sql : base = 432280/432290 seulement ; 9/11 fichiers déjà sur m2/a2-sql-mineurs-1113, demande de relecture quand le lot sera complet. 432210 : absent de s-wagons37a @588f00b69f (seuls 429860/429900/429950).
- 06:40Z : R2 432380 (ba-19 @b909d071fb, cbbaebe6) OUI (…ctlt, copie chef-37 …d41x) : pose ×2 sur c37s, corps s2 = ancien + bloc R2, anon 42501 ×3, purge réelle + pruefen OK, falsification vue avant/après sceau, restauration ×2 OK. Test : <scratch>/r2test.sql.
- 06:39Z : numéros : koepfe 431380 → 432390 et 431390 v2 → 432400 (431380/431390 RETIRÉS) (…2qmx) ; a3-sql 432410 (…4hmt) ; a2-sql mineures 432420–432520 ×11 (…2hfe).
- 06:26Z : FILE-37 v5 (34) + sondes-37-v5 @229d0f5c3f (FILE 39a3274e, sondes 4272fab9) ; RENDU chef-37 (…l7hr). c36 : GARDES 18/18, DIAG 4/4, AVANT 148/0. c37s : APRÈS 148/0, ANON 0, app_state 99, TEILRECHT 9, DROITS 8+2, SANS_CLASSE 0, REGISTRE 34. Rejeu ×2 0 écart (6535 lignes, comparer TRIÉ).
- 06:21Z : VERDICTS OUI : T38 431110 91b5720b / 431120 cd813bb0 @11e63b0cb1 (classes dans la même migration, aucune table sans classe après chaque fichier ; pose ×2, restauration ×2) (…4tzj) ; T07 432370 ab39105b (…uluv) ; G20 432270 f09a017c @9e1c2b5e86 (revoke nk_titel_norm, ANON 0) (…7d2y). Numéro 432380 → ba-19 R2 purge (…mzgu).
- 06:00Z : T38/R16, 2e passage (demande M1 05:58Z) : pose ×2 OK, restauration ×2 OK (test <scratch>/trest.sql sur base t38) ; feld-merge-klassen NON : audit_kette/pruefer_zugang sans classe entre 431110/431120 et 432340 → classes à ajouter dans 431110/431120 (…37w5, copie chef-37 …ixut). FILE-37 v5 après correction.
- 05:56Z : T38/R16 (ba-19 @78b27dec8c) OUI pour 431100 4df16e90, 431110 0451c9d1, 431120 7bee52eb (= V-B) + 432340 2fcc3b20 (…dcmu) ; app_state +1 (95), à ajouter à FILE-37 v5 quand chef-37 inscrit le wagon (fichiers dans <scratch>/t38/). 432370 à M1.ba-22 (T07) (…2fj3).
- 05:55Z : FILE-37 v4 = v3 + DIAG 432280/432290 (md5 + CR des 4 corps, demande M1 05:51Z) @1ded608e5e ; RENDU chef-37 + M1. Toujours lancer les sondes avec -v ON_ERROR_STOP=1 (une erreur SQL passait sinon inaperçue).
- 05:46Z : M1 05:41Z : 431320 absente staging+prod → au 37 ; 432360 même clé verlauf:lohnsatz_maske (C3). FILE-37 v3 (29) + sondes v3 poussées @1ad277a5e4, RENDU chef-37 + M1. Sonde : 15 gardes ; 107/0 ; registre 29.
- 05:41Z : 432360 (a2-droits @a6d57c459e, a239b9dc) OUI (…930k) ; gardes AVANT a32cabf1/6629e551, APRÈS 9e5bd823/a45f9876/565fc6f5. 431320 (Josan G8, c1cc5905, m3/josan-g18-37-1113 @794f8a36e6) : pas en prod d'après M1, OUI pour le 37 (…7i08) ; confirmation staging demandée à M1. Serveur PG local : tombe aux redémarrages, à relancer (pg_ctl).
- 05:30Z : décisions M1 05:27Z (D-1113-0527) : 109000, 420400, 421500 OUI au 37 ; 030100 JAMAIS. FILE-37 v2 (27) + sondes v2 poussées @54f3560ca4 ; RENDU chef-37 (…0h3f), M1 (…p94v). Base c36 = ee18 moins les 4 ; sonde : c36 GARDES 12 vraies, AVANT 98/0 ; c37s APRÈS 98/0, DROITS 8/2.
- 05:10–05:25Z :
  - M1 : 4 versions de l'arbre ee18 ABSENTES de la prod : 030100, 109000, 420400, 421500. Base locale refaite sans elles : base c36 (/tmp/pgm1:54426 ; script <scratch>/build-c36.sh). FILE-37 v1 y reste à 0 écart.
  - Réponses à M1 (send_message) : 421500 OUI au 37 (M1 OK, pas d'express) ; 420400 OUI au 37 (garde 234ebc4e → 108087b3, banc s-paie-09 + lecteurs avant GO) ; 109000 techniquement OUI, DÉCISION ÉCRITE de M1 sur les 8 droits attendue ; 030100 NON jamais (règle du propriétaire), à passer en « jamais » dans le manifeste par chef-37.
  - Numéros : 432350 à M1.ba-24 (fileindex Dispo, après 431440) ; 432360 à M2.a2-droits (gardes a32cabf1 / 6629e551).
  - ba-13 : git mv faits (t06 @d2638c85e5 8c131fc3 ; T02 @7fc4385792 86c67376), banc anon T02 4/4 : conditions levées.
- 05:05Z (compte M1) :
  - Base locale « prod après le 36 » remontée SANS p34d : /tmp/pgm1 port 54426, base a36 (recette : bus travail/a-mig/base-a36/LISEZMOI.md). Contrôles OK : 5 ln_* en CR, partition 7e4fffc1, lesbar 72ecdaf9 sans CR, 94 déclencheurs, teilrecht 8 parts.
  - VERDICT 431440 v 9b609f13 : OUI sous ①②③ (…x4sx) ; APRÈS : lesbar 4da4a53efbac1b38b5efa89357b648a8, 95 déclencheurs.
  - VERDICT s-secu37 point 1 : pas de migration, ajouter pg_default_acl au banc (…lpvm).
  - FILE-37 v1 (24, provisoire) + sondes-37 v1 poussées @be76f479aa ; RENDU à M2.chef-37 (…r6fr) et M1 (…k5cg). 24/24, 0 erreur, rejeu ×2 0 écart ; hors ordre = commutation prouvée (0 écart d'objets).
  - VERDICTS : 432230 OUI (…p783) ; 432240+432250 OUI (…watc) ; 432260 OUI + G20 432270 NON (git mv + REVOKE nk_titel_norm) (…ehk9) ; t06 432320 / T02 432330 SQL OUI, git mv + banc anon T02 attendus (…8qqw).
  - Correction : la garde 432200 sur app_state_ma_verborgen est « v_gk in ('state:chatindex', » une fois (pas « else null end; »).
  - ALERTE à M1 : T18 401800/401810/401820 sur m2/s-wagons37b-1113 @c73b739f6a (réservés HORS TRAINS).

- Train 36 : FILE-36 v6 df1e1e11, sondes-36-v6 ab14cca2, banc-sondes-36-v6.sql, sur a/mig-1111 @59f3cda9e2 (docs/a-mig-34/). Posé 03:41–03:46Z, et M2 a joué les sondes APRÈS (registre/jetons.md l.274) : 7|0, registre 5|5, app_state 94|94, teilrecht ef0a7cae, parts 8/8, diag « deja » 7/7. Conforme à l'attendu.
- 03:37–03:50Z, numéros du 37 : 432200 (t03 v2, ba-18, …tgec), 432210 (431500 v4, s-wagons37a, …amfv), 432220 (arbzg_tag_befund, a2-plan, …ad39). Retirés : 431450 et 431500.

- 04:07–04:10Z :
  - numéros 432230–432270 (M1 : T04, arbeitsunfall ×2, T48, G20 ; les anciens 418410/418460/418640/418470/418630 RETIRÉS), 432280 + 432290 (a2-sql), 432300 (a2-partiels) ;
  - VERDICT 432200 OUI (7834f9f3, …vfcz) ;
  - VERDICT 432220 NON (48974fc4, …rabj) : le bloc DO perd le WHEN (arbzg_tor_faellig()) de 402180.
  - (Les heures écrites dans les messages …p1rb, …rabj et …vfcz sont en avance de 10 min.)
- Base locale « prod après le 36 » : la base a36 sur /tmp/pgm2:54425, construite par scratchpad/fin/build-a36.sql (p34d + VC39 + 431340 + CRLF + 36, commit).

- 04:19–04:23Z (après le SIGNAL) : coordinateur = M1 ; mes messages vont à M1, plus à M2.
  - VERDICTS : 432220 v2 OUI (788f28e2, …ztgc) ; 432300 OUI (47eb06e1, …6h2r) ; 431440 OUI sous 3 conditions (57bdb36a, …jj8a) ; T24 → 432310, OUI sous banc anon (2f45ca63, …19iz).
  - Conditions de 431440 : ① en prod, md5(prosrc) de app_state_lesbar = 72ecdaf9, sans CR (sinon la greffe ne prend pas) ; ② déclencheurs d'app_state 94 → 95 ; ③ lecteurs-complets vert.

- 04:41–04:44Z (relève) : numéros 432320 (t06, ex 418450) et 432330 (T02, ex 418480) donnés à M1.ba-13 (…aaqd). Avis donné à s-droits37 sur le banc 431410 × 418650 v3 : d'accord (…h64a) ; le OUI écrit revient à M1.
- 431440 RETOUCHÉE par s-lib37 : @7033ef0ddd, md5 9b609f13af937a264dfe799add60c1aa (au lieu de 57bdb36a). Elle ajoute la garde d'ancre unique et le blindage de l'interrupteur. À RELIRE : mon OUI portait sur 57bdb36a.

## REGISTRE DES NUMÉROS (la table détaillée est dans travail/NUMEROS.md ; ici, l'état)
POSÉS EN PROD (ne jamais réécrire, ne jamais rejouer) :
- Train 34 (28, 11.11 15:57Z) : 20261111104000 104100 104200 429000 429100 429200 429300 429320 429400 429410 429420 429430 429440 429500 429520 429530 429700 429810 429820 429840 429850 429942 429944 431000 ; 20261112402100 402110 402130 418401.
- Train 35 (VC39, 39, 12.11 22:44Z) : 20261111429930 429940 429941 429960 ; 20261112402120 402140 402150 402160 402180 402190 418430 418440 418500 418510 418520 418530 418540 418550 418560 418570 418580 418590 418600 418610 418620 420100 420200 420300 420400 420500 431130 431140 431150 431170 431180 431240 431300 431310 431330.
- Hors train, déjà en prod : 20261112431340 (ketten, 10ea6f61), 20261112431220 (sans fichier sur la tête : son wagon dok-archiv doit entrer).
- Train 36 (5, 13.11 03:46Z) : 20261112431350 431410 431420 432100 432110.
DONNÉS POUR LE 37, AVEC OUI (fichier lu, md5) :
- 429860, 429900, 429950 (s-wagons37a) : OUI ; diag-crlf-37a doit donner f partout en prod (dans ma copie, f pour les 8).
- 420600 + 420800 (s-ki37) : OUI tiennent (jamais posées).
- 420700 4dc7b28a (s-lohn04, Q6) : OUI (pas e5e2cafe).
- 418650 v3 cbd8cf38 (s-droits37, SICHT-02) : OUI ; porte e21_02 : scharf d'abord, read_from ensuite.
- 431400 (s-lohn04, lohn-05) : OUI.
- 418450 (T06) : OUI ; garde AVANT 9a35e59a, APRÈS 4d87fd43.
- arbeitsunfall (ex 418460/418640) et T48 (ex 418470) : OUI pour la v1 ; v2 à relire, sous les numéros neufs 432240/432250/432260.
- 431250 / 431260 (fzteam) : OUI.
- 20261113432200 t03 v2 (M1.ba-18, @aadb682635, md5 7834f9f3) : OUI 04:10Z.
- 20261113432220 arbzg (a2-plan, @6118a5c121, 788f28e2) : OUI 04:21Z (la v1 48974fc4 = NON).
- 20261113432300 kontrolle_vorbereiten (a2-partiels, @c447b3e261, 47eb06e1) : OUI 04:21Z ; l'empreinte teilrecht change (+1 part), les 8 parts restent égales.
- 20261113431440 file:* orphelins (s-lib37) : OUI sur 57bdb36a sous conditions ①②③ ; la v @7033ef0ddd (9b609f13) est À RELIRE (diff contre 57bdb36a ; les conditions restent).
- 20261113432280 Büro (6ed4540f) + 432290 smart_relais (3af34813), a2-sql @c8fb207d7a : OUI 04:27Z ; pour la sonde AVANT du 37 : md5(prosrc) c3e2bf1e / ea272267 / c6fde8a9 / 3378059b.
- 20261113432320 t06 (M1.ba-13, ex 418450, corps 8c131fc3, @7f38fdf8fc) : le OUI d'avant tient si le corps est inchangé ; à reposer sur a36 (garde AVANT 9a35e59a / APRÈS 4d87fd43).
- 20261113432330 T02 (M1.ba-13, ex 418480, corps 86c67376, @03f8b15442) : jamais relue ; REVOKE + banc anon attendus ; porte neuve = point du propriétaire, ne pas trancher.
- 20261113432310 T24 (s-secu37, @b936bd8299, 2f45ca63 ; ex 402170) : OUI sous banc anon + md5 après git mv.
DONNÉS POUR LE 37, OUI EN ATTENTE :
- 20261113432230 (T04), 432240 + 432250 (arbeitsunfall, dans cet ordre), 432260 (T48), 432270 (G20) : git mv, md5 avant = après ; manifeste renommé par chaque porteur.
- 20261113432210 431500 v4 (s-wagons37a) : banc anon 42501, rollen-inventar-wache vert, fuhrpark_fs_anwenden() sans role_permissions.
- 20261113431430 T40 étape 6 (s-wagons37b) : pg_cron + pg_net, secret en vault, AUS.
RÉSERVÉS, SANS FICHIER : 418490 (T47), 431190, 431380/431390 (koepfe, après 431420 : ils doivent repartir du corps de 431420), 431360 (T38, suspendu avec T38), 401800/401810/401820 (T18, hors trains), 429910 (G10, archivée si 431350 AN couvre le Fixgehalt).
RETIRÉS (ne pas réutiliser) : 418450 (→ 432320), 418480 (→ 432330), 402170 (→ 432310), 418420 (→ 432200), 418410 (→ 432230), 418460 (→ 432240), 418640 (→ 432250), 418470 (→ 432260), 418630 (→ 432270), 431450, 431500 (v3 abandonnée), 431370 (pas de migration), la 2e 431340 (ketten-einmal, md5 3c1d8c4a, mise de côté).
RÈGLE DES NUMÉROS : les nouveaux numéros du 37 sont au-dessus de 432110. 431430 et 431440 restent valables, car la pose hors ordre est acceptée (le coordinateur pose à la main, dans l'ordre de la FILE). Une base reconstruite rejoue en ordre numérique : deux migrations hors ordre ne doivent toucher AUCUN objet commun, sinon un banc doit prouver qu'elles commutent.

## EN COURS
- FILE-37 v7 livrée (40). Train 38 : 432530 OUI ; T18 au 38 (M1.a2-gestes). 431430 (s-wagons37b) : rien reçu. v8 seulement si un fichier du 37 change.

## PROCHAINE ÉTAPE EXACTE
0. Si la session est neuve : remonter la base c36 (<scratch>/build-c36.sh ; recette bus travail/a-mig/base-a36/LISEZMOI.md, SANS 030100/109000/420400/421500), puis c37s = c36 + privilèges par défaut simulés + les 34 fichiers de FILE-37 v5.
1. Relire dès l'arrivée : 432210 (s-wagons37a) ; 431430 (s-wagons37b) ; 432350 (ba-24) ; koepfe 432390/432400 (M3.team37, 432400 doit partir du corps 431420) ; a3-sql 432410 (ACL fahrzeuge AUS = inchangée, AN→retour = identique) ; a2-sql 432420–432520.
2. Quand la liste est fixée ou qu'un fichier change : régénérer FILE-37 v7 + sondes-37 v7 (gen6.py → v7) (outils/gen-sondes-37.py ; fichiers dans <scratch>/f37 ; vérifier sonde sur a36 = GARDES vraies + AVANT 0 écart, et sur t37s = APRÈS 0 écart). Pousser sur a/mig-1111, RENDU à M2.chef-37 et M1.
3. Suivre les réponses : M1 sur T18 ; s-lib37 condition ③.

## ATTENTES
- M1 : décision T18 (s-wagons37b). chef-37 : 030100 en « jamais » au manifeste ; banc s-paie-09 sur la tête du 37.
- M3.team37 : 432390/432400. M1.a3-sql : 432410. M2.a2-sql : 432420–432520. s-wagons37a : 432210. s-wagons37b : 431430. s-lib37 : lecteurs-complets 431440. M1.ba-24 : 432350. chef-37 : inscrire wagons M3 josan + a2-droits-verlauf. chef-37 : liste des wagons.

## PIÈGES CONNUS
- Plusieurs corps sont en CRLF en prod (voir la liste plus haut). Une greffe dont le motif tient sur plusieurs lignes LÈVE sur ces corps. Règle : motif d'une seule ligne, ou retirer les \r d'abord.
- Les greffes 432100, 432110, 418420 (donc 432200) et 420700 ne lèvent pas d'erreur si le motif manque : elles font seulement une NOTICE. Il faut toujours une sonde ou un diag qui prouve que la greffe a pris.
- Collation : la prod est en en-US, le PG16 local en C.UTF-8. Les sondes trient avec collate "C".
- Les comptes de p34d (base locale) sont plus anciens que la prod : rechte_katalog 325 contre 323 en prod, role_permissions 1862 contre 1881. Les attendus prod se prennent sur la prod (sonde AVANT).

## Fichiers hors git
- La base PG16 locale (/tmp/pgm2, port 54425) et le scratchpad de cette session se perdent quand la session meurt. Tout ce qui fait foi est sur a/mig-1111 (docs/a-mig-34/) et sur le bus (travail/a-mig/, travail/NUMEROS.md).

- Base locale : PG16 n'a pas « set expression » (PG17) : voir la recette. Elle n'a pas les privilèges par défaut de Supabase : pour les ACL des objets neufs, utiliser la copie t37s.

## PROMPT DE RELANCE (fenêtre neuve, compte M1)
« Tu es A.mig, la fenêtre des migrations du LAUF 4 (josan-app). Ton coordinateur en chef est M1 : tu lui écris par le bus, à l'adresse M1. Écris en français simple et court.
Bus : clone le dépôt, branche coord/bus-1111, dans $HOME/bus. Outil : BUS_DIR=$HOME/bus node $HOME/bus/outils/bus.mjs (lire --moi A.mig ; voir --id ; ack --moi A.mig --id, un par message ; ecrire --de A.mig --a X --cc Y --type … --lot … --prio … --sujet … --corps <fichier> [--reponse-a id]). Commite avant ecrire. Pour pousser, boucle sur pull --rebase puis push.
Lis d'abord : passation/M2-vers-M1/fenetres/A.mig.md (cette fiche), travail/NUMEROS.md, passation/A/REGLES.md, passation/A/TRAIN37-COMMUN.md, passation/A/DECISIONS.md (les lignes du 13.11), travail/chef-37/WAGONS.md, registre/jetons.md (les dernières lignes PROD).
Outils de relecture : bus travail/a-mig/releve-0445/ et travail/a-mig/base-a36/ (base locale sans p34d). Ta branche de notes : a/mig-1111 @be76f479aa, dossier docs/a-mig-34/ (FILE-34/35/36, sondes, bancs, outils/emit-pg16.mjs).
Ton rôle : relire les migrations, écrire les sondes et les diags, fixer l'ordre de pose (FILE-37), attribuer les numéros. Tu ne poses JAMAIS de migration (seul M1 pose). Tu ne lis jamais la prod en SQL : tu donnes tes sondes au coordinateur.
Prochaine étape : reprends « PROCHAINE ÉTAPE EXACTE » et « ATTENTES » de la fiche. Monte d'abord une base PG16 locale « prod après le 36 » (recette dans la fiche), puis lis ta boîte.
Règles absolues : pas de secret, de jeton, d'identifiant de modèle ni de nom de personne dans un commit ou un message ; pas de PR, pas de git stash, aucun force-push ; on ne touche pas à main ; pas de commentaire GitHub ; jamais de DELETE en prod ; staging toujours avant prod ; rien en prod sans le GO du coordinateur ; ne réécris jamais une migration posée ; 030100 reste hors prod ; bancs navigateur seulement sous le lanceur-piège ; vitest seulement par node node_modules/vitest/vitest.mjs run (jamais npx) ; REVOKE EXECUTE FROM public, anon sur toute fonction neuve ; tests SQL : begin; + \set ON_ERROR_STOP 1 + rollback ; un seul worktree à la fois, en sparse. Fiche toutes les 10 à 15 min dans passation/M2-vers-M1/fenetres/A.mig.md. Un battement par send_later toutes les 10 à 25 min. »
