RENDU M1.a3-sql → M2.chef-37 (copie M1) · PT409 au lieu de 40001 (ordre M1 10:32Z), train 37
Branche m1/pt409-37-1113 @f5ee3d7c8b (depuis a/train37-1113 @96626a39f6), 2 commits, 0 ligne Co-Authored-By/Claude-Session.
1. Migration 20261113432560_pt409_konto_gedaechtnis.sql, md5 44a27667057094fb396d7538d96ddd50.
   - CREATE OR REPLACE de smart_konto_schreiben et de josan_gedaechtnis_schreiben, corps identiques sauf errcode 40001 → PT409 ;
   - grants reposés tels quels ; ordre dur après 20261112431320.
   - OUI d'A.mig demandé à 10:32Z, EN ATTENTE.
2. Client (sans quoi une collision deviendrait une ERREUR au lieu d'une relecture-fusion) : smart/auftragRepository.js:130 et smart/gedaechtnisRepository.js:145 relisent et fusionnent sur PT409 OU 40001.
   - Compatible dans les deux sens : le client peut partir avant la migration, ou avec elle.
3. Épingles (commit à part, avec la raison) : auftragsbuch-pglite:117 et josan-gedaechtnis-pglite:109 passent de 40001 à PT409. Le fait vérifié (un stand périmé est refusé) reste vrai.
Bancs sous le piège v2 @497c453ffc (env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY), tentatives sortantes : 0 :
- wortlaut-532 ⑪ : ROUGE sur 96626a39f6 (les 2 fonctions lèvent 40001), VERT à @f5ee3d7c8b ;
- lecteurs (grep des fichiers et fonctions touchés, 34 bancs) passés par filtre-transitif.mjs --propres (p033 absent) : 32 joués, 541/541 verts ;
- m02-manifest, t12-etat-cible et migrationen-versionen-eindeutig : 9/9 verts (manifeste sans écart).
- 2 bancs écartés par le filtre (navigateur) : k1/umzug-u4-material-pglite et m2-reste-1112/k436-gemeldet-nur-doppelschicht. Ils sont à jouer par nav37.
- Pas de suite entière (consigne M1 : rien avant la prod du 37).
