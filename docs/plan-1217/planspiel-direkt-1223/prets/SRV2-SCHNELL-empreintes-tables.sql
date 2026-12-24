-- SRV2-SCHNELL (24.12.2026, compte 4) : LECTURE SEULE, pour COORD2. Les tables de la production en empreintes, après les fonctions.
-- Aucune donnée : des noms de tables et de tâches, des md5. À quoi ça sert : une base neuve doit avoir les mêmes colonnes, contraintes, index, vues et droits.
-- Résultat (art, nom, empreinte, séparés par une tabulation) dans prets/SRV2-SCHNELL-empreintes-tables-prod.tsv
with r as (
  select c.oid, c.relname, c.relkind, c.relrowsecurity, c.relforcerowsecurity from pg_class c
   where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v', 'm') and not c.relispartition
)
select 'colonnes' as art, r.relname::text as nom,
       (select md5(string_agg(concat_ws(' ', a.attname, format_type(a.atttypid, a.atttypmod), a.attnotnull::text, a.attgenerated::text, a.attidentity::text, pg_get_expr(d.adbin, d.adrelid)), ' | ' order by a.attname))
          from pg_attribute a left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum where a.attrelid = r.oid and a.attnum > 0 and not a.attisdropped) as empreinte from r
union all
select 'contraintes', r.relname::text, (select md5(string_agg(k.conname || ' ' || pg_get_constraintdef(k.oid), ' | ' order by k.conname)) from pg_constraint k where k.conrelid = r.oid and k.contype <> 'n') from r where r.relkind in ('r', 'p')
union all
select 'index', r.relname::text, (select md5(string_agg(pg_get_indexdef(i.indexrelid), ' | ' order by pg_get_indexdef(i.indexrelid))) from pg_index i where i.indrelid = r.oid) from r where r.relkind in ('r', 'p', 'm')
union all
select 'vue', r.relname::text, md5(pg_get_viewdef(r.oid)) from r where r.relkind in ('v', 'm')
union all
select 'droits', r.relname::text, concat_ws(' ', 'rls=' || r.relrowsecurity, 'force=' || r.relforcerowsecurity,
       (select string_agg(x.o || ':' || x.p, ' ' order by x.o, x.p) from (select o.o, p.p from unnest(array['anon', 'authenticated']) o(o), unnest(array['select', 'insert', 'update', 'delete']) p(p) where has_table_privilege(o.o, r.oid, p.p)) x)) from r
union all
select 'tache', j.jobname::text, md5(j.schedule || ' ' || btrim(j.command)) || ' ' || j.active::text from cron.job j
order by 1, 2;
