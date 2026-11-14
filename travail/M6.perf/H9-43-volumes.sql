-- =============================================================================
-- H9 · MESURE FINALE (train 43) · KIT DE LECTURE DES VOLUMES — LECTURE SEULE
-- Préparé par M6.PERF. JAMAIS joué par un lot : M6 le joue (staging d'abord).
-- But : semer le monde de banc (scripts/r33/boot-bank/welt.mjs) aux VOLUMES réels,
-- puis remesurer Verlauf (G1-001), Diagnose (G1-002), démarrage Dispo (G1-011),
-- Dokumente & Befähigungen (D03-G1-005), crash (G1-013). Cf. RAPPORT-H9.md.
-- Aucune valeur métier lue : seulement des comptes, des tailles, des noms de
-- type/table/clé technique. Aucune personne, aucun contenu, aucun payload.
-- Jouer : REPO=<worktree> node <bus>/outils/m4/kit-lecture-sql.mjs <monde> <ce fichier>
-- =============================================================================
begin transaction read only;
set local statement_timeout = '15s';
set local lock_timeout = '2s';

-- 9.1 Verlauf : event_log, volume total et récent (estimation du catalogue + compte exact sur 30 j).
select (select reltuples::bigint from pg_class where oid = 'public.event_log_default'::regclass) as lignes_estimees,
       pg_size_pretty(pg_total_relation_size('public.event_log_default'::regclass)) as taille,
       (select count(*) from public.event_log where am > now() - interval '30 days') as lignes_30j,
       (select count(*) from public.event_log where am > now() - interval '1 day') as lignes_24h;

-- 9.2 Verlauf : taille moyenne et p95 d'une ligne (payload compris), sur 30 j.
select round(avg(pg_column_size(l.*)))::int as octets_moy,
       percentile_disc(0.95) within group (order by pg_column_size(l.*)) as octets_p95,
       max(pg_column_size(l.*)) as octets_max
  from public.event_log l where l.am > now() - interval '30 days';

-- 9.3 Verlauf : répartition par table métier sur 30 j (15 premières) — noms de tables seulement.
select coalesce(tabelle, '(aucune)') as tabelle, count(*) as lignes
  from public.event_log where am > now() - interval '30 days'
 group by 1 order by 2 desc limit 15;

-- 9.4 Verlauf : la journée la plus chargée des 30 j (ce que l'écran d'un jour doit tenir).
select max(n) as lignes_jour_max, round(avg(n))::int as lignes_jour_moy
  from (select date_trunc('day', am) d, count(*) n from public.event_log
         where am > now() - interval '30 days' group by 1) j;

-- 9.5 Dokumente : têtes de documents (ce que dokumente_koepfe_stand_seit rend au démarrage).
select count(*) as cles, sum(n) as tetes, pg_size_pretty(sum(o)::bigint) as octets_tetes,
       max(n) as tetes_max_par_cle
  from (select key, count(*) n, sum(octet_length(kopf_t::text)) o
          from public.dokumente_kopf_zeile group by key) k;

-- 9.6 Dokumente : tombes et état.
select (select count(*) from public.dokumente_kopf_weg) as tombes,
       (select count(*) from public.dokumente_kopf_stand) as etats;

-- 9.7 Le KV des documents (doublon du premier démarrage, H9-C2) : taille seule.
select key, octet_length(value) as octets, version
  from public.app_state where key in ('state:dokumente') ;

-- 9.8 Droits (H9-C4) : taille de la matrice que chaque démarrage télécharge.
select (select count(*) from public.role_permissions) as role_permissions,
       pg_size_pretty(pg_total_relation_size('public.role_permissions'::regclass)) as rp_taille,
       (select count(*) from public.rechte_katalog) as rechte_katalog;

-- 9.9 Diagnose et Befähigungen : tables candidates, comptes du catalogue (aucune ligne lue).
select relname as table_, n_live_tup as lignes, pg_size_pretty(pg_total_relation_size(relid)) as taille
  from pg_stat_user_tables
 where relname ~ '(divergenz|diagnose|befaehig|qualifik|unterweis|dokument)'
 order by n_live_tup desc limit 20;

-- 9.10 Le démarrage Dispo : app_state par famille (les 15 plus lourdes) — même forme que H10 01·1.2.
select split_part(key, ':', 1) || ':' || split_part(split_part(key, ':', 2), '_', 1) as famille,
       count(*) as cles, sum(octet_length(value))::bigint as octets
  from public.app_state group by 1 order by 3 desc limit 15;
rollback;
