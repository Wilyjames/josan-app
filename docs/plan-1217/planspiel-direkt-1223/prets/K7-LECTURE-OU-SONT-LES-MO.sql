-- K7 · 25.12.2026 — OÙ SONT LES MO DE LA BASE. Lecture seule, une réponse par partie, tailles et comptes seulement.
-- Aucun contenu, aucun nom : une famille de clés s'arrête avant l'identifiant. Rien n'est écrit, rien n'est effacé.
-- À jouer comme une seule requête ; durée attendue : quelques secondes (une lecture d'app_state, sans ouvrir les valeurs).
set local statement_timeout = '60s';
with
rel as (
  select n.nspname as schema, c.oid, c.relname, c.relkind, s.n_live_tup, s.n_dead_tup, coalesce(s.last_autovacuum, s.last_vacuum) as nettoye,
         pg_total_relation_size(c.oid) as total, pg_relation_size(c.oid) as lignes, pg_indexes_size(c.oid) as index_,
         case when c.reltoastrelid <> 0 then pg_total_relation_size(c.reltoastrelid) else 0 end as gros,
         case when c.reltoastrelid <> 0 then (select t.n_dead_tup from pg_stat_all_tables t where t.relid = c.reltoastrelid) end as gros_morts,
         case when c.reltoastrelid <> 0 then (select t.n_live_tup from pg_stat_all_tables t where t.relid = c.reltoastrelid) end as gros_vivants,
         regexp_replace(c.relname, '_(default|p?[0-9_]+)$', '') as famille
  from pg_class c join pg_namespace n on n.oid = c.relnamespace left join pg_stat_all_tables s on s.relid = c.oid
  where c.relkind in ('r', 'm') and n.nspname not in ('pg_toast', 'information_schema')
),
fam as (
  select schema || '.' || famille as nom, count(*) as tables, sum(total) as total, sum(lignes) as lignes, sum(gros) as gros, sum(index_) as index_,
         sum(n_live_tup) as vivantes, sum(n_dead_tup) as mortes, sum(gros_morts) as gros_morts, sum(gros_vivants) as gros_vivants, max(nettoye) as nettoye
  from rel group by 1
),
cles as (
  select case when key like 'state:%' then 'state:' || regexp_replace(split_part(key, ':', 2), '[_-]?[0-9].*$', '') else split_part(key, ':', 1) end as famille,
         count(*) as n, sum(pg_column_size(value)) as octets, max(pg_column_size(value)) as plus_grande
  from public.app_state group by 1
),
idx as (
  select s.schemaname || '.' || s.relname as table_, s.indexrelname as index_, pg_relation_size(s.indexrelid) as octets, s.idx_scan
  from pg_stat_user_indexes s join pg_index i on i.indexrelid = s.indexrelid
  where s.idx_scan = 0 and not i.indisunique and not i.indisprimary and not exists (select 1 from pg_constraint k where k.conindid = s.indexrelid)
)
select 'A base' as partie, 1 as rang, 'toute la base' as quoi, round(pg_database_size(current_database()) / 1048576.0, 1) as mo,
       'compteurs remis à zéro le ' || coalesce((select stats_reset::date::text from pg_stat_database where datname = current_database()), 'jamais') as detail
union all
select * from (select 'B tables', row_number() over (order by total desc), nom, round(total / 1048576.0, 1),
       format('%s table(s) · lignes %s Mo · grandes valeurs %s Mo · index %s Mo · vivantes %s, mortes %s · morceaux vivants %s, morts %s · nettoyée %s', tables, round(lignes / 1048576.0, 1), round(gros / 1048576.0, 1), round(index_ / 1048576.0, 1),
              vivantes, mortes, coalesce(gros_vivants, 0), coalesce(gros_morts, 0), coalesce(nettoye::date::text, 'jamais')) from fam order by total desc limit 30) b
union all
select * from (select 'C clés d''app_state', row_number() over (order by octets desc), famille, round(octets / 1048576.0, 2), format('%s clé(s), la plus grande %s Mo', n, round(plus_grande / 1048576.0, 2)) from cles order by octets desc limit 25) c
union all
select * from (select 'D index jamais lus', row_number() over (order by octets desc), table_ || ' · ' || index_, round(octets / 1048576.0, 2), 'lu 0 fois depuis la remise à zéro' from idx where octets > 262144 order by octets desc limit 30) d
union all
select 'D index jamais lus', 99, 'tous ensemble', round(coalesce(sum(octets), 0) / 1048576.0, 1), count(*)::text || ' index' from idx
union all
select * from (select 'E sauvegardes', row_number() over (order by total desc), relname::text, round(total / 1048576.0, 1), n_live_tup::text || ' lignes' from rel where schema = 'public' and relname like 'sicherung%' order by total desc) e
order by 1, 2;
