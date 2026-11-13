-- M2.s-secu37 · point 1 · MESURE des droits du rôle anon dans le schéma public. LECTURE SEULE, agrégats et noms
-- d'OBJETS seulement (aucune ligne de table, aucune donnée de personne). Déjà jouée en staging le 13.11 ~03:10Z :
-- staging = table 416/0, vue 6/0, séquence 17/0, fonction 1572/1 (konto_vor_anfrage(), anon), USAGE oui, CREATE non.
-- Lancer : node scripts/v10/balayage/sql-mondes.mjs production "$(cat travail/s-secu37/mesure-prod.sql)"   (une seule requête)
with anon as (select oid from pg_roles where rolname = 'anon'),
rel as (
  select case c.relkind when 'r' then 'table' when 'p' then 'table' when 'v' then 'vue' when 'm' then 'vue_mat' when 'S' then 'sequence' end as kind,
         c.relname as objet,
         (select string_agg(pr, ',') from unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) pr
           where has_table_privilege('anon', c.oid, pr)) as droits
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r','p','v','m','S')),
fn as (
  select p.oid::regprocedure::text as objet,
         has_function_privilege('anon', p.oid, 'EXECUTE') as exe,
         exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = (select oid from anon)) as direct
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public')
select json_build_object(
  'agregats', (select json_agg(json_build_object('kind', kind, 'objets', n, 'avec_droit_anon', a)) from
               (select kind, count(*) n, count(*) filter (where droits is not null) a from rel group by kind
                union all select 'fonction', count(*), count(*) filter (where exe) from fn) t),
  'objets_ouverts_a_anon', (select json_agg(json_build_object('kind', kind, 'objet', objet, 'droits', droits)) from rel where droits is not null),
  'fonctions_ouvertes_a_anon', (select json_agg(json_build_object('fonction', objet, 'par', case when direct then 'anon' else 'public' end)) from fn where exe),
  'schema_usage', has_schema_privilege('anon', 'public', 'USAGE'),
  'schema_create', has_schema_privilege('anon', 'public', 'CREATE')
) as mesure;
