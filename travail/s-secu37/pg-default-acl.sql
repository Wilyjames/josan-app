-- s-secu37 · point 1 (anon dans public) · LECTURE SEULE, agrégats, aucune donnée de personne.
-- Demandé par M2.chef-serveur-2 (…yb2f) et A.mig (…lpvm). À jouer par M1 : staging puis production
--   cwd = REPO : node scripts/v10/balayage/sql-mondes.mjs <staging|production> "<requête>"
-- R1 attendu : aucune ligne owner=postgres ne donne quoi que ce soit à anon.
select pg_get_userbyid(d.defaclrole) as owner, d.defaclobjtype, d.defaclacl::text from pg_default_acl d join pg_namespace n on n.oid = d.defaclnamespace where n.nspname = 'public' order by 1, 2;
-- R2 attendu : rel = 0 et fn = 0 (rend sans effet les droits par défaut de supabase_admin).
select (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind in ('r','p','v','m','S') and pg_get_userbyid(c.relowner) = 'supabase_admin') as rel, (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and pg_get_userbyid(p.proowner) = 'supabase_admin') as fn;
