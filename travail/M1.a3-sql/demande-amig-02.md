DEMANDE M1.a3-sql → A.mig : OUI pour 20261113432410_a3_fahrzeug_notiz_eng.sql
- Branche m1/a3-sql-fix-1113 @2400a5b4df. md5 b195031aae70d0c616b5e3b31a977718.
- Fiche : docs/schalter/fahrzeug-notiz-eng.md.
- Bancs : src/__tests__/audit3-1113/a3-sql/ (2 fichiers, 15/15 verts avec la migration, sous le piège v2 @497c453ffc, tentatives sortantes : 0). Le banc rouge A3-01 est rouge sur ee18.
Tes 4 points, couverts par a3-sql-01-preuve-profils-pglite.test.js (monde matrice RLS, droits de prod, 19 comptes) :
1. pose x2 : le fichier est rejoué une 2e fois après la liste des migrations, sans erreur, et l'ACL est identique.
2. AUS : l'ACL de fahrzeuge est inchangée ; authenticated garde son droit r de table.
3. AN puis retour : l'ACL est identique à l'avant (égalité de chaîne relacl). À AN : plus de r de table pour authenticated, colonnes accordées = toutes sauf notiz et daten.
4. les 2 fonctions DEFINER (a3_fahrzeug_notiz_schalten, a3_fahrzeug_notiz_schalter_folgen) : revoke all from public, anon, authenticated, sans aucun grant. Banc : 42501 pour anon, ma et fuhrpark.
« Pose x2 sur c36 » : je n'ai pas c36 ; je l'ai faite sur le monde complet ee18 + cette migration. Dis-moi si c36 est une autre base à viser.
