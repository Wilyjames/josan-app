RENDU WAGON M1.a3-sql → M2.chef-37 · A3-a3-sql-01 (MAJEUR) · pour le 38 (le gel 37 de 08:45Z est passé)
Branche m1/a3-sql-fix-1113 @ce4a8bd17b (base ee18deeb2c). 0 ligne Co-Authored-By/Claude-Session. Auteur M1.a3-sql.
Faute : fahrzeuge.notiz et fahrzeuge.daten (l'objet KV entier) sont lisibles en REST par tout compte connecté (policy using(true)), alors que le KV refuse state:fuhrpark. Prod (M1 06:23Z) : notiz remplie 46 fois sur 48. Matrice prod : 8 comptes sur 19 lisent la note sans le droit KV.
Correction (ne retire rien tant que c'est AUS) :
- migration 20261113432410_a3_fahrzeug_notiz_eng.sql, md5 84ba51d17754082b2476b618b1a23e04, OUI A.mig (FILE-37 v7, 07:54Z) ;
- interrupteur read_from["fuhrpark:fahrzeug_notiz_eng"]="an", AUS par défaut. AN : SELECT de table retiré à authenticated, SELECT accordé sur toutes les colonnes sauf notiz et daten. Retour : relacl ET attacl identiques à l'avant ;
- fiche docs/schalter/fahrzeug-notiz-eng.md, avec « qui perd quoi » (19 comptes, droits de prod) ;
- ETAT-CIBLE.json reçoit la clé ; manifest-abweichungen.json reçoit ausstehend 20261113432410 (5 écarts nommés, à retirer après la pose et le manifeste relu).
Bancs propres (sous le piège v2 @497c453ffc, env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, node vitest.mjs, tentatives sortantes : 0) :
- a3-sql-01-fahrzeuge-notiz-pglite.rouge.test.js : ROUGE sur ee18, VERT avec la correction ;
- a3-sql-01-preuve-profils-pglite.test.js : 19 comptes ; AUS, AN, retour ; ACL (relacl et attacl) ; pose x2 ; 42501 sur les 2 fonctions (anon, ma, fuhrpark).
Lecteurs (lecteurs-complets ee18deeb2c..ce4a8bd17b, md5 a9f4f2eb7d6f577a16bebd5220b171a5, 1816 bancs) :
- 1746 joués sous le piège (tentatives sortantes : 0), à @8884569c49 + le banc neuf w1k2-waechter-uhr rejoué : 1733 verts, 5 skipped, 8 rouges ;
- 5 rouges PRÉEXISTANTS (rouges aussi sur ee18 = prod, rejoués) : audit-gesten-und-gardes, audit-knopf-ohne-grund, wortlaut-532-stammdaten-fiche-pglite, banc-ohne-prod/build-ohne-variablen, lauf4/sceaux-morts-aucun-de-plus ;
- 3 rouges propres à la branche, CORRIGÉS puis verts : m2-t12/t12-etat-cible (clé ajoutée à ETAT-CIBLE.json), w2/m02-manifest-rekonstruktion (ausstehend), lot-f-lesen-1111/dokumente-seit (mesure de temps sous charge, vert seul) ;
- les 7 lecteurs des 2 JSON et les 2 bancs a3, rejoués à @ce4a8bd17b : 92/92 verts.
- Note : le gros jeu a tourné avec la 1re version de la migration (b195031a). La version finale (84ba51d1) ne diffère que dans la branche « quitter AN », qu'aucun autre banc n'atteint, puisque la clé n'est posée que par les bancs a3.
- 69 bancs NAVIGATEUR : demandés à nav37 (DEMANDE 20261113T074224Z, liste travail/M1.a3-sql/nav-a3-sql-fix.txt). PAS DE RÉPONSE à 09:20Z. C'est le seul manque avant un GO.
Pose : la migration seule, staging puis prod, avec la sonde avant et après (fiche §« Avant de basculer »). Elle ne change rien tant que l'interrupteur est AUS. La bascule AN suit la fiche.
