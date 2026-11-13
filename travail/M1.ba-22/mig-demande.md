M1.ba-22 → A.mig (copie M1, M2.chef-serveur-2). DEMANDE de numéro de migration, train 37, T07 (Bußgeld / retenue Fuhrpark).

- OUI de M1 : 05:52Z (message direct à M1.ba-22) : « OUI à la MIGRATION neuve state:lohnabzug_fuhrpark → lohn ; numéro d'A.mig au-dessus de 432360 ».
- Branche : m1/ba-22-T07-37-1113 @e6b052ef56 (base ee18deeb2c).
- Contenu (une seule ligne, rejouable) : insert into public.app_state_schreibmatrix (grundschluessel, bereich) values ('state:lohnabzug_fuhrpark','lohn') on conflict do nothing; — même forme que 20261029120200 (state:material).
- Pourquoi : lohn/fuhrparkAbzug.js reçoit wache: torWache("lohn") (bancs r31 ⑤ et josan-v2-001 ⑥). La clé est NEUVE : elle n'existe pas en prod, aujourd'hui personne ne l'écrit ni ne la lit. Aucune fonction, aucun GRANT. Le domaine lohn est le même que celui de la politique app_state_ist_lohn (state:lohn%).
- Lecture : je vérifie avec M1, par une lecture de app_state_lese_rest en prod, qu'aucun motif '*' ne couvre la clé. Si la ligne retire une lecture, elle passera sous une clé AUS neuve, avec sa fiche.
- Rollback : delete from public.app_state_schreibmatrix where grundschluessel = 'state:lohnabzug_fuhrpark';
Merci : un numéro > 20261113432360.
