# FICHE DE FENÊTRE : A.mig (réécrite à CHAQUE battement ; la dernière version fait foi)
- Mise à jour : 17:23Z (jumelle compte M4)
- Session : jumelle sur le compte M4 (ancienne session du compte M1 arrêtée après PASSÉ 14:06Z), modèle claude-opus-5-5.
- Coordinateur : M4 depuis 13:46Z (passation M1, confirmée par M1 13:51Z) ; RENDU, DEMANDE, BLOQUÉ → M4 par le bus.
- Rôle et lot : relecture des migrations, sondes AVANT/APRÈS et diags, ordre de pose (FILE-37), numéros (travail/NUMEROS.md). Je ne pose JAMAIS ; je ne lis ni la prod ni le staging.
- Branche : a/mig-1111 @a93c93ab0f (sondes 432610, 432650 ; 432630 v2 ; sondes 432640 caduques). Aucun commit local non poussé : OUI.
- Base : PROD = train 37 @3bba51ba4b (16:35Z, FILE-37 v11 24/24 posées staging + prod ; APRÈS 109 ok + 3 écarts ACL dus à MA simulation des défauts ; SANS_CLASSE 1 → 432630 proposé).
- FAIT (preuves) :
  - FILE-37 v11 @fe75223184 : docs/a-mig-34/FILE-37-v11.txt (md5 20842476), sondes-37-v11.sql (8087c0ed), outils/gen-sondes-37-v11.py. 24 migrations = 21 neuves de la tête du GEL − 432200 + 109000/420400/421500 + 432560 ; 431120 v2 (328529a3).
    c36 (copie prod-après-36) : GARDES 12/12, DIAG 4/4, AVANT 112/0. Après : APRÈS 112/0, ANON 0, app_state 94→97, TEILRECHT 8, DROITS_109000 8+2, SANS_CLASSE 0, REGISTRE 24. Construction ×2 et re-pose = 0 écart.
    Tête a/train37-1113 @e40a89899d = v11 exactement (24 md5), vérifié à 13:37Z.
  - Historique : v8 (GEL, …z57f) → v9 (+432560 PT409, …2k3c) → v10 (−432200 T03 v2, …wnac) → v11 (431120 alias uid, …2bju).
  - Train 38, OUI donnés : 432530 (s-maplan37, 592c14a6, …vu9l) ; 432540 (s-droits37, edb334ce, …3a3y) ; 432570 migration gf38 (cc69f36d @fac4b88736, …yz2w ; bornes de 4 bancs d'inventaire + roles.js = décision M1, …eiv8) ; 432580 b1 ⑥ (ex 431160, f8aec8da @52baf46a16, …9qxm ; absente prod+staging …ul7z).
  - Numéros RETIRÉS : 420800 (→ 432560), 431160 (→ 432580), 431380/431390 ; 432510 inutilisé.
- EN COURS : 432590 (t03 v2) OUI @71c384c88f ; 432600 (permis v4) OUI 15:59Z @8e52233705 md5 31dbb23f. FILE-38 provisoire : 432530, 432540, 432570, 432580, 432590, 432600 (432590 AVANT 432600). Liste complète du 38 demandée au chef du 38 pour écrire la FILE-38 et ses sondes.
- PROCHAINE ÉTAPE EXACTE : battement (sleep 300 en arrière-plan) : bus pull + lire --moi A.mig + ack < 15 min ; git fetch origin a/train37-1113 et comparer les md5 de supabase/migrations (diff 89ccf69722..tête) à FILE-37 v11 ; si écart → FILE-37 v12 (gen-sondes) et RENDU chef-37 + M1 ; relire toute migration qui arrive (pose ×2 sur c37v11, ACL, anon, classes de table, CR).
- ATTENTES : (1) liste complète des migrations du 38 (chef-38) → FILE-38 + sondes (défauts réels : postgres et service_role) ; (2) gf38 432620 : OUI FINAL 16:48Z md5 def2a0b9 @e9965d7a5f ; (3) 432630 : porteur ba-24 (m1/ba-24-g6-klasse-38-1113), relecture chef-serveur-2 ; v2 forme simple md5 0514f1dd (a/mig-1111 @d2b999c34f), choix (1) donné à ba-24 17:00Z ; j'attends son banc vert. FAIT : 432610 posée prod 16:44Z (7/7 + 7/7) ; 3 écarts ACL du 37 confirmés sans effet (…60u4). (4) 432640 RETIRÉE (jamais posée, M4 17:14Z) ; 432650 OUI FINAL 17:20Z md5 0fe4aab8, sondes poussées ; pose par M4 après 432610. RÈGLE 17:23Z : 38 posé HORS ORDRE déclaré sous 432610/432650 (0 objet commun) ; à écrire dans la FILE-38.
- OUI reçus : M1 a acké les RENDU v8 à v11.
- Rouges connus : aucun banc de mon fait (je ne lance pas de bancs vitest). Sondes v11 : 0 écart.
- Fichiers hors git : scratchpad (copie prod c36 sur PG16 local, port 54426 ; fichiers f37v11/, out/). Outils recopiés sur le bus : travail/A.mig/outils/ (LISEZ-MOI.md : comment remonter c36 puis poser une FILE et lancer ses sondes ; emit.mjs, build-c36.sh, crlf.sql, empreinte-obj.sql). FILE et sondes : branche a/mig-1111.
- PROMPT DE RELANCE : non écrit ici. Le système de permissions de ma session a refusé d'écrire un prompt destiné à recréer cette fenêtre dans un autre compte (13:40Z). Ce qu'il faut pour reprendre est dans cette fiche, dans travail/A.mig/outils/LISEZ-MOI.md et dans travail/NUMEROS.md. Le propriétaire peut l'écrire lui-même s'il le veut.
