-- =============================================================================
-- sondes-36.sql — A.mig (jumelle M2.mig-a), 13.11.2026. LECTURE SEULE (aucune écriture).
-- FILE-36 : 13 migrations, ORDRE DE POSE : 418420 → 418460 → 418470 → 418640 → 431350 → 431410 → 418650 → 420600 → 420800 → 431400 → 431420 → 432100 → 432110.
--  (+ 431220 en fichier seul : déjà en prod, NE PAS rejouer ; elle n'est pas dans le registre attendu ci-dessous.)
-- Base = prod après le 35 : VC39 + 431340 + 431220, AVEC les fins de ligne CRLF de la prod
--  (ln_neu_zuordnen, ln_pruefen, ln_zeitraum_zuordnen, ln_zuordnung_bestaetigen, ln_zuordnung_manuell,
--  event_log_partition_anlegen). Attendus calculés sur PG16 local, transaction annulée, 0 erreur.
-- 41 objets changent ou naissent : F = fonction (md5(prosrc) + proacl), T = déclencheur, R = table.
-- Attendu null = l'objet n'existe pas encore. PG17 : une table NEUVE peut porter en plus « m » (MAINTAIN)
--  dans relacl : écart accepté s'il n'y a que ça.
-- AVANT : ecarts = 0. APRÈS : ecarts = 0, registre 13/13, app_state 94 → 95.
-- Générée : ne pas l'éditer à la main.
-- =============================================================================
-- AVANT (prod après le 35)
with soll(k, o, m, acl) as (values
  ('F', 'app_state_datei_gesundheit(text)', '04ab90c19e288f6127fd0749a3b6c3c5', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'app_state_ma_projektion(text,text,jsonb)', 'd504d020b93e6c1c0ab477b207641469', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_ma_uk_probleme_sicht(jsonb,text,text)', null, null),
  ('F', 'app_state_ma_verborgen(text)', '206e030b56c2eaffa05378ce6f363284', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'arbeitsunfaelle_eigene()', null, null),
  ('F', 'arbeitsunfall_an()', null, null),
  ('F', 'arbeitsunfall_foto_urteil(text)', null, null),
  ('F', 'arbeitsunfall_ich()', null, null),
  ('F', 'arbeitsunfall_krank_verknuepfen(uuid,text)', null, null),
  ('F', 'arbeitsunfall_melden(uuid,timestamp with time zone,text,text,text,text,boolean,boolean,text)', null, null),
  ('F', 'bautagebuch_an()', null, null),
  ('F', 'bautagebuch_elemente(jsonb)', null, null),
  ('F', 'bautagebuch_freigeben(uuid,text,boolean)', null, null),
  ('F', 'bautagebuch_liste(date,date)', null, null),
  ('F', 'bautagebuch_ort(text,integer,integer)', null, null),
  ('F', 'bautagebuch_pruefen(jsonb)', null, null),
  ('F', 'bautagebuch_schicht_lesen(text,integer,integer)', null, null),
  ('F', 'bautagebuch_schreiben(uuid,text,integer,integer,jsonb)', null, null),
  ('F', 'bautagebuch_wer(text,integer,integer)', null, null),
  ('F', 'dokumente_ketten_der_ids(text[])', '8804b246a8fcbb7ee92d519599878d9f', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'lohn_abrechnung_nur_lohn_an()', null, null),
  ('F', 'smart_ki_setzen(boolean)', null, null),
  ('F', 'smart_konto_schreiben(text,jsonb,integer)', 'f14a1e005dafe4eb99582ebb61629fe2', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verbandbuch_lesen()', null, null),
  ('F', 'verlauf_antraege_an()', null, null),
  ('F', 'verlauf_antraege_anwenden()', null, null),
  ('F', 'verlauf_antraege_bedingung(text)', null, null),
  ('F', 'verlauf_antraege_partition(text)', null, null),
  ('F', 'verlauf_antraege_sicht()', null, null),
  ('F', 'verlauf_lohn_bedingung(text)', null, null),
  ('F', 'verlauf_lohn_frei()', null, null),
  ('F', 'verlauf_lohn_maske_an()', null, null),
  ('F', 'verlauf_lohn_maske_anwenden()', null, null),
  ('F', 'verlauf_lohn_partition(text)', null, null),
  ('F', 'verlauf_lohn_zeile(text,text,text,text)', null, null),
  ('F', 'zeitbefund_abrechnung_eintraege(jsonb)', null, null),
  ('F', 'zeitbefund_abrechnung_nur_lohn_garde()', null, null),
  ('R', 'arbeitsunfaelle', null, null),
  ('R', 'bautagebuch_eintraege', null, null),
  ('T', 'app_state.trg_19z_zb_abrechnung_nur_lohn', null, null),
  ('T', 'dokumente_wache_probe.probe_trg_19z_zb_abrechnung_nur_lohn', null, null)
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
  ('F', 'app_state_datei_gesundheit(text)', 'a9a309680b4c48b93abaa45f5f89c843', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'app_state_ma_projektion(text,text,jsonb)', 'e6d8d0b48721fb182a32c9e5cbb74a94', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_ma_uk_probleme_sicht(jsonb,text,text)', '9fc5b87626704b7dc5414095c84a599b', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_ma_verborgen(text)', '778c3d40ac00dd9a4b9c24ae7ffa5d61', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'arbeitsunfaelle_eigene()', '5702911b780225d3d42adf61161eff2b', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'arbeitsunfall_an()', '82d23e7dc5b9f191ff40ba4ab36ee0a4', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'arbeitsunfall_foto_urteil(text)', '0081cadca07e4c7a6f55f1d05aedbfd5', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'arbeitsunfall_ich()', '37a4943586a1669b8b39566f590af1db', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'arbeitsunfall_krank_verknuepfen(uuid,text)', '0b47dd83f449559c9ba5dcb202915496', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'arbeitsunfall_melden(uuid,timestamp with time zone,text,text,text,text,boolean,boolean,text)', '7b391555e7c1b751adcd53b00941abdf', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'bautagebuch_an()', 'ef1bb39b817cf8ba8fc5fa802f0df49e', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'bautagebuch_elemente(jsonb)', '440e747725da6ec25c18040efd6c2fb6', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'bautagebuch_freigeben(uuid,text,boolean)', 'ab44cf6430b0c1774fd556a1234a3490', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'bautagebuch_liste(date,date)', '8a0d948f4811c6e79f7fbd82503d980b', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'bautagebuch_ort(text,integer,integer)', '6b960c8fa42db035f78b9ea0171fdbb9', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'bautagebuch_pruefen(jsonb)', 'f962e5fff0a4e360f76f281577cc8117', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'bautagebuch_schicht_lesen(text,integer,integer)', '4138cda77efd82e2f498acd9bcc05974', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'bautagebuch_schreiben(uuid,text,integer,integer,jsonb)', '37cb825acd4ece2e6ee2d8b7b3ba887a', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'bautagebuch_wer(text,integer,integer)', '0fdb6a6a8036658c0fb84abf969d2289', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'dokumente_ketten_der_ids(text[])', '6a1504c9f14bcae88066e7a00e717a2d', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'lohn_abrechnung_nur_lohn_an()', '596fc7e6d69f5004e42187811ffcfc44', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'smart_ki_setzen(boolean)', '03bed75f8ec9f2e8eaf5ff015bf09895', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'smart_konto_schreiben(text,jsonb,integer)', '706a199bf9001a63f2f3ce37d147aa79', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verbandbuch_lesen()', '2a7d530c4b3736283ef437b71918019f', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_antraege_an()', 'b00cc756de49a028a69827e79cba3587', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_antraege_anwenden()', '85c6845a97539041448f7eeec5699d69', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_antraege_bedingung(text)', 'b96dd42f4718882e87a4c2994bc72a4c', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_antraege_partition(text)', '6d6f8460c69628650082451466a80bdd', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_antraege_sicht()', 'b96c4cb95bf963f3103227162eeaea07', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_bedingung(text)', '3080861d4b791a4e4a84f6c6325c9765', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_frei()', '13568d61c1289e61629c7e4908823512', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_maske_an()', '9aed2bfc7d7363463288d1fde41aab71', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'verlauf_lohn_maske_anwenden()', 'dc0d1ffac54bcd0dd04048a158fd120d', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_lohn_partition(text)', '24baa05a677752851db49f0ba828a3ee', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_lohn_zeile(text,text,text,text)', '5a49be2cc064b4b3888051eff1b0925b', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'zeitbefund_abrechnung_eintraege(jsonb)', 'a86025eb6e22e5c25f5c8af4911af603', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('F', 'zeitbefund_abrechnung_nur_lohn_garde()', '4316b0ac4cefca6eded0215b4764ca1a', 'postgres=X/postgres,service_role=X/postgres'),
  ('R', 'arbeitsunfaelle', 'true', 'postgres=arwdDxt/postgres,service_role=arwdDxt/postgres'),
  ('R', 'bautagebuch_eintraege', 'true', 'postgres=arwdDxt/postgres,service_role=arwdDxt/postgres'),
  ('T', 'app_state.trg_19z_zb_abrechnung_nur_lohn', '4fd7fa6a7d54332fd07bcba42322ef87', ''),
  ('T', 'dokumente_wache_probe.probe_trg_19z_zb_abrechnung_nur_lohn', '46549f85acc63f04ed8e2b66066eee91', '')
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


-- registre : les 13 versions du 36
select 'REGISTRE' as sonde, count(*) as inscrites, 13 as attendues
  from supabase_migrations.schema_migrations
 where version in ('20261112418420', '20261112418460', '20261112418470', '20261112418640', '20261112431350', '20261112431410', '20261112418650', '20261112420600', '20261112420800', '20261112431400', '20261112431420', '20261112432100', '20261112432110');

-- déclencheurs sur app_state (94 avant, 95 après le 36)
select 'APP_STATE_TRIGGER' as sonde, count(*) as n, 95 as attendu
  from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal;

-- données de réglage touchées par le 36 (418420, 432100, 432110, 420600, 431250 absente) — lecture seule
-- attendu AVANT : teilrecht 4f304425…, unterkunft 0/0/0/0, aucune clé read_from du 36
-- attendu APRÈS : teilrecht dce14fcf…, unterkunft 1/1/1/1, toujours aucune clé read_from (tout AUS),
--                 rechte_katalog +2 et role_permissions +6 par rapport à AVANT (compter avant la pose)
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
