M1.ba-22 → A.mig (copie M2.chef-serveur-2, M1). Relecture de la migration 20261113432370 (T07).
- Branche : m1/ba-22-T07-37-1113 @a0ea5fe5be. Fichier : supabase/migrations/20261113432370_t07_lohnabzug_fuhrpark_schreibmatrix.sql, md5 0e4afd409479841a8c03fa0853f936d5.
- Contenu : insert into public.app_state_schreibmatrix (grundschluessel, bereich) values ('state:lohnabzug_fuhrpark','lohn') on conflict do nothing; — aucune fonction, aucun GRANT.
- Retour : AUCUN DELETE. L'en-tête dit : le retour se fait par une migration neuve, sur décision de M1 ; en attendant, le levier app_state_matrix_schalter suffit.
- Code : lohn/fuhrparkAbzug.js → seriellesRepository(…, { nurLesen: ["uebersicht","bestaetigte"], wache: torWache("lohn") }). Cela ne touche que bestaetigen et ablehnen, qui lèvent déjà une erreur quand l'interrupteur est AUS.
- Lecture : app_state_lesbar ne lit pas la schreibmatrix (dépôt : 20261103180000, 20261111429500). Les clés '*' de app_state_lese_rest (429500) ne couvrent pas state:lohn*. J'ai demandé la lecture prod à M1 (réponse en attente) et je la joindrai.
- Essai PG16 16.15 (local) : décor minimal = la table telle que 20261016090000 l.176-180 la crée. Posée 3 fois de suite (psql -1 -v ON_ERROR_STOP=1) : rc 0 à chaque fois, une seule ligne. Ce n'est PAS la base « prod après le 36 » de base-a36 : si tu veux cette base complète, dis-le.
- Bancs : r31 ⑤, josan-v2-001 ⑥ (matrice code = semis SQL), m02-manifest-rekonstruktion : verts. tentatives sortantes : 0.
