-- SRV2-SCHNELL · 23.12.2026 — CE QUI PÈSE DANS app_state. LECTURE SEULE, pour COORD2. Aucune valeur, aucun nom, aucun identifiant : des familles, des nombres.
-- Durée : M1 et M2 lisent les tailles (quelques secondes) ; M3 et M4 ouvrent les photos et les fichiers (jusqu'à une minute). À lancer hors des heures chargées.
begin transaction read only;
set local statement_timeout = '180s';

-- M1 · par famille : nombre, texte, place sur le disque, ce qui a bougé depuis le 12.11., la plus grosse valeur
with f as (
  select case when key like 'demo:%' then 'demo:*'
              when key ~ '^backup:okt-umschluesseln:' then 'backup:okt-umschluesseln:*'
              when key ~ '^backup:vor_wiederherstellung:(g|t):' then 'backup:vor_wiederherstellung (Teile)'
              when key ~ '^backup:' then 'backup: ' || split_part(key, ':', 2)
              when key ~ '^chat:konv:' then 'chat:konv:*' when key ~ '^plan:week:' then 'plan:week:*'
              when key ~ '^state:eventlog_archiv:' then 'state:eventlog_archiv:*' when key ~ '^state:eventlog:' then 'state:eventlog:*'
              when key ~ '^(state|app|plan):[a-z0-9_-]+$' then key
              else split_part(key, ':', 1) || ':*' end as familie,
         octet_length(value) t, pg_column_size(value) d, updated_at u from public.app_state)
select familie, count(*) n, pg_size_pretty(sum(t)) text, pg_size_pretty(sum(d)) disque, pg_size_pretty(max(t)::bigint) plus_grosse,
       count(*) filter (where u >= '2026-11-12') n_depuis_1211, pg_size_pretty(coalesce(sum(t) filter (where u >= '2026-11-12'), 0)) text_depuis_1211, min(u)::date premiere, max(u)::date derniere
  from f group by 1 order by sum(t) desc limit 45;
select count(*) n, pg_size_pretty(sum(octet_length(value))) text, pg_size_pretty(pg_total_relation_size('public.app_state')) table_entiere, pg_size_pretty(pg_database_size(current_database())) base from public.app_state;

-- M2 · les fichiers « file: » par mois de dernière écriture, par sorte, et les tailles
select to_char(updated_at, 'YYYY-MM') mois, count(*) n, pg_size_pretty(sum(octet_length(value))) text, pg_size_pretty(percentile_cont(0.5) within group (order by octet_length(value))::bigint) moitie, pg_size_pretty(max(octet_length(value))::bigint) max
  from public.app_state where key like 'file:%' and value is not null and value <> 'null' group by 1 order by 1;
select coalesce(k.typ, '(ohne)') sorte, count(*) n, pg_size_pretty(sum(k.laenge)) text from public.app_state_datei_kopf k where k.key like 'file:%' group by 1 order by sum(k.laenge) desc nulls last limit 12;

-- M3 · les photos « backup: » : ce qu'elles contiennent, par famille de clés (une photo entière est UNE valeur)
with b as materialized (select key, value::jsonb j, octet_length(value) t, updated_at u from public.app_state where key ~ '^backup:' and key !~ '^backup:(okt-umschluesseln|vor_wiederherstellung:(g|t)):' and value ~ '"keys"')
select split_part(b.key, ':', 2) photo, b.u::date du, pg_size_pretty(b.t::bigint) entiere, split_part(e.key, ':', 1) famille, count(*) cles, pg_size_pretty(sum(octet_length(e.value::text))) text
  from b, jsonb_each(b.j -> 'keys') e where e.value <> 'null'::jsonb group by 1, 2, 3, 4, b.t order by b.t desc, sum(octet_length(e.value::text)) desc;

-- M4 · le même fichier gardé plusieurs fois (empreinte, nom et sorte pareils), et les fichiers que plus rien ne nomme (marque déjà calculée chaque heure)
select count(*) groupes, sum(n - 1) copies_en_trop, pg_size_pretty(sum(t - m)) text_en_trop
  from (select sha256, name, typ, count(*) n, sum(laenge) t, max(laenge) m from public.app_state_datei_kopf where key like 'file:%' and sha256 is not null group by 1, 2, 3 having count(*) > 1) x;
select count(*) sans_reference, pg_size_pretty(sum(octet_length(a.value))) text, min(w.seit)::date depuis from public.app_state_datei_waise w join public.app_state a on a.key = w.key where w.waise;

-- M5 · écrit deux fois : le texte du magasin et ses lignes dans les tables
select z.schluessel cle, pg_size_pretty(max(octet_length(a.value))::bigint) magasin, count(*) lignes, pg_size_pretty(sum(pg_column_size(z.*))) tables
  from public.kv_zeilen z join public.app_state a on a.key = z.schluessel where z.schluessel ~ '^(state|app):[a-z0-9_-]+$' group by 1 order by max(octet_length(a.value)) desc limit 20;
rollback;
