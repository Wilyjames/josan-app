-- =============================================================================
-- H10 · KIT DE MESURE (LECTURE SEULE) · 03 · INDEX role_permissions ET INDEX INUTILES
-- Préparé par PERF (train 40). JAMAIS joué par un lot : rendu à M4, qui le joue
-- lui-même (staging d'abord). Toute requête est dans une transaction READ ONLY,
-- bornée à 15 s, terminée par ROLLBACK : aucune écriture n'est possible.
-- Aucune valeur métier n'est lue : seulement des tailles, des comptes, des stats.
-- =============================================================================
begin transaction read only;
set local statement_timeout = '15s';
set local lock_timeout = '2s';

-- 3.1 role_permissions : balayages séquentiels contre index (attendu : idx_scan ≫ seq_scan).
select t.seq_scan, t.seq_tup_read, t.idx_scan, t.n_live_tup,
       (select idx_scan from pg_stat_user_indexes i where i.indexrelname = 'role_permissions_permission_rolle_idx') as idx_permission_rolle,
       (select stats_reset from pg_stat_database where datname = current_database()) as stats_reset
  from pg_stat_user_tables t where t.relid = 'public.role_permissions'::regclass;

-- 3.2 Index jamais utilisés depuis la remise à zéro (hors clés primaires et uniques).
select s.relid::regclass as table_, s.indexrelid::regclass as index_, pg_size_pretty(pg_relation_size(s.indexrelid)) as taille
  from pg_stat_user_indexes s join pg_index i on i.indexrelid = s.indexrelid
 where s.idx_scan = 0 and not i.indisprimary and not i.indisunique
 order by pg_relation_size(s.indexrelid) desc limit 20;
rollback;
