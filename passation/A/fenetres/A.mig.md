# A.mig — reprise par la JUMELLE M2.mig-a (compte M2, session_01CJuqpnR9bZaRQxEphSxbwS) — 13.11 03:51Z

## ÉTAT DE LA JUMELLE (à lire d'abord)
- 03:37–03:51Z :
  - TRAIN 36 EN PROD @ee18deeb2c (M2 …cy6j) : 431350, 431410, 431420, 432100, 432110 ; APRÈS conformes (7|0, 5|5, app 94).
  - Numéros du 37, au-dessus de 432110 désormais : 432200 t03 v2 (M1.ba-18) ; 432210 431500 v4 (s-wagons37a) ; 432220 arbzg_tag_befund (a2-plan).
  - Retirés : 431450 (donné à 03:37Z, sans fichier) ; 431500 (v3 abandonnée, jamais posée).
  - t03 manifeste : renommer la clé ausstehend 418420 → 432200 (commande donnée à ba-18).
  - À relire : 432200, 432210, 432220, 431430, 431440 (fichiers + md5).
- Main prise à 12:07Z après « PASSÉ A.mig @b62a48cf87 » (…i4bb). Adresse bus inchangée : A.mig. Je relis, je ne pose rien.
- Notes : a/mig-1111 @a242424139 (docs/a-mig-34/RELECTURE-1112-jumelle-*.md ; outil docs/a-mig-34/outils/emit-pg16.mjs).
- Base locale PG16 : /tmp/pgm2, port 54425. w0 = prod 5c0d490e0d ; n28 = w0 + les 28 du 34. Perdue si la session meurt (recette dans la note).
- Verdicts envoyés 12:16–12:23Z :
  - 431220 : OUI (…gpo2) ; sonde avant prod md5(prosrc) = f3a4cb18…, après = 0e8420ef… ;
  - 418530 : OUI (…sq6m) ; sonde après pose obligatoire ;
  - 418480 T02 : OUI, branche rouge c-eventlog ⑤ 77→78 = acte au montage (…je3o) ;
  - 420400 : NON, revoke anon demandé à M2 (…eahn) ;
  - 431130 : le OUI d'A.mig et celui du propriétaire tiennent tous deux (même md5 f73748dd).
- 12:55Z : 431200 W1 : OUI (…x07d). T18 401800 : OUI sur le fond, PAS en prod avant le manifeste m02, la fusion de la prod et la mesure de croissance ; le cron s'arme dès la pose (…ukpb).
- 12:38Z : 418530, nouvelle tête @c7188a84cc, md5 inchangé : OUI tient.
- Base locale : relancée à 12:53Z (le serveur s'était arrêté) ; bases w0, n28 intactes.
- 13:18–13:23Z : 34 OUI confirmé sur prod ed7fbec01e + 431220 (sonde inchangée, tout vrai) ; 420400 v2 OUI ; T25 431300 NON (restauration = perte silencieuse) ; 431140 t12 6/6 ; T18 v2 pas prête (décisions M2 non appliquées).
- Base fidèle : p34d (droits par défaut Supabase). Notes a/mig-1111.
- 13:41–13:50Z : T18 v3 401800 (696cbf22) OUI ; 431140 (077a41e1) et 431180 (45d12fc2) OUI formels ; T25 431300 OUI seulement avec une 431310 correcte, 431310 v2 (5f6dc796) NON : insertion par ordre alphabétique, donc FK fille avant mère et restauration annulée (prouvé projekte ← nachtraege). DÉFAUT PROD D'AUJOURD'HUI : la restauration perd en silence une table fille (prouvé). 418550 OUI ; 418570 OUI ; 418590 OUI (remarque garde g2) ; c2 rouge m02 ; 418580 pas encore demandée.
- Disque : un worktree complet pèse 2,6 Go. N'en garder qu'UN à la fois (sparse sans docs/handbuch). Bases gardées : w0, w0d, p34d.
- 14:01–14:25Z : T25 v3 (e93017b6) NON (sans tours) → T25 finale @a789292b53 : 431300 (15314344) + 431310 (7c9cd169) OUI, ENSEMBLE, tours FK prouvés, 61/61. Plan 418600 OUI (diff, garder segmente, create or replace). uk-01 : voie (ii). Numéros 431240 et 401810 libres, à inscrire par M2.
- 14:26–14:44Z : 401810 (33d42fe4) OUI ; 431240 (aaa1c83c) OUI ; 431150 (c7125628) OUI ; lot it.fails : 418560 (957c37d4), 418610 (89e94bdc), 418580 (0fc055bb, +2 déclencheurs) OUI ; 418630 G20 (5ffebd30) OUI, branche rouge (c-eventlog, m02).
- 14:45–15:00Z :
  - tri de la boîte A envoyé (…64kj, 32 lignes) ;
  - 418620 pd-05 (4b8ccf9a) : OUI (…urhk) ;
  - 431320 G8 (c1cc5905) : OUI, manque l'entrée ausstehend au manifeste (…088b) ;
  - 431330 gs0-d1 (0048b964) : numéro confirmé, OUI (…9rcp) ;
  - 431250 fzteam (0cd4993c) : numéro confirmé, OUI, la ligne « Retour : delete » n'est pas un chemin (…tsux).
- ORDRE 4186xx posées APRÈS 4313xx : migration-anwenden accepte, mais une base reconstruite rejoue en ordre numérique. Règle : les deux doivent commuter (aucun objet commun). Tout ce qui est relu commute.
- MONTAGE 35, c-eventlog = UNION : 77 +2 (418580) +1 (418620) +1 (431330) = 81, +418630 si besoin.
- 15:04Z : 418540 dat-04 (70182497) OUI (…g5ke) ; numéro 401820 confirmé (…no07) ; copie du verdict fzteam à A.u-app3 (…dun2).
- 15:22–15:27Z :
  - 418630 : le numéro reste ; la v2 ne doit pas toucher app_state_ma_projektion, greffée par 418420 (…w2k2) ;
  - 429930 v2 (f3658918) : OUI, corps identique à la v1 (…xub6) ;
  - 401820 (1b46223b) : OUI, mesurer en staging la durée du plan et des tranches (…3m1t) ;
  - 418580 v2 (b8d87f4a) : OUI, WHEN (…gsxa) ;
  - 418600 v2 (c23a65bd) : OUI, parité 8/8.
- MONTAGE 35 : c-eventlog = UNION 83 (418580 +2, 418620, 431330, 418540, 418630).
- Dans les en-têtes de fzteam et de 418600, le retour arrière prévoit un « delete ». Ce n'est pas un chemin : on passe par l'interrupteur, et la ligne reste.
- 15:40Z : 418600 v3 (a9d3beea) OUI (…896m) ; 418630 amendée (9fc7a571) OUI, branche AUS = corps de la prod, projektion intacte (…mhch).
- 15:57Z : FILE-35 + sondes-35.sql sur a/mig-1111 @99719d0594 :
  - 54 fichiers, ordre numérique, 0 erreur sur p34d ;
  - app_state 82 → 98 (90 sans les candidats C) ;
  - sonde de 229 objets ;
  - trg_00 ≈ 3 % (mesuré sur PG16).
- Pour reproduire : scratchpad f35/ (les 54 fichiers), sel35.txt (choix des md5), sondes-35.sql généré par diff AVANT/APRÈS (snap35.sql).
- 16:03Z (M2) : le 34 est EN PROD, 28/28. Au staging, le corps de lohn_ma_uuid diffère : il ne partait pas du même corps que la prod, ce n'est pas un défaut de pose.
- 16:05Z :
  - 431500 fuehrerscheine étage 1 (fefebc6e) : numéro définitif, OUI (…8i03) ; bascule en 2 gestes (interrupteur + anwenden) ;
  - FILE-35 v2 sur a/mig-1111 @8e214c246d : 52 fichiers (418630 et 431250 sortis), app_state 82 → 97, sonde v2 de 223 objets (…snwm).
- Règle M2 : jamais npx ni npm exec dans un banc.
- 16:17Z : 418580 (5c40317b) et 418620 (8beb08af) re-OUI (…at9w) ; FILE-35 v3 sur a/mig-1111 @fbaaf2a7eb, envoyée à A.chef-train (…axr4, gel 18:30Z) ; sonde v2 inchangée.
- 16:20Z : ordre 429500 → 429930 juste (…bkdk). LOT L : version corrigée 111700/111920 confirmée EN PROD par M2 (4 md5), clos (…0axm).
- 16:37Z :
  - wagon SMART @2f9a8eeb88 : md5 égaux à la FILE-35 ; manifeste 402180 juste (…, à compléter au remesurage) ;
  - 418630 v3 (e601c094) : OUI technique, hors 35.
- 431500 : le contenu CHANGE (projection TL/EL, md5 local annoncé 025ec23e), mon OUI de l'étage 1 ne vaut pas pour elle. J'attends le RENDU.
- Hotfix LN (chef-lib-a) : un numéro en priorité 1 s'il en demande un.
- 17:03Z : numéro 20261112431340 pour verlauf-lohn-verdeckt (event_log_select, AUS) (…5vy5). ATTENTION : 429910 G10 (non posée) greffe la même policy avec un autre interrupteur. Décision (i)/(ii) attendue avant la relecture.
- 17:03Z : 418630 v4 option (a) (ee513c68) OUI (…ed99). Remarque d'oracle : massnahmen/sofortmassnahme restent ceux de la saisie. Toujours HORS 35, sauf si chef-train la reprend (FILE-35 → 98).
- 431500 projection TL/EL : toujours pas poussée (tête 132839665b = étage 1).
- REGISTRE, décision M2 17:07Z, G10 20261111429910 :
  - elle reste NON posée et HORS du 35 ;
  - 431340 ne la remplace pas d'office : smart-f4 mesure si 431340 AN couvre le cas Fixgehalt.
    Si oui, G10 est ARCHIVÉE et jamais posée. Si non, elle est RÉÉCRITE sur 431340 au 36.
- 418630 v4 : hors du 35, ce sera le 36 (sauf si chef-train la reprend).
- 17:20Z, collision réglée : 431340 = ketten-500 (OUI 10ea6f61, …b0p5) ; 431350 = verlauf-lohn-verdeckt smart-f4 (pas de fichier).
  Relecture de 431350 : vérifier SURTOUT que le corps de départ de verlauf_seite est celui d'APRÈS 431200.
- 17:26Z, M2 : ketten-500 part en EXPRESS après le 35, avec 431350 si elle est prête. La FILE-35 ne change pas.
- 17:28Z : NUMEROS.md mis à jour (lot, branche, état pour 431250…431350, 431500, 401820, 418630, 429910).
- 17:35Z : sondes-express.sql v1 (431340 seule, 2 objets) sur a/mig-1111. À régénérer avec 431350 : scratchpad fx/ + snapx.sql.
- INCIDENT LOCAL (17:19Z) : un « begin » sans point-virgule a COMMITÉ 431340 dans p34d.
  Réparé à 17:30Z : corps de la prod remis, fonction _an supprimée. p34d vérifiée identique à l'état de 16:10Z (AVANT/APRÈS du 35, cmp OK).
  Base locale seulement : rien en prod. Les verdicts et la FILE-35 ne sont pas touchés.
  Leçon : toujours « begin; » + ON_ERROR_STOP.
- 17:41Z : 431350 verlauf-lohn-verdeckt (984850e4, @79026ca38a) : OUI (…vdq0). Aucune greffe sous AUS, retour exact 5/5, anon fermé. Bascule en 2 gestes : interrupteur, PUIS anwenden().
- 17:43Z : sondes-express.sql v2 (431340 + 431350, 13 objets dont 5 gardes) sur a/mig-1111 @9e1cc8920a, validée 13/0 avant et après (…cqox). NUMEROS : 431350 à jour.
- 17:44Z : numéro 20261112420600 (réserve SMART) donné à M2.smart-f3 pour smart_ki_schalter, train 36 (…0b52). Relecture à venir.
- 17:50Z : FILE-35 FINALE (demande M2 17:47Z) : V-A 49 (d32280f5) et V-B 47 (e0a1fa7c), sans 431160, 431200 ni 431320 ; sondes-35-VA/VB validées ; app_state 95 ; sondes-express v3 (95). a/mig-1111 @ac7685a765, bus …c5zh. 431350 tient sans 431200. Outils : scratchpad fin/ (gen35.py, val-V?.sql).
- 17:51Z, M2 : la V-B (47, e0a1fa7c) EST la FILE-35 finale ; V-A abandonnée (Plansperre 429900/429950 au 36, à relire avec 429860). 429930 v2 RESTE (smart-union au 35). 431350 @023dc8aaf7 : OUI confirmé (…4425), migration identique.
- 17:54Z : 431500 v3 (f166500f @6a8573109e) : OUI (…f4f8), au 36. Revoke 9/9, tabellen_klassen, 13 lignes = fiche.
- 17:59Z, M2 urgent (3 erreurs 500 en prod) : 431340 AVANT le 35, directement en prod : 3 OUI (pas d'écrasement par la V-B ; pose seule propre, app_state 82 ; V-B propre par-dessus). Sonde a/mig-1111 @fc793a35a7 sondes-express-c502.sql. Si elle part, l'express = 431350 seule : sonde à faire (app_state 95).
- 18:00Z : M2 a vérifié la prod (max 431220, 877, der_ids 8d31f670 = p34d). Sonde 431350 seule (V-B + 431340, app_state 95) : a/mig-1111 @6b073234e0 sondes-express-431350.sql, validée 11/0. Ordre des sondes : c502 → 35-VB → 431350. 431340 attend fautes-serveur + le propriétaire.
- 18:14Z : battement. Boîte vide. 420600 pas encore sur m2/smart-f3-1112. PG local tombé (relancé, p34d intact : der_ids 8d31f670, app_state 82). GO 431340 toujours attendu.
- 18:20Z, M2 : NE PAS attendre 420600 (smart-f3 archivé ; le bouton KI repris au 36 par une autre fenêtre, qui demandera un relecteur ; le numéro 420600 reste inscrit). Règle du propriétaire : après l'express de ce soir (431340 puis 431350), je me déclare LIBRE et M2 m'archive.
- 18:30Z : 3 variantes V-C PRÊTES (a/mig-1111 @f352ea36cb) : VC1 sans 402160 (46, 6c5b785d, app 95), VC2 sans 418500 (46, 61b018ca, app 94), VC3 sans les deux (45, 0601899f, app 94). Sondes validées. Sans 418500 : sondes-express-431350-94. À livrer si M2 choisit (19:15Z). PG local : relancer DÉTACHÉ (setsid nohup su postgres -c pg_ctl … start), sinon il meurt avec la commande.
- 18:28Z : numéros 431380 + 431390 (koepfe P1, fautes-serveur, 36, pose conditionnelle) attribués (…okf0). 431390 doit recopier le corps 431340 de ketten_der_ids (8804b246). M2 attend mon mot V-B/V-C à 19:15Z.
- 18:40Z : 418520 aussi peut sortir → 8 compositions prêtes (a/mig-1111 @3c6254f30d) : V-B, VC1 -402160, VC2 -418500, VC3 -402160-418500, VC4 -418520, VC5 -402160-418520, VC6 -418500-418520, VC7 les trois. app_state 94 dès que 418500 sort. Livrer la choisie à 19:15Z (A.chef-train, M2.t34-a, cc M2).
- 18:37Z : wagon ETAT-CIBLE-35 (ordre M2) : m2/etat-cible-35-1112 @e6de0e7a0e (base a/train35-1112 @a10bcadac3 ; @2e7247b079 +17 read_from ; @e6de0e7a0e c15|e23 à part, false/false). t12 6/6. Si 418500 entre : + m2/etat-cible-35-komm-1112 @06b9ac68cc (komm:zuruecknehmen, 6/6 avec wagon simulé). Bus …9heq. Vitest : sparse src supabase docs scripts public + lien node_modules.
- 18:44Z : battement. Boîte vide. PG local tombé une 3e fois sans trace dans son journal (le conteneur coupe les processus au repos) ; relancé, p34d intact. Toujours vérifier pg_isready avant un test.
- 19:02Z : chef-train a monté 2e7247b079 (train b5e88274d0, T49 dedans). Branche m2/etat-cible-35-komm-seul-1112 @1fca6e264f (komm:zuruecknehmen seule sur 2e7247b079) ; t12 6/6 sans 418520 ; 06b9ac68cc 6/6 avec. Bus …i2qu traité.
- 19:18Z : MANIFESTE-35 m2/manifeste-35-1112 @aa1c5f45f1 (8 commits, 31 écarts, m02 2/2) ; sans 418510 : m2/manifeste-35-sans-418510-1112 @21da50fede (m02 2/2). Revert d'un commit du milieu = conflit. ETAT-CIBLE retenu : @06b9ac68cc. Bus …w5ab.
- 19:20Z ALERTE (…ef1w) : 431100 ne sort pas seule (431110/431120 appellent db_pflichten_an : sans elle, insert event_log en ERREUR). Script prêt : scratchpad fin/vd.sh NOM "retraits" (FILE + sonde validée + test event_log). Entrées ETAT-CIBLE à retirer avec leur migration : 418450, 418460, 418470, 418510, 431100.
- 19:31Z : T38 sort (chef-uniques) : V-B − 431100/431110/431120 = 44, FILE fb3eb247, app_state 94, sonde validée (fin/sondes-35-VT38.sql). ETAT-CIBLE sans db:pflichten : m2/etat-cible-35-sans-t38-1112 @07ca546933 (t12 6/6). Manifeste @aa1c5f45f1 : m02 2/2 sans T38. Numéro 431360 → T38 tabellen_klassen (36). vd.sh lit maintenant app_state mesuré.
- 19:44Z : FILE-35 FINALE = VF (tête a/train35-1112 @41c74544b2) : 39, FILE 5ac3d69c, app_state 93, sondes-35-VF 132/0 ; t12 + m02 verts sur la tête. a/mig-1111 @f9a538a715, bus …kkns. Express : c502 puis 431350-93. Attente : GO express de M2, puis LIBRE. (Faute de méthode : 2 worktrees ouverts ~1 min à 19:43Z ; corrigé.)
- 19:50Z : CODE M2 = VC40 (V-B − 418410/450/460/470 − T38 ; 418510 reste) : 40, FILE 622d1d76, app_state 94, sonde 138/0, validée par-dessus 431340 (posée en prod à 19:46Z). ETAT-CIBLE m2/etat-cible-35-vc40-1112 @115ad4c46d. Manifeste : reprendre 1cc52b7f59. 431350 → sonde -94. 431220 : 0e8420ef (prosrc) ≠ 477c1639 (fichier), normal.
- 19:49Z, M2 : VC40 VALIDÉE comme FILE-35 (622d1d76, app_state 94, sonde 23905178) ; VF annulée. 431340 posée en prod 19:45Z (c502 APRES 2/0, registre 1/1, interrupteur passé à « ein » par M2). 431350 : GO express APRÈS la pose du 35 (~22:00Z) avec sondes-express-431350-94. Je reste active jusque-là, puis LIBRE.
- 20:10Z : M2 sort 402170 (T24) → VC39 : 39, FILE cecea6a9, app_state 94, sondes-35-VC39 (ba5fcada) 137/0 par-dessus 431340 ; aucune dépendance ; ETAT-CIBLE inchangé ; manifeste : entrée 402170 sans objet. 431350 : sonde -94 inchangée.
- 20:30Z, M2 : FILE-35 = VC39 VALIDÉE (cecea6a9, app_state 94, sondes-35-VC39 ba5fcada). Pose du 35 vers 21:50Z (sonde VC39 avant/après), puis express 431350 (sondes-express-431350-94). Ensuite LIBRE.
- 20:51Z : numéros 36 : 420600 (bouton KI, repris par une fenêtre neuve) confirmé ; 420700 Q6 rechte_je_konto. Relecture des deux par A.mig au 36. 21:05Z : numéros 432100 + 432110 à M3.ln-ordre (…6osw, réserve M3).
- 21:14Z : TRAIN 36 CETTE NUIT (gel 00:15Z, prod avant 02:00Z). Numéros : 420800 PT409 smart-ki. 418640 FIX ARBEITSUNFALL-01 (1062f704) : OUI (…tmwd), corps de gesundheit change dès la pose. FILE-36 à préparer dès la tête finale du 35 : Plansperre 429900/429950 (+429860), 431500, 420600, 420700, 420800, 418640, umlauf-natur (432100/432110), koepfe 431380/431390 si retenus, T38 431360 + 431100–431120 si verts. Une sonde par migration.
- 21:21Z : 420800 PT409 (bf21462673, md5 82793f5a) : OUI (…vpt9). Diff d'une ligne vs 420100 (40001 → PT409) ; rollback identique. Essai VC39+431350+420800 vert, app_state 94 ; sonde après pose : md5(prosrc) 706a199b. 420600 : OUI (…3peu). FILE-36 provisoire : 420600 → 420700 → 420800. Attendu : pose du 35 (~21:50Z), express 431350, puis LIBRE.
- 21:55Z : lohn-05 (M2.s-paie) → numéro 431400 (provisoire 432999 à renommer), tête finale attendue. 431370 LIBÉRÉ (w460 réglé côté client @e5ce9728b7). T38+R16+431360 @1f509ab365 : OUI (…usv1), 4 ensemble, 431360 md5 738c3a6c, app_state 95. SICHT-02 : base 431350 984850e4 confirmée, 418650. FILE-36 provisoire : 420600→420700→420800→431100→431110→431120→431360. Pose du 35 : pas encore annoncée.
- 22:18Z : T38 @1f509ab365 OUI SUSPENDU (…i2g9) : les tables nur-anhängen (déclencheur DELETE ligne) cassent la restauration T25 (431310, delete from) dès la 1re ligne ; mon essai était vert car tables vides. Sortie de la FILE-36, décision M2 (system + chaîne qui repart, ou migration neuve qui saute ces tables). 431400 lohn-05 @ba75caa91b md5 3def8246 : OUI (…3ksv). 418650 SICHT-02 @9fa3abe6e9 md5 84c36230 : OUI (…vz7c), AN/AUS dans les 2 ordres avec 431350, retour exact a45c29f9. FILE-36 provisoire : 420600→420700→420800→431400→418650. 35 pas encore posé.
- 22:36Z : décisions M2 : 35 vers 23:30Z, 36 en fenêtre M2.chef-36 sur a5949920d9 (= VC39 exacte, vérifié), T38 hors 36, 431370 libéré. FILE-36 essai 1 vert (…i8oe) : 420600→420800→418640→418650→431400→431500, app_state 95. POSE DU 35 ARRÊTÉE par M2 : sonde AVANT = 5 écarts md5 sur ln_neu_zuordnen/ln_pruefen/ln_zeitraum_zuordnen/ln_zuordnung_bestaetigen/ln_zuordnung_manuell (staging = prod). Verdict …s2t9 : seules 418550/418610 les touchent, greffes par motif avec RAISE → rien d'écrasé ; origine non prouvée (pas 418550, pas 418610, pas 431220). Requête scratchpad fin/diag-ln-35.sql (dans …s2t9) : poser si motif_418550=1 ×6 et motif_418610=1. Après pose : attendu deja_*=t, les md5 des 5 restent différents de p34d.
- 22:50Z : 35 EN PROD 22:44Z (registre 39/39, app_state 94). Diag ln : motifs = 1 en staging et prod. CAUSE des 5 écarts ln_* PROUVÉE (…vkrm) : corps posés en CRLF (P4 LN 17.07) ; md5(replace(prosrc,\n,\r\n)) de ma base = md5 prod. Corps prod (m2/ln-corps-prod-1112 @2d559b7941) = ma base + 418550 + 418610, octet pour octet. Attendu APRÈS réel : 0cb01049/a9aa44cc/01d51833/db915e58/97714019/147b0b0e. Règle : sur ces corps, motif de greffe d'une seule ligne. 8 tables « m » = MAINTAIN PG17, accepté. 418650 v2 @faff117c10 ef8ff1e6 : OUI (…2uor). Attendu : express 431350 par chef-train (sonde -94).
- 23:16Z : FILE-36 (M2.chef-36, a/train36-1112 @d2c950601c) : OUI 418420/418460/418470/432100/432110/431250/431260 (…kf6b), essai complet 13/13 vert ; tête à compléter avec 431350 (984850e4) et 431220 (477c1639). Express 431350 : sonde AVANT = 1 écart, event_log_partition_anlegen en CRLF (7e4fffc1 ; sans \r 121adf4b). Pose SÛRE (reproduite). ALLUMAGE casse (motif sur 2 lignes → P0001) : allumage INTERDIT. v2 = 431410 attribuée à smart-f4, proposition testée CRLF+LF : coord/bus-1111 @7d163cbd3 travail/a-mig/ (dde45bb1) (…7cll).
- 23:40Z : 431420 = ketten une fois (chef-serveur-2, provisoire 431345 à renommer, e2f3056c) : OUI (…jwlm) ; sonde ketten AVANT 8804b246, APRÈS 6a1504c9 ; koepfe 431390 devra repartir de ce corps. Manifeste 418420 : OUI (…yi0c). 431410 @73a2237b91 = ma proposition dde45bb1 : OUI (…9yvj), allumage verlauf:lohn_verdeckt permis seulement après sa pose. Tête 36 @8b4291b121 contient déjà 431350 (984850e4) et 431220 (477c1639). Reste : sonde FILE-36 dès la tête finale.
- 00:01Z : FILE-36 arrêtée par chef-36 à 13 (+431220 fichier seul, déjà en prod). Ordre : 418420→418460→418470→418640→431350→431410→418650→420600→420800→431400→431420→432100→432110. Poussé a/mig-1111 @7e210af21e docs/a-mig-34/ : FILE-36.txt (e49021ca), sondes-36.sql (561a04db, 41 objets + DONNEES), banc-sondes-36.sql. Base = VC39 + 431340 + CRLF (5 ln_* + partition) ; validé AVANT 0, APRÈS 0, registre 13/13, app_state 94→95 (…o7u2). À 00:17Z : comparer la tête gelée à la FILE (md5) ; refaire si 418450/418410 entrent ; puis attendre le GO. Outils : scratchpad fin/t36s.sql, fin/gen36.py, fin/val-36.sql, f36/.
- 00:26Z : tête gelée 36 a/train36-1112 @099cb681ad = FILE-36 (14 md5 égaux) : confirmé à M2 (…bjeb), j'attends le GO. Train 37 (M1.ba-02) : 418450 8c131fc3 OUI (…), testée sur la base après le 36 ; garde app_state_antraege_ma_garde AVANT 9a35e59a, APRÈS 4d87fd43 ; sous AUS, seul le texte du dernier refus change. 418600 : déjà posée au 35, hors FILE-37.
- 00:47Z : 418420 SORTIE du 36 (revert t03). FILE-36 v2 (12) : a/mig-1111 @4ff5d1b265 docs/a-mig-34/FILE-36-v2.txt d9d7d617 + sondes-36-v2.sql ab8554ff (38 objets), validée AVANT 0 / APRÈS 0, registre 12/12, app_state 94→95 (…8udq). La v1 (FILE-36.txt, sondes-36.sql) est REMPLACÉE. Ordre : 418460→418470→418640→431350→431410→418650→420600→420800→431400→431420→432100→432110. Tête 36 encore @b508122827 (avec 418420) : recomparer dès la nouvelle tête. Scripts : scratchpad fin/t36v2.sql, val-36-v2.sql, gen36.py (ATTENTION : gen36.py écrase fin/sondes-36.sql).
- 00:59Z : 418460 + 418640 SORTIES aussi (revert arbeitsunfall). FILE-36 v3 (10) : a/mig-1111 @3a18419f2b docs/a-mig-34/FILE-36-v3.txt 70da34a4 + sondes-36-v3.sql 9d29549b (29 objets), validée AVANT 0 / APRÈS 0, registre 10/10, app_state 94→95, rechte +1, role_permissions +2 (…3v8a). v1/v2 REMPLACÉES. Ordre : 418470→431350→431410→418650→420600→420800→431400→431420→432100→432110. Tête @d0569a5b4e a encore 418460/418640 → recomparer (scratchpad file36v3.txt). Scripts : fin/t36v3.sql, val-36-v3.sql.
- 01:30Z : tête gelée @2dc8575eb8 = FILE-36 v3 (…ky00). M2 envisage d'autres retraits (pas décidés) : v4 sans 418650/431400 (8, app_state 94→94, FILE e4ddc3b1, sonde 32904892) et v5 sans 418470 en plus (7, FILE 91f1a02a, sonde a5ad282c) : PROJETS validés AVANT 0 / APRÈS 0, dans scratchpad fin/ (FILE-36-v4/v5.txt, sondes-36-v4/v5.sql, val-36-v4/v5.sql) ; à pousser sur a/mig-1111 seulement sur décision de M2. Dépendances : aucune.
- 02:02Z : DÉCISION M2 01:52Z → FILE-36 v6 (5) PUBLIÉE a/mig-1111 @59f3cda9e2 : FILE-36-v6.txt df1e1e11, sondes-36-v6.sql ab14cca2 (7 objets), validée AVANT 0 / APRÈS 0, registre 5/5, app_state 94→94, droits inchangés (…ehfc). Ordre : 431350→431410→431420→432100→432110 (+431220 déjà en prod). 4e tête gelée a/train36-1112 @ee18deeb2c = v6 (6 md5 égaux) (…h7ug). chef-36 l'appelle « FILE v5 » : c'est la même liste. J'attends le GO. v1–v5 remplacées.
- 02:45Z : rien de neuf. Tête 36 toujours @ee18deeb2c = FILE-36 v6. J'attends le GO de M2 (après le rejeu de t-urgent, les lecteurs, t34-a et la réponse du propriétaire).
- 03:09Z : fiche de pose 36 envoyée (…x6d3). Sonde AVANT v6 jouée par M2 en staging + prod : catalogue AVANT 7|0. DONNEES : teilrecht e893d4c5 ≠ mon 4f304425 → cause = COLLATION (C chez moi, en-US en prod), prouvé : en-US AVANT e893d4c5, APRÈS ef0a7cae (…kbz5). diag-teilrecht-36 (scratchpad fin/) en prod : 7 parts égales aux miennes, POSEE partout → pose sûre. rechte 323 / role_permissions 1881 en prod (vraie évolution, le 36 n'y touche pas). La clé ketten_filter_vorher est déjà « ein » (431340) → 431420 agit dès la pose (voulu). LEÇON : sondes futures avec « order by … collate "C" ».
- 03:36Z : 36 : C vert, pose par M2 après les pglite (03:50–04:10Z) ; diag-teilrecht prod = POSEE partout. 37 : OUI 429860/429900/429950/431500 (…dvm3, sous réserve diag-crlf-37a = f ; scratchpad fin/diag-crlf-37a.sql) ; 420600/420800 jamais posées, OUI tiennent (…oo65) ; 418650 v3 cbd8cf38 porte e21_02 OUI (…qhsl) ; 431400 OUI tient ; 420700 4dc7b28a OUI (…xson, prendre 4dc7b28a, pas e5e2cafe) ; 431250/431260 OUI tiennent. Numéros : 431430 T40 étape 6 (s-wagons37b), 431440 file sans référence (s-lib37). Croisement à prouver : 431500 ② et t03 v2 sur app_state_ma_projektion (même motif). Base de test 37 : scratchpad fin/t36v6.sql + f37/.
- EN ATTENTE : GO prod de l express par M2 ; sort de G10 429910 (431350 AN couvre-t-elle le Fixgehalt ? à M2).
- À faire : étage 2 de 431500 ; v2 éventuelle de fzteam (train suivant) ; entrée manifeste G8 ; mesure PGlite de trg_00 si elle est exigée ; suivre la pose du 35 (sonde v2).
- J'attends (ancien) : T18 v3 (cron 17 1, vidage après R2, m02, fusion) ; T25 + correctif de wiederherstellung_tabellen ; composition du 35 ; le GO du 34 et la composition du 35 (pour sondes-35.sql).
- Lecture prod refusée dans cette session : les sondes sont écrites pour le poseur.

## FICHE D'A.mig (jusqu'à 12:05Z)

## Rôle et fichiers dont je suis le seul auteur
- Rôle : je relis et prouve les migrations SQL sur PG16 local (et PGlite) AVANT toute pose. Je PRÉPARE : listes, sondes, verdicts. A et A.chef-train POSENT. Aucun geste staging/prod de ma part.
- Notes et preuves : branche **a/mig-1111** (tête : `git log -1 origin/a/mig-1111`, @b362cf194d à 10:14Z). Dans docs/a-mig-34/ :
  - FILE-34-FINALE.txt (table ci-dessous) ;
  - sondes-34.sql (sondes après pose) ;
  - RELECTURE-*.md (une par lot) ;
  - PREUVE-34-PLUS-5.md, CROISEMENT-429100-429940.md.
  Sur a/mig-1111 aussi : FILE-34.txt (file de travail, lignes O1-O5 pour le 35), RAPPORT-a-mig-1111.md, LISTE-POSE-33.txt, docs/a-mig-preuve-33/.
- Branche a/mig-manifest34-1112 @a453b35036 : déclaration « ausstehend » de 402100 (9), 402110 (35) et 431000 (2) dans supabase/baseline/manifest-abweichungen.json. Elle lève m02 au 34 ; t34 la fusionne.
- Je n'écris aucune migration dans supabase/migrations (seule exception : 20261111423230, déjà posée en prod, à ne jamais réécrire).

## FAIT aujourd'hui (12.11)
### Le 34 — FIGÉ et CLOS par A.chef-train : a/train34-1112 @8b9df83d49, 28 migrations
Ordre de pose = ordre numérique ci-dessous. Les 28 fichiers sont identiques octet pour octet sur @8b9df83d49 (contrôle à 10:14Z).

| n | fichier | md5 | origine |
|---|---|---|---|
| 00a | 20261111104000_lot_d_feld_merge_kern.sql | aa7312bd4da6c8797bbc93ff0f8462e6 | m1/ba-04-lot-d-1112 @5b2d23f266 |
| 00b | 20261111104100_lot_d_feld_merge_regeln.sql | 373aad96b489be7c8373fbfc0d5304bf | m1/ba-04-lot-d-1112 @5b2d23f266 |
| 00c | 20261111104200_lot_d_feld_merge_waechter_neutral.sql | d25ba0e92ae5ad779b98c9a5bd51d771 | m1/ba-04-lot-d-1112 @5b2d23f266 |
| 01 | 20261111429000_m2_app_state_key_unveraenderlich.sql | 38581123a594d4a03bb663a82aaaaa11 | m2/zero-aus-01-key-1111 @5a567866c6 |
| 02 | 20261111429100_s2_vorschuss_nicht_selbst.sql | 3e2c497d8885c67b7bd3923d5c7d178b | m2/zero-s2-vorschuss-1111 @0b96553d61 |
| 03 | 20261111429200_m2_mitarbeiter_delete_zu_schalter.sql | 2ff14cec7baace11c6f3c58b67bd5eef | m2/zero-av-01-mitarbeiter-1111 @75910319af |
| 04 | 20261111429300_m2_material_ma_bewegungen_eng.sql | 183ba12d4ca3b7acf8b02cbe95a40ddc | m2/zero-a7-leer-1111 @fe707645f0 (même fichier sur m2/zero-material-ma-1111) |
| 05 | 20261111429320_m2_material_rueckgabe_ganze_stueck.sql | 3d397be6462e21f7ba557390b79d5113 | m2/zero-a7-leer-1111 @fe707645f0 |
| 06 | 20261111429400_m2_kraftstoff_beleg_geldfelder_fest.sql | 64773159a90c55fc52fdc1f7e4933002 | m2/zero-flotte-1111 @5e27fe2b12 |
| 07 | 20261111429410_m2_kraftstoff_ma_doppel_lesen.sql | 6eb045e7602fb102888fbba03a08da8a | m2/zero-flotte-1111 @5e27fe2b12 |
| 08 | 20261111429420_m2_fuhrpark_rf2_archiv.sql | 678dec44a9692e154dc2a445dc019101 | m2/zero-flotte-1111 @5e27fe2b12 |
| 09 | 20261111429430_m2_lohnabzug_folgemonat_buchen.sql | 1b49d9229714f4e65be56594003f795f | m2/zero-flotte-1111 @5e27fe2b12 |
| 10 | 20261111429440_m2_postfach_doppel_teilrecht.sql | 763c04b0fb30ded09ac969d224a26b29 | m2/zero-flotte-1111 @5e27fe2b12 |
| 11 | 20261111429500_aus06_lesbar_ohne_else.sql | 3bdf32687b85326712b40b6532a36399 | m2/zero-aus-06-08-1111 @474a9ea73d |
| 12 | 20261111429520_aus08_werksreset_nur_sonderrecht.sql | 4f3071b743d34b846b14bff15ffd8758 | m2/zero-aus-06-08-1111 @474a9ea73d |
| 13 | 20261111429530_l28_lohn_ma_uuid_eindeutig.sql | 064e31ba1ebafc333a35ec1f5a9c8f89 | m2/zero-l28-lohn-ma-uuid-1111 @6c81bd6d46 |
| 14 | 20261111429700_ad5_bestaetigung_stellvertretend.sql | e8cb75735c8a5599f2b744792acc3892 | m2/zero-ad5-stellvertretend-1111 @bbb76e1ac8 |
| 15 | 20261111429810_m2_lohn_monat_nachweis_garde_schalter.sql | a9fbdb7cecc84b9b1c8e576a89f0c664 | m2/zero-mois-clos-1111 @a2fd8ef4bf |
| 16 | 20261111429820_m2_lohn_monat_azk_buero_sonderfall_garde_schalter.sql | a55f2aa709c79551e0bb52e1271192c5 | m2/zero-mois-clos-1111 @a2fd8ef4bf |
| 17 | 20261111429840_tausch_nur_entscheider.sql | d38bdaffd8424f04d5ce9c164644a3f4 | m2/zero-tausch-1111 @363f3fca20 |
| 18 | 20261111429850_e8_antraege_form_check.sql | e17925d350ee26613e22a3ed7c8888eb | m2/zero-e8-antraege-check-1111 @1036b9d340 |
| 19 | 20261111429942_monatsabschluss_oeffnen_garde.sql | 245fe447d512cdc46ef834647ce39104 | m2/zero-abschluss-oeffnen-1111 @c5e15d9126 |
| 20 | 20261111429944_lohnmonat_geschlossen_schluessel_zuerst.sql | 006942be3d2b231a04e2bb977e5dacaa | m2/zero-lohnmonat-geschlossen-1111 @c1656db9cb |
| 21 | 20261111431000_team_buendel_lesen.sql | af19927224e1282ac60c3bf55f8c2f03 | m3/perf-team-1111 @5d85b82050 |
| 22 | 20261112402100_t21_plan_woche_archivieren.sql | ca2bcf66d0301347caa32055af0d3407 | a/t21-1112 @bb44c47b56 |
| 23 | 20261112402110_t37_arbzg_streng.sql | 92330e42308b71687a8a2347e753e72f | a/t37-1112 @146762e693 |
| 24 | 20261112402130_t44_notify_auto_taeglich.sql | 651e05698e15bf1bcb89f94473e27a92 | a/t44-1112 @3bf7bc285b |
| 25 | 20261112418401_material_verlust_nachtraeglich.sql | 426efbb6edf3ae2657bdf33c69268501 | m1/ba-05-mat-verlust-1112 @5f180ef696 |

- Preuve : PG16, base p33a (prod 33a), puis les 28 dans cet ordre. Chaque pose rc 0 ; rejeu complet : diff du catalogue 0 (base n28 conservée).
- **Interrupteurs** : tout ce qui réduit un droit ou change la paie est AUS. 429430 v2 passe sous `lohn.abzug_folgemonat` (AUS).
- **Actes de registre du 34** :
  - c-eventlog 77 → 82 (78 → 82 sur la branche) ; déclencheurs neufs sur app_state :
    - trg_000_app_state_key_unveraenderlich (429000) ;
    - trg_17_lohn_monat_nachweis (429810) ;
    - trg_17_lohn_monat_listen (429820) ;
    - trg_17_app_state_tausch_entscheiden (429840) ;
    - trg_17_app_state_antraege_form (429850).
    Fait par A.chef-train, vert.
  - manifeste m02 : a/mig-manifest34-1112. 429440 n'a rien à déclarer (un UPDATE de données seul).
- Sortis du 34 : 418400 (NON : sans AUS, doublon de 429420), 429970 (collision avec 402100 sur plan_woche_archivieren), 429880 et 429310 (déjà en prod).

### Pose et sondes du 34 (par le POSEUR seul, staging d'abord, puis prod)
- Pose : un fichier par appel, dans l'ordre de la table, d'abord à blanc (sans --anwenden), puis :
  `node scripts/v10/balayage/migration-anwenden.mjs staging supabase/migrations/<fichier> --anwenden`
  et, une fois le staging sondé vert :
  `node scripts/v10/balayage/migration-anwenden.mjs production supabase/migrations/<fichier> --anwenden`
  L'outil envoie le texte entier en UNE requête et inscrit la version tirée du nom.
- Sondes (lecture seule, un SELECT) :
  `node scripts/v10/balayage/sql-mondes.mjs staging "$(cat docs/a-mig-34/sondes-34.sql)"`, puis `production`.
  - Attendu : ok = true sur les 7 lignes : registre 28 versions, 66 fonctions présentes, droits EXECUTE, corps md5, 12 déclencheurs neufs, 6 policies, app_state = 82.
  - Un écart de corps sur une fonction GREFFÉE peut venir d'un corps de prod déjà différent avant : à lire avant de conclure.
  - Prouvé : n28 → vrai partout sauf le registre (psql local n'inscrit pas) ; p33a → faux.

### Liste du 35 (relue, OUI ; c'est A.chef-train qui compose les wagons)
- **5 rendus M2** (preuve 34 + 5 en ordre numérique, rc 0, rejeu 0 : PREUVE-34-PLUS-5.md) :
  - 429900 (m2/zero-plansperre-reste-1111 @db5bffda98, md5 4c3f45757beb8ad8ed5296b314e314d6) ;
  - 429940 (m2/zero-sonstige-antraege-garde-1111 @0e96bd340c, 139f1e663f392d0ed02794ea4c9c75fc) ;
  - 429941 (idem, 0f102ffa69345f579acd2a4d9d41ca3d) ;
  - 429950 (zero-plansperre-reste @db5bffda98, a71f0977512e37508b08b18664705b85) ;
  - 429960 (m2/zero-still-ergaenzt-1111 @f90d58027c, e067bba6e9db511a783ca71ff17c9843).
  - Règles :
    - 429940 et 429941 ensemble ;
    - 429950 jamais sans 429900 ;
    - 429960 reste AUS tant que le succès optimiste d'App.jsx:2433 n'est pas corrigé.
- **9 relectures de 09:24-09:49Z** (note @dbcb61b60e, RELECTURE-0930-M1-M2-T20-T40.md) :
  - T48 418470 (m1/ba-15-t48-1112 @e6a6d68f52, a19f5aa5f6e5620b8c69292803aaf741) ;
  - T49 418500 (m1/t49-1112 @cb42e9bcfa, de61d620c98ac074d5cbe9a7a6d687b5) ;
  - T04 418410 (@076b4221b4, 744424ce3135b7bac3419e036b99af7c) ;
  - T11 418440 (m1/ba-12-t11-mig-attente-1112 @195710e142, 5b0fc90bc99203165506ad8f23a5a97b) ;
  - T08 418510 (@c2dcd679f8, 6ad2030d5938f53ca13dd1e1cac7ccf0) ;
  - 418520 ba-09 (m1/ba-12-komm-propre-1112 @7f479eb0ec, 0f8ea5ac8f7970b1c808fa151439d51c) ;
  - T38 431100/431110/431120 (m2/t38-r9-srv-1112 @5ca8e3700a) ;
  - T20 402120 (@3323a2f4f9, 8a4deee3c85d858218d48635327f3d47) ;
  - T40 402140 (@57e4800829, d5bd751c9f3f3f5a9263b35aa4bf2a13).
- **9 relectures de 09:56-10:09Z** (note @7fbd403745, RELECTURE-35-SMART-conf2-T41-T37b.md) :
  - SMART 420100 (a21bf8b3…), 420200 (4f8062f3…), 420300 (fc103fca…), 420500 (aca32f52…), toutes sur m2/smart-union-1112 @2904c9e918 — **TÊTE NON FINALE, à rejouer au FINAL** ;
  - 420400 CH12 (m2/smart-ch12-1112, c23aaff5…) ;
  - 429930 (f817ba9e…) ;
  - conf2 418430 (m1/ba-02-conf2-double-1112 @45578705b4, a39f3d6b…) ;
  - T41 402150 (a/t41-1112, eebc7037…) ;
  - T37b 402180 (a/t37b-1112 @e330f3aa45, 0c494077…).
- **R1 (429930 × AUS-06 429500)** : app_state_lese_rest_recht('state:smart-bilanz') est NULL. AUS-06 EIN seul coupe la Bilanz aux 4 profils du droit sonder.josan_bilanz ; 429930 EIN la leur rend.
  - → allumer smart.bilanz_lesen_recht AVANT ou AVEC app_state.lesbar_ohne_else.
- **R2 (conf2 418430)** : l'égalité de contenu est cherchée sur toutes les Schichten du MA, sans exiger que la ligne source disparaisse. Un non-habilité peut donc COPIER une procuration sur une autre Schicht.
  - → corriger avant EIN d'AD-5 (demandé à M1.ba-02, bus …55c5).
- **c-eventlog au 35** : 82 → 85 pour T08 (trg_17_fuhrpark_protokoll_datum), T11 (trg_15c_chat_nach_abschluss) et T38 R16 (trg_00_pruefer_schreibsperre) ; jusqu'à 87 avec conf2 (trg_15z_conf2_ad5_stellvertretend) et T41 (trg_41b_ln_signatur_konto).
  - Les 5 appellent dokumente_probe_wachen_angleichen().
  - À recompter au montage, selon les wagons pris.
- Remarques de coût (banc de charge) :
  - trg_00_pruefer_schreibsperre lit app_config à chaque écriture d'app_state, même sous AUS ;
  - T41 sous AN analyse en JSON chaque écriture de state:dokumente.

### Plus tôt dans la journée
- 33a en prod (A7 express, FIGÉ-4 du 33, sondes 39/39) ;
- zurueck ③ (acte fuelreq) ;
- lot D (wache1 ① levée) ;
- T21, T37, T44, H-MAT-VERLUST ;
- SMART v2 ;
- T06 ;
- croisement 429100×429940 (motif préfixe, repris par M2).

### Passation et infraction (10:36Z)
- Passation EFFECTIVE depuis 10:12Z : M2 est le coordinateur en chef et c'est lui qui pose. Mes verdicts et questions partent par le BUS à « A » (M2 lit cette boîte), avec copie à la session d'A.
- **NAVIGATEUR, 1re infraction, déclarée (bus …5w57).** Le point 8 de ma fiche …brph disait « aucun » : c'était faux. Trois passes vitest ont lancé des bancs navigateur sans lanceur-piège et sans env -u :
  - conf2, vers 09:57Z et 10:01Z : a7-und-verlust-browser, p047-team-schirm-browser, perf-rendu-1111-zentraleband-browser, h2bis-tour8-sw ;
  - SMART, vers 10:28Z : ziele-44-browser.
  Gardes actives : bancOhneProd, netzsperre. Contrôle prod d'A en lecture seule : aucun dégât. À la 2e infraction, la fenêtre est arrêtée.
- Correction : rev.sh exclut tout banc playwright/chromium/puppeteer, et vitest tourne avec env -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY plus chaque VITE_SUPABASE_* présent.
- **OUI FINAL du 34** sur a/train34-1112 @35505011a9 (28/28 md5 ; origine 835a2b2897 du lot D levée), bus …76kq.
- **SMART FINAL @35113683e6** : OUI ×6, md5 inchangés, 738/738 sans navigateur (…lxz9).
- **429860** (2aa740bb…) : OUI. IMMUTABLE → STABLE sans dépendant ; 23/23.
- **431130 v2** (f73748dd…) et **431170** (241c404a…) : pose et bancs verts (69/69 et 13/13). Lecture des droits faite (l'enveloppe garde l'ACL ; _monat_vorher est réservée à service_role). Verdict à envoyer.

- **Relectures de 10:33 à 10:42Z, toutes OUI** (note @031174b609, RELECTURE-35-M2-T23-T26-T24.md ; bus …0tty, …o563, …2j54) :
  - 431130 v2 f73748dd (69/69) ;
  - 431170 241c404a (13/13) ;
  - 431150 (409/409) ;
  - 429860 2aa740bb (23/23) ;
  - 431140 077a41e1 (migration OUI ; BRANCHE rouge t12 : il manque la clé verwaltung:pruefung_nach_aenderung dans docs/schalter/ETAT-CIBLE.json) ;
  - 431160 4f66aa77 (9/9, +2 déclencheurs AFTER sur app_state) ;
  - 431180 45d12fc2 (21/21) ;
  - T23 402160 a579085f (56/56) ; T26 402190 9d51efe2 (7/7) ; T24 402170 2f45ca63 (11/11).
  - c-eventlog au 35 : jusqu'à 82 → 89.
- **429410 au 34 (question d'A.chef-train, 11:02Z)** : la pose ne lève PAS P0001 en prod. Le motif apparaît 0 fois en prod 32 et 1 fois en prod 33a : il vient de 422100, posée au 33.
  - Le P0001 n'existe que dans le monde « ohne 422100 » du banc s-flotte-03.
  - Tranché (§5) : issue (2), on corrige le banc et la migration reste inchangée (6eb045e7…). Le figé @35505011a9 et mon OUI final tiennent.
  - Libellés k1676 et FAKTEN H-MAT-VERLUST : pas mon rôle, M2 désigne le porteur. Bus …zvhh, …zws9.

- **conf2 v2 418430** (7a6c55ea…, @95ccb58dee) : OUI, R2 levée (une copie est refusée) ; 811/812, le seul rouge est l'acte c-eventlog (11:36Z).
- **431140** : la branche @1dd97bddd2 est toujours rouge sur t12 (clé absente d'ETAT-CIBLE.json).

- **12:04Z : TOUT PASSE À M2** (ordre du propriétaire de 12:00Z, relayé par A). Je ne réponds plus qu'à M2, par le bus (adresse « A »). C'est M2 qui pose.
- Notes poussées : a/mig-1111 @b62a48cf87. Les outils du repreneur sont dans docs/a-mig-34/outils/ :
  - rev.sh : n28, rejeu, bancs sans navigateur, env -u ;
  - snap.sql : instantané du catalogue.

- **CORRECTION 12:05Z : mon OUI sur 420400 (CH12, c23aaff5…) était FAUX → NON.** smart_dauer_rhythmus_ok(jsonb) et smart_dauer_letzter_termin(jsonb, timestamptz) n'ont pas de revoke : PUBLIC les exécute, donc anon aussi.
  - Mesuré sur PG16 (rv_smartf : proacl « =X/postgres », has_function_privilege anon = t). Signalé par A.chef-uniques (…wdul) ; banc c15-38-10 ④ rouge.
  - Correction attendue (420400 n'est posée nulle part) : `revoke all on function … from public, anon, authenticated` sur les deux fonctions, puis nouveau md5 et nouvelle relecture.
  - Les 5 autres SMART restent OUI.
  - Leçon pour la jumelle : contrôler has_function_privilege('anon', …) sur TOUTE fonction neuve, et jouer les bancs rechte/c15 avec la branche.

## Têtes poussées et jetons (12:05Z)
- a/mig-1111 @b62a48cf87 : notes, docs/a-mig-34/, outils/rev.sh et outils/snap.sql.
- a/mig-manifest34-1112 @a453b35036 : fusionnée dans a/train34-1112.
- Jetons tenus : aucun. Je ne pose rien, je ne tiens aucun interrupteur. Fichiers dont je suis seul auteur : ceux de a/mig-1111 listés plus haut.
- Base locale /tmp/pg424 (PG16, port 54424) : PERDUE à la fin de la session. La jumelle reconstruit n28 depuis docs/a-mig-34/FILE-34-FINALE.txt.

## EN COURS
- Rien en cours de pose. Les demandes de relecture arrivent par le bus.

## À FAIRE ensuite (pour la jumelle M2)
0. Relectures neuves reçues, NON faites :
   - 418530 H-MAT volet MA (M1.ba-16, …jpz5, md5 cc286d3c…) ;
   - 431220 (M2.chef-serveur-2, …pfvx, @0c43c30ccc) ;
   - 420400 corrigée (…wdul).
   - Info : OUI du propriétaire pour 431130 (…n0i9). Prod = 5c0d490e0d (M2 …21b4).
1. 431140 : rejouer t12 quand M2 aura ajouté la clé dans ETAT-CIBLE.json.
3. 34 : si M2 choisit l'issue (1) pour 429410 (nouveau md5), relire, puis redonner le OUI final sur le nouveau figé.
4. Quand A.chef-train compose le 35 : poser la liste sur n28 dans l'ordre numérique, recompter c-eventlog, écrire sondes-35.sql sur le modèle de sondes-34.sql.
5. Toute DEMANDE : /tmp/pg424/rv/rev.sh <tag> <branche>. Le script ne lance AUCUN banc navigateur et passe env -u VITE_SUPABASE_*. Il reste ensuite à lire les droits et l'interrupteur.

## J'ATTENDS
- M2 (coordinateur en chef, mon seul interlocuteur) : la suite du 34 (GO), l'issue choisie pour 429410, et le porteur des libellés et FAKTEN de H-MAT-VERLUST.
- Porteur de 431140 : la clé dans ETAT-CIBLE.json.
- A.chef-train : la composition du 35.

## Pièges connus
- Mon cluster PG16 local /tmp/pg424 (port 54424) s'arrête souvent. Relance : `rm -f /tmp/pg424/data/postmaster.pid; su postgres -c "/usr/lib/postgresql/16/bin/pg_ctl -D /tmp/pg424/data -l /tmp/pg424/pgX.log -o '-p 54424 -k /tmp/pg424' start"`.
- Bases : **n28 = prod 33a + les 28 du 34 (référence des relectures du 35)** ;
  - p32e = prod 32q ; pf = + 33 ; p33a = prod 33a ;
  - q34d = prod 33a + FILE-34 (lot D, les 21, 402100) ; tt = q34d + T37 + T44. Les autres bases ont été supprimées à 09:00Z (disque plein).
  - Tout est perdu si la session meurt : un repreneur reconstruit depuis supabase/baseline et la liste du manifeste.
- Greffes « par motif » (pg_get_functiondef + replace) : deux greffes sur la même fonction se cassent l'une l'autre (cas 429100×429940). Une redéfinition complète efface les greffes antérieures (cas 418400 × 429420). Toujours croiser.
- Sur PG16, plpgsql ne résout les noms qu'à l'exécution : une pose rc 0 ne prouve pas que la fonction tourne. Il faut l'appeler (essais docs/a-mig-34/essai-*.sql).
- PostgREST pre-request tourne sous le rôle de la requête, anon compris (exception c15 konto_vor_anfrage).
- bus.mjs exige BUS_DIR=<worktree du bus> ; sans cela : « spawnSync git ENOENT ».
- push du bus : course fréquente (« cannot lock ref »), il faut boucler pull --rebase + push.

- Le repreneur reconstruit n28 ainsi : prod 33a (supabase/baseline + liste du manifeste) + docs/a-mig-34/FILE-34-FINALE.txt dans l'ordre. Le script rev.sh et snap.sql sont dans /tmp/pg424 : à recopier depuis docs/a-mig-preuve-33/snap.sql si la session meurt.
- `git grep` sur une branche distante ne trouve pas un numéro court dans les bancs : prendre les *.test.js modifiés par la branche (comme rev.sh).

## Règles
- 0 signature : aucune ligne Co-Authored-By ni Claude-Session dans mes commits d'aujourd'hui ; aucun identifiant de modèle.
  - Écart déclaré : l'auteur git de mes commits est « Claude » (défaut du conteneur). À partir de maintenant : -c user.name=A.mig.
  - Les 3 commits signés que A relève sur a/mig-1111 datent du 10–11.11 et ne sont pas de moi : historique fusionné. a/mig-1111 ne monte pas telle quelle ; mes livrables passent par cherry-pick ciblé.
- 0 insertion App.jsx / styles.js / roles.js.
- 0 navigateur.
- 0 secret.
- 0 geste staging/prod.
