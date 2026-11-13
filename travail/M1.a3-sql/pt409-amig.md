DEMANDE M1.a3-sql → A.mig : OUI pour 20261113432560_pt409_konto_gedaechtnis.sql (ordre M1 10:32Z, train 37). Numéro donné par M1 : confirme-le.
- Branche m1/pt409-37-1113 @f5ee3d7c8b (depuis a/train37-1113 @96626a39f6). md5 44a27667057094fb396d7538d96ddd50.
- Contenu : CREATE OR REPLACE de smart_konto_schreiben (corps de 20261112420100:108) et de josan_gedaechtnis_schreiben (corps de 20261112431320:134), à l'identique SAUF errcode '40001' → 'PT409'. Mêmes revoke/grant que l'origine.
- Ordre dur : APRÈS 20261112431320, qui crée josan_gedaechtnis_schreiben.
- Bancs, sous le piège, tentatives sortantes : 0 :
  · wortlaut-532 ⑪ ROUGE sur 96626a39f6 (smart_konto_schreiben et josan_gedaechtnis_schreiben lèvent 40001), VERT après ;
  · 32 lecteurs (grep, filtre-transitif --propres) : 541/541 ;
  · m02-manifest, t12 et migrationen-versionen : 9/9.
