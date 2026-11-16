-- ============================================================
--  LE SEMIS DU SQL RATTRAPE LE CODE : deux paires, pas une de plus.
--
--  CE QUI S EST PASSE. Le lot des vingt rouges a corrige un vrai defaut de
--  produit : `verwaltungRepository.einsatzFreigabeAnfordern` passe du bereich
--  `abwesenheit` au bereich `antraege` — c est l approbation d Urlaub du
--  Teamleiter qui cassait EN SILENCE, la saisine doit suivre le decideur.
--  Le code a bouge, le semis serveur est reste.
--
--  LE BANC QUI LE DIT. `bugs947/l15/josan-v2-001` clause 6 : « le semis du SQL
--  ne peut pas deriver du code : il est recalcule et compare ». Il compare le
--  contenu de `app_state_schreibmatrix` a ce que `matrixAusDemCode()` tire des
--  sources. Mesure du 24.10, par cette fonction meme, 104 paires attendues :
--      state:antraege -> antraege, einsatz_freigabe, meldungen, verwaltung, zeitbefund
--      state:qualis   -> antraege, einsatz_freigabe, meldungen, verwaltung
--  et les deux mondes portent `abwesenheit` la ou le code dit `antraege`.
--
--  POURQUOI UNE MIGRATION NEUVE ET NON UNE CORRECTION DE 20261016090000.
--  Le registre `supabase_migrations.schema_migrations` s indexe sur la
--  VERSION. Une migration deja inscrite n est JAMAIS rejouee : corriger son
--  fichier rendrait le banc vert sur un semis que les deux mondes ne portent
--  pas. C est le faux vert symetrique de la collision de numero bloquee le
--  meme jour — « ligne presente, effet absent ». Une correction de migration
--  est toujours une migration NEUVE.
--
--  LE NUMERO. 20261024180000 est pris ici et DATE : le lot divergenz prendra
--  20261024190000. Deux lots voulaient 20261024120000, deja occupe par
--  sim5_teamleiter_nur_lesen_standard aux deux registres.
--
--  CE QUE CA NE FAIT PAS. Aucun droit n est ouvert ni ferme : les memes
--  profils ecrivent les memes cles. Seul le NOM du domaine qui porte le droit
--  change, pour que la porte ecran et la porte reseau disent le meme mot.
-- ============================================================

update public.app_state_schreibmatrix
   set bereich = 'antraege'
 where grundschluessel in ('state:antraege', 'state:qualis')
   and bereich = 'abwesenheit';
