-- =============================================================================
-- sondes-37-v9.sql — A.mig, 13.11.2026 (GEL 37 @5d19e0c919 + 432560 PT409). LECTURE SEULE (aucune écriture). Générée : ne pas l'éditer à la main.
-- FILE-37 v9 : 25 migrations (docs/a-mig-34/FILE-37-v9.txt), ordre = ordre des numéros.
-- Base = prod après le 36 (@ee18deeb2c), corps CRLF de la prod (5 ln_* + event_log_partition_anlegen),
--  app_state 94 déclencheurs. Attendus calculés sur PG16 local (transaction annulée, 0 erreur), avec les
--  privilèges par défaut de Supabase simulés (anon, authenticated, service_role sur tout objet neuf).
-- 115 objets changent ou naissent : F fonction (md5(prosrc) + proacl triée), T déclencheur, R table, V vue, P politique.
--  m = null : l'objet n'existe pas (AVANT) / n'existe plus (APRÈS). acl vérifiée seulement pour les objets NEUFS
--  (triée, « m » MAINTAIN de PG17 retiré). Pour un objet déjà là, seul le corps est comparé.
-- ATTENDU : GARDES = toutes vraies (sinon ON NE POSE PAS). AVANT : ecarts = 0. APRÈS : ecarts = 0, registre 25/25,
--  app_state 94 → 97, 109000 : 0 → 8 droits + 2 catalogue, teilrecht state:dokumente : 8 parts avant ET après (432300 sort au 38), anon_neuves = 0.
-- =============================================================================
-- GARDES (à lire AVANT la pose ; une seule fausse = on ne pose pas, prévenir A.mig)
select 'GARDES' as sonde,
  (select md5(prosrc) from pg_proc where oid = 'public.buero_monat_offen()'::regprocedure) = 'c3e2bf1eedd2b4a195837cd9b43286c8' and (select strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.buero_monat_offen()'::regprocedure) as buero_monat_offen_432280,
  (select md5(prosrc) from pg_proc where oid = 'public.buero_freigabe_frei()'::regprocedure) = 'ea2722670967f4a4eef98d56b5b76455' and (select strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.buero_freigabe_frei()'::regprocedure) as buero_freigabe_frei_432280,
  (select md5(prosrc) from pg_proc where oid = 'public.smart_relais_beantworten(text,text)'::regprocedure) = 'c6fde8a9463981b31a9afca1c330aed6' and (select strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.smart_relais_beantworten(text,text)'::regprocedure) as relais_beantworten_432290,
  (select md5(prosrc) from pg_proc where oid = 'public.smart_relais_lage()'::regprocedure) = '3378059bb4b8dfd8da6ce10d1323d441' and (select strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.smart_relais_lage()'::regprocedure) as relais_lage_432290,
  (select (length(prosrc) - length(replace(prosrc, '    else null end;', ''))) / length('    else null end;') = 1 from pg_proc where oid = 'public.app_state_ma_projektion(text,text,jsonb)'::regprocedure) as projektion_432200,
  (select (length(prosrc) - length(replace(prosrc, 'v_gk in (''state:chatindex'',', ''))) / length('v_gk in (''state:chatindex'',') = 1 from pg_proc where oid = 'public.app_state_ma_verborgen(text)'::regprocedure) as verborgen_432200,
  (select md5(prosrc) = '234ebc4ef1fb2564e4edf79bbb0a1c1b' and strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.app_state_pfad_ohne(jsonb,jsonb,text[],text[],jsonb)'::regprocedure) as pfad_ohne_420400,
  (select count(*) = 2 from pg_policies where schemaname = 'public' and tablename = 'dokumentationen') and to_regprocedure('public.chantier_spiegel_lesen_wie_kv_an()') is null as dokumentationen_421500,
  (select count(*) from public.role_permissions where permission in ('material.miete_geld', 'antraege.vorschuss_betrag_sehen')) = 0 as droits_109000_absents,
  to_regclass('public.josan_gedaechtnis') is null as josan_431320_absente,
  to_regclass('public.audit_kette') is null and to_regclass('public.pruefer_zugang') is null as t38_tables_absentes,
  (select md5(prosrc) = 'd504d020b93e6c1c0ab477b207641469' and strpos(prosrc, chr(13)) = 0 from pg_proc where oid = 'public.app_state_ma_projektion(text,text,jsonb)'::regprocedure) as projektion_md5_432200,
  (select md5(prosrc) = '9a52db591c514506758f7bd5206b7254' from pg_proc where oid = 'public.wiederherstellung_tabellen(uuid,boolean)'::regprocedure) as wiederherstellung_432340,
  (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal) = 94 as app_state_94,
  (select count(*) from supabase_migrations.schema_migrations where version in ('20261111109000', '20261111420400', '20261111421500', '20261111429860', '20261111429900', '20261111429950', '20261112418650', '20261112431100', '20261112431110', '20261112431120', '20261112431320', '20261112431400', '20261113432200', '20261113432220', '20261113432230', '20261113432240', '20261113432250', '20261113432270', '20261113432280', '20261113432290', '20261113432310', '20261113432340', '20261113432390', '20261113432400', '20261113432560')) = 0 as aucune_deja_posee;

-- DIAG 432280 / 432290 (M1 05:51Z, inventaire M2-A-FAIRE n°19) : les 4 corps que ces deux migrations remplacent.
-- Attendu : 4 lignes, ok = true partout (md5 attendu ET aucun CR). Un seul écart = la pose S'ARRÊTE.
select 'DIAG_432280_432290' as sonde, p.oid::regprocedure::text as fonction, md5(p.prosrc) as md5,
       strpos(p.prosrc, chr(13)) > 0 as crlf, a.attendu,
       md5(p.prosrc) = a.attendu and strpos(p.prosrc, chr(13)) = 0 as ok
  from (values ('public.buero_monat_offen()', 'c3e2bf1eedd2b4a195837cd9b43286c8'),
               ('public.buero_freigabe_frei()', 'ea2722670967f4a4eef98d56b5b76455'),
               ('public.smart_relais_beantworten(text,text)', 'c6fde8a9463981b31a9afca1c330aed6'),
               ('public.smart_relais_lage()', '3378059bb4b8dfd8da6ce10d1323d441')) a(f, attendu)
  left join pg_proc p on p.oid = to_regprocedure(a.f)
 order by a.f collate "C";

-- AVANT (prod après le 36)
with soll(k, o, m, acl) as (values
  ('F', 'app_state_datei_gesundheit(text)', '04ab90c19e288f6127fd0749a3b6c3c5', null),
  ('F', 'app_state_ma_kvd_nk_sicht(jsonb,text,text)', '610297c118b8b867376534d3f8c68ef1', null),
  ('F', 'app_state_ma_projektion(text,text,jsonb)', 'd504d020b93e6c1c0ab477b207641469', null),
  ('F', 'app_state_ma_uk_probleme_sicht(jsonb,text,text)', null, null),
  ('F', 'app_state_ma_verborgen(text)', '206e030b56c2eaffa05378ce6f363284', null),
  ('F', 'app_state_nk_zweite_meldung()', null, null),
  ('F', 'app_state_pfad_ohne(jsonb,jsonb,text[],text[],jsonb)', '234ebc4ef1fb2564e4edf79bbb0a1c1b', null),
  ('F', 'arbeitsunfaelle_eigene()', null, null),
  ('F', 'arbeitsunfall_an()', null, null),
  ('F', 'arbeitsunfall_foto_urteil(text)', null, null),
  ('F', 'arbeitsunfall_ich()', null, null),
  ('F', 'arbeitsunfall_krank_verknuepfen(uuid,text)', null, null),
  ('F', 'arbeitsunfall_melden(uuid,timestamp with time zone,text,text,text,text,boolean,boolean,text)', null, null),
  ('F', 'arbzg_tag_befund(uuid,date)', 'd7aa1dd445054ad045b32639fdd76840', null),
  ('F', 'audit_g6_plan_tabellen_wache()', '0bc4c604ce7a7398763aa774c2235eae', null),
  ('F', 'audit_kette_anhaengen()', null, null),
  ('F', 'audit_kette_glied(text,text,bigint,timestamp with time zone)', null, null),
  ('F', 'audit_kette_inhalt(jsonb)', null, null),
  ('F', 'audit_kette_pruefen()', null, null),
  ('F', 'audit_kette_reprise_inhalt(uuid,bigint)', null, null),
  ('F', 'audit_kette_unveraenderlich()', null, null),
  ('F', 'buero_alter_monat_sperre_an()', null, null),
  ('F', 'buero_freigabe_frei()', 'ea2722670967f4a4eef98d56b5b76455', null),
  ('F', 'buero_monat_offen()', 'c3e2bf1eedd2b4a195837cd9b43286c8', null),
  ('F', 'chantier_spiegel_lesen_wie_kv_an()', null, null),
  ('F', 'db_pflichten_an()', null, null),
  ('F', 'db_pflichten_re_ln_garde()', null, null),
  ('F', 'dokumente_ketten_der_ids(text[])', '6a1504c9f14bcae88066e7a00e717a2d', null),
  ('F', 'dokumente_kopf_beteiligt_schluessel(jsonb)', null, null),
  ('F', 'dokumente_ma_beteiligt_schluessel_an()', null, null),
  ('F', 'dokumente_ma_koepfe_lesen()', '0e41428a4440524f8881fffa6e6ac42b', null),
  ('F', 'dokumente_ma_wurzeln_schluessel(text,text[],boolean)', null, null),
  ('F', 'funktion_code_normalisieren_ein()', null, null),
  ('F', 'funktions_alte_schreibweisen()', null, null),
  ('F', 'funktions_code(text)', 'a727a9adc791f66c58c4998b80769129', null),
  ('F', 'josan_gedaechtnis_an()', null, null),
  ('F', 'josan_gedaechtnis_garde(text)', null, null),
  ('F', 'josan_gedaechtnis_lesen(text)', null, null),
  ('F', 'josan_gedaechtnis_schreiben(text,jsonb,integer,boolean)', null, null),
  ('F', 'josan_gedaechtnis_sichtbar(text,jsonb,timestamp with time zone)', null, null),
  ('F', 'lohn_abrechnung_nur_lohn_an()', null, null),
  ('F', 'ma_gesperrte_funktionen(uuid)', 'c076cb2d69053c9eb28fc431b360baf2', null),
  ('F', 'ma_voraussetzung_offen(uuid)', '02052fa1b9b08630ab886f44a9ae0948', null),
  ('F', 'nk_titel_norm(text)', null, null),
  ('F', 'nk_zweite_meldung_an()', null, null),
  ('F', 'notification_upsert_gruppe(uuid[],text[],text,notification_prioritaet,text,text,jsonb,uuid,timestamp with time zone)', null, null),
  ('F', 'plan_sperre_ma_gesperrt(uuid,text,text)', null, null),
  ('F', 'plan_sperre_pruefen(text,date,uuid,jsonb,integer[])', null, null),
  ('F', 'plan_sperre_serveur_ein()', null, null),
  ('F', 'plan_sperre_tabelle_pruefen(text,uuid,uuid,uuid,text,text,uuid,uuid[],text,text)', null, null),
  ('F', 'plan_sperre_zeile_person(jsonb,text)', null, null),
  ('F', 'plan_sperre_zeile_pruefen(jsonb,jsonb)', null, null),
  ('F', 'plan_sperre_zuweisung_wache()', null, null),
  ('F', 'plan_week_kopie_pruefen(text,text,bigint)', '00994c3778f344d56f7430dbb25d973a', null),
  ('F', 'plan_woche_schreiben_kern(text,jsonb,jsonb)', 'f6b7aeb5cad0301db5b41861af435f3e', null),
  ('F', 'plansperre_streng_codes(uuid)', null, null),
  ('F', 'pruefer_aktiv_umfang(uuid,timestamp with time zone)', null, null),
  ('F', 'pruefer_journal(text,uuid,jsonb)', null, null),
  ('F', 'pruefer_lesen(text,timestamp with time zone,timestamp with time zone)', null, null),
  ('F', 'pruefer_schreibsperre()', null, null),
  ('F', 'pruefer_zugang_erteilen(uuid,text[],timestamp with time zone,text)', null, null),
  ('F', 'pruefer_zugang_unveraenderlich()', null, null),
  ('F', 'pruefer_zugang_widerrufen(uuid,text)', null, null),
  ('F', 'smart_konto_schreiben(text,jsonb,integer)', 'f14a1e005dafe4eb99582ebb61629fe2', null),
  ('F', 'smart_relais_beantworten(text,text)', 'c6fde8a9463981b31a9afca1c330aed6', null),
  ('F', 'smart_relais_lage()', '3378059bb4b8dfd8da6ce10d1323d441', null),
  ('F', 'smart_relais_meine_profile()', null, null),
  ('F', 'verbandbuch_lesen()', null, null),
  ('F', 'verlauf_antraege_an()', null, null),
  ('F', 'verlauf_antraege_anwenden()', null, null),
  ('F', 'verlauf_antraege_bedingung(text)', null, null),
  ('F', 'verlauf_antraege_partition(text)', null, null),
  ('F', 'verlauf_antraege_sicht()', null, null),
  ('F', 'wiederherstellung_tabellen(uuid,boolean)', '9a52db591c514506758f7bd5206b7254', null),
  ('F', 'zeitbefund_abrechnung_eintraege(jsonb)', null, null),
  ('F', 'zeitbefund_abrechnung_nur_lohn_garde()', null, null),
  ('P', 'audit_kette.audit_kette_lesen', null, null),
  ('P', 'dokumentationen.dokumentationen_schreiben', 'acf35b8756044f4823074c9d1ee604cd', null),
  ('P', 'dokumentationen.dokumentationen_schreiben_aendern', null, null),
  ('P', 'dokumentationen.dokumentationen_schreiben_einfuegen', null, null),
  ('P', 'dokumentationen.dokumentationen_schreiben_loeschen', null, null),
  ('P', 'dokumentationen.dokumentationen_select', '87cd560708124d8f8284a6886c0a6b5b', null),
  ('P', 'pruefer_zugang.pruefer_zugang_lesen', null, null),
  ('P', 'unterkuenfte.unterkuenfte_select', 'd04839d7b0bdcb7d1515c67be8f748f9', null),
  ('R', 'arbeitsunfaelle', null, null),
  ('R', 'audit_kette', null, null),
  ('R', 'josan_gedaechtnis', null, null),
  ('R', 'pruefer_zugang', null, null),
  ('T', 'app_state.trg_00_pruefer_schreibsperre', null, null),
  ('T', 'app_state.trg_14_nk_zweite_meldung', null, null),
  ('T', 'app_state.trg_19z_zb_abrechnung_nur_lohn', null, null),
  ('T', 'audit_kette.trg_00_audit_kette_kein_truncate', null, null),
  ('T', 'audit_kette.trg_00_audit_kette_unveraenderlich', null, null),
  ('T', 'dokumente_wache_probe.probe_trg_00_pruefer_schreibsperre', null, null),
  ('T', 'dokumente_wache_probe.probe_trg_14_nk_zweite_meldung', null, null),
  ('T', 'dokumente_wache_probe.probe_trg_19z_zb_abrechnung_nur_lohn', null, null),
  ('T', 'event_log.trg_98_audit_kette', null, null),
  ('T', 'event_log_2026_07.trg_98_audit_kette', null, null),
  ('T', 'event_log_2026_08.trg_98_audit_kette', null, null),
  ('T', 'event_log_2026_09.trg_98_audit_kette', null, null),
  ('T', 'event_log_2026_10.trg_98_audit_kette', null, null),
  ('T', 'event_log_2026_11.trg_98_audit_kette', null, null),
  ('T', 'event_log_2026_12.trg_98_audit_kette', null, null),
  ('T', 'event_log_2027_01.trg_98_audit_kette', null, null),
  ('T', 'event_log_2027_02.trg_98_audit_kette', null, null),
  ('T', 'event_log_2027_03.trg_98_audit_kette', null, null),
  ('T', 'event_log_2027_04.trg_98_audit_kette', null, null),
  ('T', 'event_log_2027_05.trg_98_audit_kette', null, null),
  ('T', 'event_log_2027_06.trg_98_audit_kette', null, null),
  ('T', 'event_log_default.trg_98_audit_kette', null, null),
  ('T', 'pruefer_zugang.trg_00_pruefer_zugang_kein_truncate', null, null),
  ('T', 'pruefer_zugang.trg_00_pruefer_zugang_unveraenderlich', null, null),
  ('T', 'schichten.trg_05_db_pflichten_re_ln', null, null),
  ('T', 'zuweisungen.arbzg_zuweisung_tor', '7a5811d6337c8961516eb6a8c2dac029', null),
  ('T', 'zuweisungen.trg_01_plan_sperre', null, null)
), ist as (
  select 'F'::text k, p.oid::regprocedure::text o, md5(p.prosrc) m,
         coalesce((select string_agg(regexp_replace(x, '=([a-zA-Z*]*)m([a-zA-Z*]*)/', '=\1\2/'), ',' order by x collate "C") from unnest(p.proacl::text[]) x), '') acl
    from pg_proc p where p.pronamespace = 'public'::regnamespace
  union all
  select 'T', c.relname || '.' || t.tgname, md5(pg_get_triggerdef(t.oid)), ''
    from pg_trigger t join pg_class c on c.oid = t.tgrelid where c.relnamespace = 'public'::regnamespace and not t.tgisinternal
  union all
  select 'R', c.relname, c.relrowsecurity::text,
         coalesce((select string_agg(regexp_replace(x, '=([a-zA-Z*]*)m([a-zA-Z*]*)/', '=\1\2/'), ',' order by x collate "C") from unnest(c.relacl::text[]) x), '')
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
  union all
  select 'V', c.relname, md5(pg_get_viewdef(c.oid)), ''
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('v', 'm')
  union all
  select 'P', pl.tablename || '.' || pl.policyname, md5(coalesce(pl.qual, '') || '|' || coalesce(pl.with_check, '') || '|' || pl.cmd || '|' || array_to_string(pl.roles, ',')), ''
    from pg_policies pl where pl.schemaname = 'public'
)
select 'AVANT' as sonde,
       count(*) filter (where s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) as ok,
       count(*) filter (where not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl))) as ecarts,
       string_agg(case when not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) then s.k || ':' || s.o end, ' ; ' order by s.k || ':' || s.o collate "C") as liste
  from soll s left join ist i on i.k = s.k and i.o = s.o;


-- APRES (après le 37)
with soll(k, o, m, acl) as (values
  ('F', 'app_state_datei_gesundheit(text)', 'a9a309680b4c48b93abaa45f5f89c843', null),
  ('F', 'app_state_ma_kvd_nk_sicht(jsonb,text,text)', '8f546e4da2d2994aac6986a4c69deaa4', null),
  ('F', 'app_state_ma_projektion(text,text,jsonb)', 'e6d8d0b48721fb182a32c9e5cbb74a94', null),
  ('F', 'app_state_ma_uk_probleme_sicht(jsonb,text,text)', '9fc5b87626704b7dc5414095c84a599b', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_ma_verborgen(text)', '778c3d40ac00dd9a4b9c24ae7ffa5d61', null),
  ('F', 'app_state_nk_zweite_meldung()', 'b87814ee80187283662996c27bb9541b', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_pfad_ohne(jsonb,jsonb,text[],text[],jsonb)', '108087b307a51443ff0c1086a2b37347', null),
  ('F', 'arbeitsunfaelle_eigene()', '5702911b780225d3d42adf61161eff2b', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'arbeitsunfall_an()', '82d23e7dc5b9f191ff40ba4ab36ee0a4', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'arbeitsunfall_foto_urteil(text)', '0081cadca07e4c7a6f55f1d05aedbfd5', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'arbeitsunfall_ich()', '37a4943586a1669b8b39566f590af1db', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'arbeitsunfall_krank_verknuepfen(uuid,text)', '0b47dd83f449559c9ba5dcb202915496', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'arbeitsunfall_melden(uuid,timestamp with time zone,text,text,text,text,boolean,boolean,text)', '7b391555e7c1b751adcd53b00941abdf', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'arbzg_tag_befund(uuid,date)', 'b56b3da597b34268f9d01aaa591772dc', null),
  ('F', 'audit_g6_plan_tabellen_wache()', '0761f9d4e74dab26a3f8058f9b6ee8f9', null),
  ('F', 'audit_kette_anhaengen()', 'fbb6df00958a0439cfbba032e9027612', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'audit_kette_glied(text,text,bigint,timestamp with time zone)', 'cce58bf6466d32e154a8a8a01c0836ac', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'audit_kette_inhalt(jsonb)', '73dee16bb9ababcdbe51fed2fd812f47', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'audit_kette_pruefen()', 'b5aef54f908bfc5d2b968e093b4de677', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'audit_kette_reprise_inhalt(uuid,bigint)', 'ab763235f28e00805d6f85d608246863', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'audit_kette_unveraenderlich()', 'eaa397c74c25645c420bc52662e1ce9b', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'buero_alter_monat_sperre_an()', '2f2b21dc8c5cbc816c3002a28cc8952e', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'buero_freigabe_frei()', '5b1093827df2e092123aba93f0197c20', null),
  ('F', 'buero_monat_offen()', 'f45f4e8ce9d929e60fe47a0a7aeb495e', null),
  ('F', 'chantier_spiegel_lesen_wie_kv_an()', 'c873b6dce72708aef816f1059dca99d0', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'db_pflichten_an()', 'bfb9b36a9e8375715faa0ff495b068b6', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'db_pflichten_re_ln_garde()', 'a86352d0414642afd102c155ecb0db2f', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'dokumente_ketten_der_ids(text[])', '24a13190d31785123ef7b07a73837821', null),
  ('F', 'dokumente_kopf_beteiligt_schluessel(jsonb)', 'd7fc6888aab04e9311077db67e3fc3fe', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'dokumente_ma_beteiligt_schluessel_an()', '641197e0107270912f9d13cf6b495d10', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'dokumente_ma_koepfe_lesen()', '5fb9cdcc4702abf96d0bdada3db6eca7', null),
  ('F', 'dokumente_ma_wurzeln_schluessel(text,text[],boolean)', 'f246bf6b8163a121c4e3ddc0553d3cc3', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'funktion_code_normalisieren_ein()', 'bedeacb631d1eb171a5dd179b32bced0', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'funktions_alte_schreibweisen()', 'e5adb7e71d045a5dc5c03f7e1e1af399', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'funktions_code(text)', 'b69edf3398d8ae4a6bb375615444d646', null),
  ('F', 'josan_gedaechtnis_an()', 'c11aeb66b9198fd13d6c3fc58112ec07', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'josan_gedaechtnis_garde(text)', '7f89173507cf4584a3230328ce9d5a68', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'josan_gedaechtnis_lesen(text)', '51a77f916cfc1ed19f41a0ac8289a9aa', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'josan_gedaechtnis_schreiben(text,jsonb,integer,boolean)', '871b8f23ff4dd7d65a6d3aa77054efdb', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'josan_gedaechtnis_sichtbar(text,jsonb,timestamp with time zone)', '04ee7c3af1cc5cb8c38d3272fc0f9df1', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'lohn_abrechnung_nur_lohn_an()', '596fc7e6d69f5004e42187811ffcfc44', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'ma_gesperrte_funktionen(uuid)', 'b3eb42be8c438c182748b0d0a19486c9', null),
  ('F', 'ma_voraussetzung_offen(uuid)', '8c6895c3600c691fb11de8f45618dddb', null),
  ('F', 'nk_titel_norm(text)', 'e5a5a08cd6eccfacfac4943d2c2896fd', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'nk_zweite_meldung_an()', '38509075856bc14dfdf3100cb5555878', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'notification_upsert_gruppe(uuid[],text[],text,notification_prioritaet,text,text,jsonb,uuid,timestamp with time zone)', 'b27dcc9de3b57b3a9fc002cc32a50f9d', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'plan_sperre_ma_gesperrt(uuid,text,text)', '15853de4bbb1ec89f35162f9cce6a990', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'plan_sperre_pruefen(text,date,uuid,jsonb,integer[])', '8dd01370b93733b01286f853a5688775', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'plan_sperre_serveur_ein()', 'f6f86331ed49a207fe1015236bd8c19f', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'plan_sperre_tabelle_pruefen(text,uuid,uuid,uuid,text,text,uuid,uuid[],text,text)', '35c7e1c290dfa4a58c618f633ef0ae18', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'plan_sperre_zeile_person(jsonb,text)', 'bafdc594875805b1c879ddef734c4036', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'plan_sperre_zeile_pruefen(jsonb,jsonb)', 'ac7823c2fac67d88feb3127a3fd7710d', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'plan_sperre_zuweisung_wache()', '401836cc4741dc626392515a5567f4d7', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'plan_week_kopie_pruefen(text,text,bigint)', '1581a387ac70060524d0b34cc1999ab6', null),
  ('F', 'plan_woche_schreiben_kern(text,jsonb,jsonb)', '162a575e09a411666746eccaca2f0d07', null),
  ('F', 'plansperre_streng_codes(uuid)', '6d9d6fd5c7536bc507f8b382e515aafb', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'pruefer_aktiv_umfang(uuid,timestamp with time zone)', '67073c3f1b4b9342a2e09f8ad070d01a', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'pruefer_journal(text,uuid,jsonb)', 'bf6ee3d7bd393819cc77defe7653c4d4', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'pruefer_lesen(text,timestamp with time zone,timestamp with time zone)', 'c714192a1684303533a54030c3616f1f', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'pruefer_schreibsperre()', 'd15e64a66148cc7f2bfe6f984c7160d8', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'pruefer_zugang_erteilen(uuid,text[],timestamp with time zone,text)', 'd485e1fe8aedd91208c517c60e016bea', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'pruefer_zugang_unveraenderlich()', 'e2d11b5880b2e04a6ca9a7950c2b88cb', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'pruefer_zugang_widerrufen(uuid,text)', '468ae2f90cbff98794702a77718f3089', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'smart_konto_schreiben(text,jsonb,integer)', '706a199bf9001a63f2f3ce37d147aa79', null),
  ('F', 'smart_relais_beantworten(text,text)', 'eb30fa81e14768fdf4fdb99b504a62eb', null),
  ('F', 'smart_relais_lage()', '75028a5f3a75ba11f6d6c75e164110ec', null),
  ('F', 'smart_relais_meine_profile()', '6bbd9a98adcd35fa19fc79db1130bfba', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verbandbuch_lesen()', '2a7d530c4b3736283ef437b71918019f', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_antraege_an()', 'b00cc756de49a028a69827e79cba3587', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_antraege_anwenden()', '5b13d55ae4255f37975255a784a23398', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_antraege_bedingung(text)', 'b96dd42f4718882e87a4c2994bc72a4c', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_antraege_partition(text)', '6d6f8460c69628650082451466a80bdd', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'verlauf_antraege_sicht()', 'f9a09e29222045c6e110102ab0863ed7', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'wiederherstellung_tabellen(uuid,boolean)', '280afad8dab8d176e6715b388cfbd98c', null),
  ('F', 'zeitbefund_abrechnung_eintraege(jsonb)', 'a86025eb6e22e5c25f5c8af4911af603', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'zeitbefund_abrechnung_nur_lohn_garde()', '4316b0ac4cefca6eded0215b4764ca1a', 'postgres=X/postgres,service_role=X/postgres'),
  ('P', 'audit_kette.audit_kette_lesen', 'f3ee842b4566a6a0ac466b9593d43142', null),
  ('P', 'dokumentationen.dokumentationen_schreiben', null, null),
  ('P', 'dokumentationen.dokumentationen_schreiben_aendern', '23f341165669eb3518f8d5b64a4a1c4a', null),
  ('P', 'dokumentationen.dokumentationen_schreiben_einfuegen', '2e646c57799a7ec79db42af2432b6c2a', null),
  ('P', 'dokumentationen.dokumentationen_schreiben_loeschen', 'ac930c8ce732d982947fdaaebc0e9652', null),
  ('P', 'dokumentationen.dokumentationen_select', '2385dc4d723ca42717470c3b91f3bc73', null),
  ('P', 'pruefer_zugang.pruefer_zugang_lesen', '30d89ce0db8608da1b762738828243ec', null),
  ('P', 'unterkuenfte.unterkuenfte_select', 'b1f09bc336f6af97f49148c29a31e088', null),
  ('R', 'arbeitsunfaelle', 'true', 'postgres=arwdDxt/postgres,service_role=arwdDxt/postgres'),
  ('R', 'audit_kette', 'true', 'authenticated=r/postgres,postgres=arwdDxt/postgres,service_role=r/postgres'),
  ('R', 'josan_gedaechtnis', 'true', 'postgres=arwdDxt/postgres,service_role=arwdDxt/postgres'),
  ('R', 'pruefer_zugang', 'true', 'authenticated=r/postgres,postgres=arwdDxt/postgres,service_role=r/postgres'),
  ('T', 'app_state.trg_00_pruefer_schreibsperre', '22c00f945de3c572e832e9d97068040a', null),
  ('T', 'app_state.trg_14_nk_zweite_meldung', 'f4dd0d3df69153afd25b53193ed4fdca', null),
  ('T', 'app_state.trg_19z_zb_abrechnung_nur_lohn', '4fd7fa6a7d54332fd07bcba42322ef87', null),
  ('T', 'audit_kette.trg_00_audit_kette_kein_truncate', 'e6d66b263357e38686f474d5591b3006', null),
  ('T', 'audit_kette.trg_00_audit_kette_unveraenderlich', 'b9495ad4ed17c47c04134c93bef9870f', null),
  ('T', 'dokumente_wache_probe.probe_trg_00_pruefer_schreibsperre', 'd55b922291bfdf04fbca2e7412e6175a', null),
  ('T', 'dokumente_wache_probe.probe_trg_14_nk_zweite_meldung', '44c552943d9ab59518e024734412d07c', null),
  ('T', 'dokumente_wache_probe.probe_trg_19z_zb_abrechnung_nur_lohn', '46549f85acc63f04ed8e2b66066eee91', null),
  ('T', 'event_log.trg_98_audit_kette', 'bcb93aa73c41b3614f9fdb6b41dcc12a', null),
  ('T', 'event_log_2026_07.trg_98_audit_kette', '1f49fce7ca7d49ea1fc9799e9ab8f5a8', null),
  ('T', 'event_log_2026_08.trg_98_audit_kette', '33dd983c9d28d6b946391025ba72dc99', null),
  ('T', 'event_log_2026_09.trg_98_audit_kette', '310f04de0c4e22b1f8a51e015ecf789c', null),
  ('T', 'event_log_2026_10.trg_98_audit_kette', '62c0fa42a913f59e824b72dc5616d078', null),
  ('T', 'event_log_2026_11.trg_98_audit_kette', 'e9450c913035abb45d21269d46753e90', null),
  ('T', 'event_log_2026_12.trg_98_audit_kette', 'e5d8baf30e6e576254542e88fc36eea2', null),
  ('T', 'event_log_2027_01.trg_98_audit_kette', 'd45686038dc863251ca1658a7d3da4dd', null),
  ('T', 'event_log_2027_02.trg_98_audit_kette', 'ed232bc37efcb609386d1ba5c4426e38', null),
  ('T', 'event_log_2027_03.trg_98_audit_kette', 'd61e289da834f8b7b6e9b3d52e746f5f', null),
  ('T', 'event_log_2027_04.trg_98_audit_kette', 'e39465122f8cbef660e3b1966c30955a', null),
  ('T', 'event_log_2027_05.trg_98_audit_kette', 'd6b1fca37de28e282d2143a69ea5064d', null),
  ('T', 'event_log_2027_06.trg_98_audit_kette', 'c0a78fb7c9ed23bfa0ad8ffafbd4b9d6', null),
  ('T', 'event_log_default.trg_98_audit_kette', '9d3c69f73921443eef16f4806829293c', null),
  ('T', 'pruefer_zugang.trg_00_pruefer_zugang_kein_truncate', '87bc5a95a43e0e6816a57275dd88d271', null),
  ('T', 'pruefer_zugang.trg_00_pruefer_zugang_unveraenderlich', '4e7b73c8fd0684b4a2e94e4802c645de', null),
  ('T', 'schichten.trg_05_db_pflichten_re_ln', '7f4ad8cf2061f4ad21e8cc26981b998d', null),
  ('T', 'zuweisungen.arbzg_zuweisung_tor', '7e9843afc388478b68ab12a9f6d74997', null),
  ('T', 'zuweisungen.trg_01_plan_sperre', '0ac41c862e028a9c9527cdfb13031a86', null)
), ist as (
  select 'F'::text k, p.oid::regprocedure::text o, md5(p.prosrc) m,
         coalesce((select string_agg(regexp_replace(x, '=([a-zA-Z*]*)m([a-zA-Z*]*)/', '=\1\2/'), ',' order by x collate "C") from unnest(p.proacl::text[]) x), '') acl
    from pg_proc p where p.pronamespace = 'public'::regnamespace
  union all
  select 'T', c.relname || '.' || t.tgname, md5(pg_get_triggerdef(t.oid)), ''
    from pg_trigger t join pg_class c on c.oid = t.tgrelid where c.relnamespace = 'public'::regnamespace and not t.tgisinternal
  union all
  select 'R', c.relname, c.relrowsecurity::text,
         coalesce((select string_agg(regexp_replace(x, '=([a-zA-Z*]*)m([a-zA-Z*]*)/', '=\1\2/'), ',' order by x collate "C") from unnest(c.relacl::text[]) x), '')
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
  union all
  select 'V', c.relname, md5(pg_get_viewdef(c.oid)), ''
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('v', 'm')
  union all
  select 'P', pl.tablename || '.' || pl.policyname, md5(coalesce(pl.qual, '') || '|' || coalesce(pl.with_check, '') || '|' || pl.cmd || '|' || array_to_string(pl.roles, ',')), ''
    from pg_policies pl where pl.schemaname = 'public'
)
select 'APRES' as sonde,
       count(*) filter (where s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) as ok,
       count(*) filter (where not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl))) as ecarts,
       string_agg(case when not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) then s.k || ':' || s.o end, ' ; ' order by s.k || ':' || s.o collate "C") as liste
  from soll s left join ist i on i.k = s.k and i.o = s.o;


-- anon : aucune fonction NEUVE du 37 n'est exécutable par anon (attendu 0)
select 'ANON' as sonde, count(*) filter (where has_function_privilege('anon', p.oid, 'execute')) as anon_neuves,
       string_agg(p.oid::regprocedure::text, ' ; ') filter (where has_function_privilege('anon', p.oid, 'execute')) as liste
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.oid::regprocedure::text in ('app_state_ma_uk_probleme_sicht(jsonb,text,text)', 'app_state_nk_zweite_meldung()', 'arbeitsunfaelle_eigene()', 'arbeitsunfall_an()', 'arbeitsunfall_foto_urteil(text)', 'arbeitsunfall_ich()', 'arbeitsunfall_krank_verknuepfen(uuid,text)', 'arbeitsunfall_melden(uuid,timestamp with time zone,text,text,text,text,boolean,boolean,text)', 'audit_kette_anhaengen()', 'audit_kette_glied(text,text,bigint,timestamp with time zone)', 'audit_kette_inhalt(jsonb)', 'audit_kette_pruefen()', 'audit_kette_reprise_inhalt(uuid,bigint)', 'audit_kette_unveraenderlich()', 'buero_alter_monat_sperre_an()', 'chantier_spiegel_lesen_wie_kv_an()', 'db_pflichten_an()', 'db_pflichten_re_ln_garde()', 'dokumente_kopf_beteiligt_schluessel(jsonb)', 'dokumente_ma_beteiligt_schluessel_an()', 'dokumente_ma_wurzeln_schluessel(text,text[],boolean)', 'funktion_code_normalisieren_ein()', 'funktions_alte_schreibweisen()', 'josan_gedaechtnis_an()', 'josan_gedaechtnis_garde(text)', 'josan_gedaechtnis_lesen(text)', 'josan_gedaechtnis_schreiben(text,jsonb,integer,boolean)', 'josan_gedaechtnis_sichtbar(text,jsonb,timestamp with time zone)', 'lohn_abrechnung_nur_lohn_an()', 'nk_titel_norm(text)', 'nk_zweite_meldung_an()', 'notification_upsert_gruppe(uuid[],text[],text,notification_prioritaet,text,text,jsonb,uuid,timestamp with time zone)', 'plan_sperre_ma_gesperrt(uuid,text,text)', 'plan_sperre_pruefen(text,date,uuid,jsonb,integer[])', 'plan_sperre_serveur_ein()', 'plan_sperre_tabelle_pruefen(text,uuid,uuid,uuid,text,text,uuid,uuid[],text,text)', 'plan_sperre_zeile_person(jsonb,text)', 'plan_sperre_zeile_pruefen(jsonb,jsonb)', 'plan_sperre_zuweisung_wache()', 'plansperre_streng_codes(uuid)', 'pruefer_aktiv_umfang(uuid,timestamp with time zone)', 'pruefer_journal(text,uuid,jsonb)', 'pruefer_lesen(text,timestamp with time zone,timestamp with time zone)', 'pruefer_schreibsperre()', 'pruefer_zugang_erteilen(uuid,text[],timestamp with time zone,text)', 'pruefer_zugang_unveraenderlich()', 'pruefer_zugang_widerrufen(uuid,text)', 'smart_relais_meine_profile()', 'verbandbuch_lesen()', 'verlauf_antraege_an()', 'verlauf_antraege_anwenden()', 'verlauf_antraege_bedingung(text)', 'verlauf_antraege_partition(text)', 'verlauf_antraege_sicht()', 'zeitbefund_abrechnung_eintraege(jsonb)', 'zeitbefund_abrechnung_nur_lohn_garde()');

-- app_state : 94 avant, 97 après (431120 trg_00_pruefer_schreibsperre, 431400 trg_19z_zb_abrechnung_nur_lohn, 432270 trg_14_nk_zweite_meldung)
select 'APP_STATE' as sonde, count(*) as declencheurs, 97 as attendu_apres from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal;

-- teilrecht state:dokumente : 432300 sort au 38 → 8 parts avant ET après, empreinte identique
select 'TEILRECHT' as sonde, count(*) as parts,
       string_agg(bereich || '=' || left(md5(regel::text), 8), ' ' order by bereich collate "C") as empreinte
  from public.app_state_teilrecht where grundschluessel = 'state:dokumente';
-- attendu AVANT : 8 parts : dateien=6b2163b4 dateien_umlauf=1d81f696 dokument-senden=46117065 dokument_archivieren=6d0a9df1 empfang=f2759b21 ln=f61be88c qm_freigabe=ac7598e4 sicherung=1e75a136
-- attendu APRÈS : les mêmes 8 parts, mêmes empreintes

-- 109000 (décision M1 D-1113-0527) : 0 avant ; 8 droits + 2 lignes de catalogue après
select 'DROITS_109000' as sonde,
       (select count(*) from public.role_permissions where permission in ('material.miete_geld', 'antraege.vorschuss_betrag_sehen')) as droits, 8 as attendus_apres,
       (select count(*) from public.rechte_katalog where recht in ('material.miete_geld', 'antraege.vorschuss_betrag_sehen')) as katalog, 2 as attendus_katalog,
       (select string_agg(rolle::text, ',' order by rolle::text collate "C") from public.role_permissions where permission = 'antraege.vorschuss_betrag_sehen') as vorschuss,
       (select string_agg(rolle::text, ',' order by rolle::text collate "C") from public.role_permissions where permission = 'lohn.betraege_lesen') as doit_egaler_lohn_betraege_lesen;

-- tables sans classe (règle du propriétaire : classe dans la MÊME migration que la table) : attendu 0 avant ET après
select 'SANS_CLASSE' as sonde, count(*) as tables, 0 as attendu, string_agg(c.relname, ' ; ') as liste
  from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition
   and c.relname not in (select tabelle from public.tabellen_klassen);

-- registre : les versions du 37 (0 avant ; 25 après)
select 'REGISTRE' as sonde, count(*) as inscrites, 25 as attendues
  from supabase_migrations.schema_migrations where version in ('20261111109000', '20261111420400', '20261111421500', '20261111429860', '20261111429900', '20261111429950', '20261112418650', '20261112431100', '20261112431110', '20261112431120', '20261112431320', '20261112431400', '20261113432200', '20261113432220', '20261113432230', '20261113432240', '20261113432250', '20261113432270', '20261113432280', '20261113432290', '20261113432310', '20261113432340', '20261113432390', '20261113432400', '20261113432560');
