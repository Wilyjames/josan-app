-- =============================================================================
-- H10 · KIT DE MESURE (LECTURE SEULE) · 01 · TAILLES ET RÉTENTION (~47 Mo)
-- Préparé par PERF (train 40). JAMAIS joué par un lot : rendu à M4, qui le joue
-- lui-même (staging d'abord). Toute requête est dans une transaction READ ONLY,
-- bornée à 15 s, terminée par ROLLBACK : aucune écriture n'est possible.
-- Aucune valeur métier n'est lue : seulement des tailles, des comptes, des stats.
-- =============================================================================
begin transaction read only;
set local statement_timeout = '15s';
set local lock_timeout = '2s';

-- 1.1 La base et ses 15 plus grosses tables (données + index + toast).
select pg_size_pretty(pg_database_size(current_database())) as base;
select c.oid::regclass as table_, pg_size_pretty(pg_total_relation_size(c.oid)) as total,
       pg_size_pretty(pg_relation_size(c.oid)) as donnees,
       pg_size_pretty(pg_indexes_size(c.oid)) as index_, s.n_live_tup, s.n_dead_tup,
       s.last_autovacuum, s.last_autoanalyze
  from pg_class c join pg_stat_user_tables s on s.relid = c.oid
 order by pg_total_relation_size(c.oid) desc limit 15;

-- 1.2 app_state par famille de clés (préfixe avant « : » ou « _ ») : volume et âge.
select split_part(key, ':', 1) || ':' || split_part(split_part(key, ':', 2), '_', 1) as famille,
       count(*) as cles, pg_size_pretty(sum(octet_length(value))::bigint) as octets,
       min(updated_at) as plus_ancienne, max(updated_at) as plus_recente
  from public.app_state group by 1 order by sum(octet_length(value)) desc limit 25;

-- 1.3 state:msgs qui grossit : taille, nombre, version (aucun message lu).
select octet_length(value) as octets, version, updated_at,
       case when jsonb_typeof(value::jsonb) = 'array' then jsonb_array_length(value::jsonb) end as messages
  from public.app_state where key = 'state:msgs';

-- 1.4 Le stockage (buckets) : objets et volume par bucket.
select bucket_id, count(*) as objets,
       pg_size_pretty(sum(coalesce((metadata->>'size')::bigint, 0))) as volume,
       min(created_at) as plus_ancien
  from storage.objects group by 1 order by sum(coalesce((metadata->>'size')::bigint, 0)) desc;
rollback;
