-- =============================================================================
-- sondes-express.sql v3 (app_state 95 : le 35 FINAL sans 431160) — A.mig (jumelle M2.mig-a), 12.11.2026 18:00Z. LECTURE SEULE. Générée, ne pas éditer à la main.
-- EXPRESS après le 35 : 20261112431340 (ketten-500, md5 10ea6f61) puis 20261112431350 (verlauf-lohn-verdeckt, md5 984850e4).
-- Base : prod = 34 + 431220 + le 35 FINAL (FILE-35 FINALE V-A 49 ou V-B 47). Attendus calculés sur PG16 (prod fidèle p34d).
-- 13 objets : 8 changés par l'express + 5 GARDES (corps verlauf_* et event_log_partition_anlegen : identiques avant/après,
--   aucune greffe sous AUS). F = fonction (md5(prosrc) + proacl), T = déclencheur, R = table, P = policy.
-- AVANT la pose : AVANT -> ecarts 0. APRÈS les deux : APRES -> ecarts 0, registre 2/2, app_state = 95, 0 policy event_log_lohn,
--   les deux interrupteurs absents (AUS).
-- Les deux commutent (aucun objet commun) : ordre 431340 puis 431350.
-- =============================================================================
-- AVANT (après le 35)
with soll(k, o, m, acl) as (values
  ('F', 'dokumente_ketten_der_ids(text[])', '8d31f670f719c7a956a6f3bdc8cbbe75', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'dokumente_ketten_filter_vorher_an()', null, null),
  ('F', 'verlauf_lohn_bedingung(text)', null, null),
  ('F', 'verlauf_lohn_frei()', null, null),
  ('F', 'verlauf_lohn_maske_an()', null, null),
  ('F', 'verlauf_lohn_maske_anwenden()', null, null),
  ('F', 'verlauf_lohn_partition(text)', null, null),
  ('F', 'verlauf_lohn_zeile(text,text,text,text)', null, null),
  ('F', 'event_log_partition_anlegen(date)', '121adf4ba9ee11e3b7b92353769b7100', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_nutzung(text,timestamp with time zone,text[])', 'ecd87fce45aa14e8ef41fdacca89e118', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_richtigstellungen(text,integer,text[])', 'a0124ef1b9fb0eedc1518154f7d6670d', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_seite(text,timestamp with time zone,timestamp with time zone,text,timestamp with time zone,bigint,integer)', 'cd6867dcfa8ff4cd97d299477a00a427', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_zu_refs(text[],integer)', '61c23ed039980214785a096ecc9b94d4', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres')
), ist as (
  select 'F'::text k, p.oid::regprocedure::text o, md5(p.prosrc) m, coalesce(array_to_string(p.proacl, ','), '') acl
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
  union all
  select 'T', c.relname || '.' || t.tgname, md5(pg_get_triggerdef(t.oid)), ''
    from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and not t.tgisinternal
  union all
  select 'R', c.relname, c.relrowsecurity::text, coalesce(array_to_string(c.relacl, ','), '')
    from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'
  union all
  select 'P', c.relname || '.' || pol.polname,
         md5(coalesce(pg_get_expr(pol.polqual, pol.polrelid), '') || '|' || coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid), '')),
         pol.polroles::text
    from pg_policy pol join pg_class c on c.oid = pol.polrelid
)
select 'AVANT' as sonde,
       count(*) filter (where s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) as ok,
       count(*) filter (where not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl))) as ecarts,
       string_agg(case when not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) then s.k || ':' || s.o end, ' ; ') as liste
  from soll s left join ist i on i.k = s.k and i.o = s.o;


-- APRES (après les deux)
with soll(k, o, m, acl) as (values
  ('F', 'dokumente_ketten_der_ids(text[])', '8804b246a8fcbb7ee92d519599878d9f', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'dokumente_ketten_filter_vorher_an()', '6ad653d77023d6eef057aa6a9d8c8b66', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_bedingung(text)', '3080861d4b791a4e4a84f6c6325c9765', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_frei()', '13568d61c1289e61629c7e4908823512', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_maske_an()', '9aed2bfc7d7363463288d1fde41aab71', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_maske_anwenden()', 'd2035d76b2a6c6030fef348c6d7496c0', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_lohn_partition(text)', '24baa05a677752851db49f0ba828a3ee', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_lohn_zeile(text,text,text,text)', '5a49be2cc064b4b3888051eff1b0925b', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'event_log_partition_anlegen(date)', '121adf4ba9ee11e3b7b92353769b7100', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_nutzung(text,timestamp with time zone,text[])', 'ecd87fce45aa14e8ef41fdacca89e118', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_richtigstellungen(text,integer,text[])', 'a0124ef1b9fb0eedc1518154f7d6670d', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_seite(text,timestamp with time zone,timestamp with time zone,text,timestamp with time zone,bigint,integer)', 'cd6867dcfa8ff4cd97d299477a00a427', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_zu_refs(text[],integer)', '61c23ed039980214785a096ecc9b94d4', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres')
), ist as (
  select 'F'::text k, p.oid::regprocedure::text o, md5(p.prosrc) m, coalesce(array_to_string(p.proacl, ','), '') acl
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
  union all
  select 'T', c.relname || '.' || t.tgname, md5(pg_get_triggerdef(t.oid)), ''
    from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and not t.tgisinternal
  union all
  select 'R', c.relname, c.relrowsecurity::text, coalesce(array_to_string(c.relacl, ','), '')
    from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'
  union all
  select 'P', c.relname || '.' || pol.polname,
         md5(coalesce(pg_get_expr(pol.polqual, pol.polrelid), '') || '|' || coalesce(pg_get_expr(pol.polwithcheck, pol.polrelid), '')),
         pol.polroles::text
    from pg_policy pol join pg_class c on c.oid = pol.polrelid
)
select 'APRES' as sonde,
       count(*) filter (where s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) as ok,
       count(*) filter (where not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl))) as ecarts,
       string_agg(case when not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) then s.k || ':' || s.o end, ' ; ') as liste
  from soll s left join ist i on i.k = s.k and i.o = s.o;


-- registre
select 'REGISTRE' as sonde, count(*) as inscrites, 2 as attendues
  from supabase_migrations.schema_migrations where version in ('20261112431340', '20261112431350');
select 'APP_STATE_TRIGGER' as sonde, count(*) as n, 95 as attendu
  from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal;
-- AUS : aucune policy event_log_lohn tant que l'interrupteur n'est pas passé ET anwenden() appelée
select 'POLICY_LOHN' as sonde, count(*) as n, 0 as attendu from pg_policy where polname = 'event_log_lohn';
-- interrupteurs : doivent rester absents (AUS) après la pose
select 'INTERRUPTEURS' as sonde,
       (select c.value ->> 'dokumente:ketten_filter_vorher' from public.app_config c where c.key = 'read_from') as ketten,
       (select c.value ->> 'verlauf:lohn_verdeckt' from public.app_config c where c.key = 'read_from') as lohn;
