-- =============================================================================
--  HOTFIX 20261214120800 · MESURE EN PROD, LECTURE SEULE — à jouer AVANT puis APRÈS la migration (rôle postgres, éditeur SQL).
--  Tout est dans une transaction READ ONLY, terminée par ROLLBACK : rien n'est écrit (les fonctions lues sont « stable » ; leur
--  cache de clé passe par set_config local à la transaction).
--  Remplacer <GF-UUID> par l'id du compte GF (auth.users.id) — UN seul endroit par bloc ; ne pas le recopier dans un message.
--  Cible : < 1 s pour chacune des deux lectures (statement_timeout du rôle authenticated : 8 s).
-- =============================================================================

-- ① TEMPS des deux lectures, comme la page les appelle (compte GF, rôle authenticated) — lire « Execution Time ».
begin transaction read only;
select set_config('request.jwt.claims', json_build_object('sub', '<GF-UUID>', 'role', 'authenticated')::text, true);
set local role authenticated;
explain (analyze, buffers) select public.zwilling_regler_lesen();
explain (analyze, buffers) select public.zwilling_autonomie_lesen();
rollback;

-- ② EMPREINTE des deux réponses (AVANT et APRÈS doivent être ÉGALES si rien n'a été réglé entre-temps) ; « tag » est le jour de Berlin.
begin transaction read only;
select set_config('request.jwt.claims', json_build_object('sub', '<GF-UUID>', 'role', 'authenticated')::text, true);
set local role authenticated;
select md5(public.zwilling_regler_lesen()::text) as regler_md5, md5(public.zwilling_autonomie_lesen()::text) as autonomie_md5,
       length(public.zwilling_autonomie_lesen()::text) as autonomie_laenge;
rollback;

-- ③ APRÈS seulement : pour CHAQUE ligne du catalogue, le calcul ensembliste = le calcul ligne à ligne (attendu : abweichungen = 0,
--    zeilen = taille du catalogue, ohne = 0). Rôle postgres (la fonction est réservée à service_role) ; quelques secondes (ligne à ligne).
begin transaction read only;
select count(*) as zeilen,
       count(*) filter (where x.katalog_id is null) as ohne,
       count(*) filter (where x.stufe is distinct from public.zwilling_autonomie_stufe(k.id)
                           or x.grenze is distinct from public.zwilling_autonomie_grenze(k.id)) as abweichungen
  from public.zwilling_katalog k left join public.zwilling_autonomie_stufen() x on x.katalog_id = k.id;
explain (analyze, buffers) select count(*) from public.zwilling_autonomie_stufen();
rollback;
