-- =============================================================================
-- sondes-36-v6.sql — A.mig (jumelle M2.mig-a), 13.11.2026. LECTURE SEULE (aucune écriture).
-- FILE-36 : 5 migrations, ORDRE DE POSE : 431350 → 431410 → 431420 → 432100 → 432110.
--  (SORTIES : 418420, 418460, 418470, 418640, 418650, 420600, 420800, 431400. + 431220 en fichier seul : déjà en prod, NE PAS rejouer ; elle n'est pas dans le registre attendu ci-dessous.)
-- Base = prod après le 35 : VC39 + 431340 + 431220, AVEC les fins de ligne CRLF de la prod
--  (ln_neu_zuordnen, ln_pruefen, ln_zeitraum_zuordnen, ln_zuordnung_bestaetigen, ln_zuordnung_manuell,
--  event_log_partition_anlegen). Attendus calculés sur PG16 local, transaction annulée, 0 erreur.
-- 7 objets changent ou naissent : F = fonction (md5(prosrc) + proacl), T = déclencheur, R = table.
-- Attendu null = l'objet n'existe pas encore. PG17 : une table NEUVE peut porter en plus « m » (MAINTAIN)
--  dans relacl : écart accepté s'il n'y a que ça.
-- AVANT : ecarts = 0. APRÈS : ecarts = 0, registre 5/5, app_state 94 → 94.
-- Générée : ne pas l'éditer à la main.
-- =============================================================================
-- AVANT (prod après le 35)
with soll(k, o, m, acl) as (values
  ('F', 'dokumente_ketten_der_ids(text[])', '8804b246a8fcbb7ee92d519599878d9f', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_bedingung(text)', null, null),
  ('F', 'verlauf_lohn_frei()', null, null),
  ('F', 'verlauf_lohn_maske_an()', null, null),
  ('F', 'verlauf_lohn_maske_anwenden()', null, null),
  ('F', 'verlauf_lohn_partition(text)', null, null),
  ('F', 'verlauf_lohn_zeile(text,text,text,text)', null, null)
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
)
select 'AVANT' as sonde,
       count(*) filter (where s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) as ok,
       count(*) filter (where not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl))) as ecarts,
       string_agg(case when not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) then s.k || ':' || s.o end, ' ; ') as liste
  from soll s left join ist i on i.k = s.k and i.o = s.o;


-- APRES (après le 36)
with soll(k, o, m, acl) as (values
  ('F', 'dokumente_ketten_der_ids(text[])', '6a1504c9f14bcae88066e7a00e717a2d', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_bedingung(text)', '3080861d4b791a4e4a84f6c6325c9765', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_frei()', '13568d61c1289e61629c7e4908823512', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_maske_an()', '9aed2bfc7d7363463288d1fde41aab71', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_maske_anwenden()', 'dc0d1ffac54bcd0dd04048a158fd120d', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_lohn_partition(text)', '24baa05a677752851db49f0ba828a3ee', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_lohn_zeile(text,text,text,text)', '5a49be2cc064b4b3888051eff1b0925b', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres')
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
)
select 'APRES' as sonde,
       count(*) filter (where s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) as ok,
       count(*) filter (where not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl))) as ecarts,
       string_agg(case when not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) then s.k || ':' || s.o end, ' ; ') as liste
  from soll s left join ist i on i.k = s.k and i.o = s.o;


-- registre : les 5 versions du 36
select 'REGISTRE' as sonde, count(*) as inscrites, 5 as attendues
  from supabase_migrations.schema_migrations
 where version in ('20261112431350', '20261112431410', '20261112431420', '20261112432100', '20261112432110');

-- déclencheurs sur app_state (94 avant, 94 après le 36)
select 'APP_STATE_TRIGGER' as sonde, count(*) as n, 94 as attendu
  from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal;

-- données de réglage touchées par le 36 v6 (432100, 432110) — lecture seule
-- attendu AVANT : teilrecht 4f304425…, unterkunft 0/0/0/0, aucune clé read_from du 36
-- attendu APRÈS : teilrecht dce14fcf…, unterkunft 0/0/0/0, toujours aucune clé read_from (tout AUS),
--                 rechte_katalog et role_permissions INCHANGÉS par rapport à AVANT
select 'DONNEES' as sonde, 'teilrecht_dokumente' as quoi,
       md5(coalesce(string_agg(bereich||'='||regel::text, '|' order by bereich), '')) as valeur
  from public.app_state_teilrecht where grundschluessel = 'state:dokumente'
union all
select 'DONNEES', 'unterkunft_probleme',
       (select count(*) from public.app_state where key = 'state:unterkunft_probleme')::text||'/'||
       (select count(*) from public.app_state_eigen_spec where grundschluessel = 'state:unterkunft_probleme')::text||'/'||
       (select count(*) from public.app_state_ma_leseliste where muster = 'state:unterkunft_probleme')::text||'/'||
       (select count(*) from public.app_state_ma_schreibregel where muster = 'state:unterkunft_probleme')::text
union all
select 'DONNEES', 'rechte_katalog_n', (select count(*) from public.rechte_katalog)::text
union all
select 'DONNEES', 'role_permissions_n', (select count(*) from public.role_permissions)::text
union all
select 'DONNEES', 'read_from_cles_36', coalesce((select string_agg(k, ',' order by k) from public.app_config c, jsonb_object_keys(c.value) k
  where c.key = 'read_from' and k in ('verlauf:lohn_verdeckt','verlauf:antraege_wie_bildschirm','lohn:abrechnung_nur_lohn',
        'dokumente:ketten_filter_vorher','smart.ki_knopf','ln:ordre_entscheid_ln','dokumente:umlauf_natur')), '(aucune)');
