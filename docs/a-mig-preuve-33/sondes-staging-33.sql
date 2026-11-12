-- =============================================================================
--  A.mig · 12.11.2026 · SONDES DU 33 APRÈS POSE (staging d'abord, puis prod) — à jouer par A SEUL.
--  LECTURE + PROBE. Rien ne reste : chaque PROBE tourne dans un sous-bloc qui lève
--  « __rollback__ » à la fin (ses écritures, set_config et set role sont annulés).
--  Ce fichier ne contient ni DELETE, ni UPDATE durable, ni DDL hors d'une table temporaire
--  (« on commit drop »).
--  Le texte part en UNE requête (une transaction implicite) ; en psql, jouer avec -1.
--  Commande (A) :
--    node scripts/v10/balayage/sql-mondes.mjs staging "$(cat docs/a-mig-preuve-33/sondes-staging-33.sql)"
--  Résultat : une ligne par sonde (n, sonde, ok, detail). ATTENDU : ok = true partout.
--  Prouvé sur PG16 local (base prod 32q + LISTE-POSE-33 : 39/39 vrai, rien ne reste ; base SANS le 33 : la requête échoue d entrée, objet absent).
-- =============================================================================
create temp table _sonde (n serial, sonde text, ok boolean, detail text) on commit drop;

-- utilitaires de lecture ------------------------------------------------------
create temp table _rf on commit drop as
  select coalesce((select c.value from public.app_config c where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '{}'::jsonb) as v;

-- ① 107000 / 107100 -------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '107000 objets', to_regprocedure('public.nummer_ziehen(text,text,bigint,text)') is not null
       and to_regclass('public.nummern_zaehler') is not null and to_regclass('public.nummern_vergaben') is not null,
       'nummer_ziehen + nummern_zaehler/vergaben/domaenen';
insert into _sonde (sonde, ok, detail)
select '107000/107100 domaines', (select count(*) from public.nummern_domaenen
        where domaene in ('lohnklaerung','nachtrag','auditmappe','akte','dokumentation')) = 5,
       (select string_agg(domaene, ',' order by domaene) from public.nummern_domaenen);
insert into _sonde (sonde, ok, detail)
select '107000 interrupteur nummern_server AUS', coalesce((select v ->> 'nummern_server' from _rf), '') <> 'ein',
       coalesce((select v ->> 'nummern_server' from _rf), '(absent)');
do $$ declare v text; begin
  begin
    perform set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-8000-00000000dead"}', true);
    v := public.nummer_ziehen('akte', '2026', 0, 'sonde-33-a-mig')::text;
    raise exception '__rollback__';
  exception when others then if sqlerrm <> '__rollback__' then v := 'ERREUR ' || sqlstate || ' ' || sqlerrm; end if;
  end;
  insert into _sonde (sonde, ok, detail) values ('107000 PROBE AUS : {ok:false, grund:aus}, rien écrit',
    v::jsonb ->> 'grund' = 'aus' and (select count(*) from public.nummern_vergaben where anfrage = 'sonde-33-a-mig') = 0, v);
exception when others then insert into _sonde (sonde, ok, detail) values ('107000 PROBE', false, sqlstate || ' ' || sqlerrm);
end $$;

-- ② 307000 ----------------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '307000 garde greffée (P004-01)', coalesce(position('P004-01' in (select prosrc from pg_proc where oid = to_regprocedure('public.material_rueckgabe_einreichen(jsonb,jsonb)'))) > 0, false),
       'material_rueckgabe_einreichen porte P004-01';
insert into _sonde (sonde, ok, detail)
select '307000 interrupteur material_stueck_ganz AUS', coalesce((select v ->> 'material_stueck_ganz' from _rf), '') <> 'an',
       coalesce((select v ->> 'material_stueck_ganz' from _rf), '(absent)');

-- ③ 420900 ----------------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '420900 déclencheur trg_17_lohn_freigabe_monat_garde', exists (select 1 from pg_trigger
        where tgrelid = 'public.app_state'::regclass and tgname = 'trg_17_lohn_freigabe_monat_garde' and tgenabled <> 'D'), 'sur app_state, actif';
insert into _sonde (sonde, ok, detail)
select '420900 PROBE AUS : lohn_freigabe_monat_garde_an() = false', not public.lohn_freigabe_monat_garde_an(),
       coalesce((select v ->> 'lohn:freigabe_monat_garde' from _rf), '(absent)');

-- ④ 422100 ----------------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '422100 spec fuelreq porte einsatzleitung_ohne', exists (select 1 from public.app_state_eigen_spec
        where grundschluessel = 'state:fuelreq' and spec ? 'einsatzleitung_ohne'), 'app_state_eigen_spec[state:fuelreq]';
insert into _sonde (sonde, ok, detail)
select '422100 PROBE AUS : la spec rendue n''a pas la clé et garde son « ohne »',
       not public.kraftstoff_geld_einsatzleitung_maske_an()
       and not (public.app_state_eigen_spec_von('state:fuelreq') ? 'einsatzleitung_ohne')
       and public.app_state_eigen_spec_von('state:fuelreq') -> 'ohne'
           = (select s.spec -> 'ohne' from public.app_state_eigen_spec s where s.grundschluessel = 'state:fuelreq'),
       coalesce((select v ->> 'kraftstoff:geld_einsatzleitung_maske' from _rf), '(absent)');

-- ⑤ 422300 ----------------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '422300 tankbeleg_doppel_pruefen greffée', coalesce(position('kraftstoff_anfrage_server_zeit' in
        (select prosrc from pg_proc where oid = to_regprocedure('public.tankbeleg_doppel_pruefen()'))) > 0, false), 'appel de la fonction neuve';
insert into _sonde (sonde, ok, detail)
select '422300 PROBE AUS : kraftstoff_anfrage_server_zeit(...) = null',
       public.kraftstoff_anfrage_server_zeit('state:fuelreq', '{"anfragen":[]}') is null,
       coalesce((select v ->> 'kraftstoff:server_eingang' from _rf), '(absent)');

-- ⑥ 422400 ----------------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '422400 greffe kautionErstattet dans geld_sicht_abgleichen', coalesce(position('kautionErstattet' in
        (select prosrc from pg_proc where oid = to_regprocedure('public.geld_sicht_abgleichen()'))) > 0, false), 'règle greffée';
insert into _sonde (sonde, ok, detail)
select '422400 interrupteur geld_sicht.material AUS (reste AUS : 109000 refusée)', coalesce((select v ->> 'geld_sicht.material' from _rf), '') <> 'ein',
       coalesce((select v ->> 'geld_sicht.material' from _rf), '(absent)');

-- ⑦ 424100 + 424110 -------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '424110 registre : 424100 et 424110 inscrites', (select count(*) from supabase_migrations.schema_migrations
        where version in ('20261111424100', '20261111424110')) = 2, 'supabase_migrations.schema_migrations';
insert into _sonde (sonde, ok, detail)
select '424110 konto_vor_anfrage exécutable par anon', has_function_privilege('anon', 'public.konto_vor_anfrage()', 'execute'),
       (select proacl::text from pg_proc where oid = to_regprocedure('public.konto_vor_anfrage()'));
insert into _sonde (sonde, ok, detail)
select '424110 corps : sortie sans compte (auth.uid() nul)', coalesce(position('auth.uid() is null then return' in
        (select prosrc from pg_proc where oid = to_regprocedure('public.konto_vor_anfrage()'))) > 0, false), 'ligne 424110';
insert into _sonde (sonde, ok, detail)
select '424110 pgrst.db_pre_request posé sur authenticator', exists (select 1 from pg_db_role_setting s, unnest(s.setconfig) c
        where s.setrole = 'authenticator'::regrole and c = 'pgrst.db_pre_request=public.konto_vor_anfrage'), 'pg_db_role_setting';
insert into _sonde (sonde, ok, detail)
select '424100 porte e42_40 AUS', not public.c15_tuer_zu('e42_40'),
       coalesce((select scharf::text from public.app_state_c15_schalter where tuer = 'e42_40'), '(absente)');
do $$ declare v text := 'ok'; begin
  begin
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    set local role anon;
    perform public.konto_vor_anfrage();
    raise exception '__rollback__';
  exception when others then if sqlerrm <> '__rollback__' then v := 'ERREUR ' || sqlstate || ' ' || sqlerrm; end if;
  end;
  insert into _sonde (sonde, ok, detail) values ('424110 PROBE anon : le pre-request passe', v = 'ok', v);
end $$;
do $$ declare v text := 'aucune erreur'; e text := ''; begin
  begin
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    set local role anon;
    perform public.konto_vor_anfrage();
    perform 1 from public.profiles limit 1;
    raise exception '__rollback__';
  exception when others then if sqlerrm <> '__rollback__' then v := sqlerrm; e := sqlstate; end if;
  end;
  insert into _sonde (sonde, ok, detail) values ('424110 PROBE anon : 42501 sur la TABLE profiles (pas sur la fonction)',
    e = '42501' and v like '%table profiles%', e || ' ' || v);
end $$;
do $$ declare v text := 'ok'; begin
  begin
    perform set_config('request.jwt.claims', '{"role":"authenticated","sub":"00000000-0000-4000-8000-00000000dead"}', true);
    perform set_config('request.method', 'GET', true);
    perform set_config('request.path', '/schichten', true);
    set local role authenticated;
    perform public.konto_vor_anfrage();
    raise exception '__rollback__';
  exception when others then if sqlerrm <> '__rollback__' then v := 'ERREUR ' || sqlstate || ' ' || sqlerrm; end if;
  end;
  insert into _sonde (sonde, ok, detail) values ('424110 PROBE porte AUS : un compte sans profil passe le pre-request', v = 'ok', v);
end $$;

-- ⑧ 428400 ----------------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '428400 app_state_eigen_lesen_trifft sans clause SET', (select proconfig is null from pg_proc
        where oid = to_regprocedure('public.app_state_eigen_lesen_trifft(jsonb,text[])')), 'inlinable';
insert into _sonde (sonde, ok, detail)
select '428400 PROBE : même résultat', public.app_state_eigen_lesen_trifft('{"a":1}'::jsonb, array['a'])
       and not public.app_state_eigen_lesen_trifft('{"b":1}'::jsonb, array['a'])
       and not public.app_state_eigen_lesen_trifft(null, array['a']), 'vrai / faux / faux';

-- ⑨ 428500 / 428510 -------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '428500 app_state_spec_recht greffée (schreiben.zeitbefund)', coalesce(position('schreiben.zeitbefund' in
        (select prosrc from pg_proc where oid = to_regprocedure('public.app_state_spec_recht(text)'))) > 0, false), 'ligne 428500';
insert into _sonde (sonde, ok, detail)
select '428500/428510 interrupteur antraege_daten_nur_ansicht AUS', coalesce((select v ->> 'antraege_daten_nur_ansicht' from _rf), '') <> 'ein',
       coalesce((select v ->> 'antraege_daten_nur_ansicht' from _rf), '(absent)');
insert into _sonde (sonde, ok, detail)
select '428510 PROBE AUS : app_state_spec_pfade rend les chemins tels quels',
       public.app_state_spec_pfade('{"recht":"antraege.daten_lesen","pfade":[["*fremd","!id,name,maId,typ,art,von,bis,status"]]}'::jsonb)
       = '[["*fremd","!id,name,maId,typ,art,von,bis,status"]]'::jsonb, 'sans deletedAt à AUS';
insert into _sonde (sonde, ok, detail)
select '428510 les deux juges appellent app_state_spec_pfade',
       coalesce(position('app_state_spec_pfade' in (select prosrc from pg_proc where oid = to_regprocedure('public.app_state_eigen_lesen_ohne(jsonb,jsonb,jsonb)'))) > 0, false)
       and coalesce(position('app_state_spec_pfade' in (select prosrc from pg_proc where oid = to_regprocedure('public.app_state_eigen_ohne(jsonb,jsonb,jsonb,boolean)'))) > 0, false),
       'eigen_lesen_ohne, eigen_ohne';

-- ⑩ 428700 ----------------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '428700 porte : authenticated oui, anon non',
       has_function_privilege('authenticated', 'public.material_uebergabe_beantworten(text,jsonb,jsonb,jsonb)', 'execute')
       and not has_function_privilege('anon', 'public.material_uebergabe_beantworten(text,jsonb,jsonb,jsonb)', 'execute'),
       (select proacl::text from pg_proc where oid = to_regprocedure('public.material_uebergabe_beantworten(text,jsonb,jsonb,jsonb)'));
do $$ declare v text := 'aucune erreur'; e text := ''; begin
  begin
    perform set_config('request.jwt.claims', '', true);
    perform public.material_uebergabe_beantworten('x', '{"annahme":"voll"}'::jsonb, '[]'::jsonb, null);
    raise exception '__rollback__';
  exception when others then if sqlerrm <> '__rollback__' then v := sqlerrm; e := sqlstate; end if;
  end;
  insert into _sonde (sonde, ok, detail) values ('428700 PROBE sans session : 42501, rien écrit', e = '42501', e || ' ' || v);
end $$;

-- ⑪ 428800 / 428900 -------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '428800 greffe dans app_state_feld_halt (2 marques)',
       coalesce(position('428800 adresse_nur_recht' in (select prosrc from pg_proc where oid = to_regprocedure('public.app_state_feld_halt(text)'))) > 0, false)
       and coalesce(position('428800 ganz' in (select prosrc from pg_proc where oid = to_regprocedure('public.app_state_feld_halt(text)'))) > 0, false),
       'marques 428800';
insert into _sonde (sonde, ok, detail)
select '428800 PROBE AUS : stammdaten.adresse_nur_recht = false', not public.app_state_stammdaten_adresse_nur_recht_an(),
       coalesce((select v ->> 'stammdaten.adresse_nur_recht' from _rf), '(absent)');
insert into _sonde (sonde, ok, detail)
select '428900 greffes (feldprojektion_garde, ma_r32_feld)',
       coalesce(position('428900 loehne_entfernen_lohn' in (select prosrc from pg_proc where oid = to_regprocedure('public.app_state_feldprojektion_garde()'))) > 0, false)
       and coalesce(position('428900 loehne_entfernen_lohn' in (select prosrc from pg_proc where oid = to_regprocedure('public.app_state_ma_r32_feld(text,jsonb,jsonb)'))) > 0, false),
       'marques 428900';
insert into _sonde (sonde, ok, detail)
select '428900 PROBE AUS : loehne_weg(...) = false', not public.app_state_stammdaten_loehne_weg('app:stammdaten', '{"loehne":{}}'::jsonb, '{}'::jsonb),
       coalesce((select v ->> 'stammdaten.loehne_entfernen_lohn' from _rf), '(absent)');

-- ⑫ 430000 ----------------------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select '430000 juge greffé (nach dem Versand hinzugefügt)', coalesce(position('nach dem Versand hinzugefügt' in
        (select prosrc from pg_proc where oid = to_regprocedure('public.schicht_antwort_richter(text,uuid,zuweisung_status)'))) > 0, false), 'schicht_antwort_richter';
insert into _sonde (sonde, ok, detail)
select '430000 interrupteur schicht:nach_versand_streng AUS (avant le passage à AN)', not public.schicht_nach_versand_streng_an(),
       coalesce((select v ->> 'schicht:nach_versand_streng' from _rf), '(absent)');
do $$ declare v text := 'aucune erreur'; begin
  begin
    perform public.schicht_antwort_richter('plan:sonde:b0:t0', '00000000-0000-4000-8000-00000000dead', 'bestaetigt');
    raise exception '__rollback__';
  exception when others then if sqlerrm <> '__rollback__' then v := sqlerrm; end if;
  end;
  insert into _sonde (sonde, ok, detail) values ('430000 PROBE AUS : refus « noch nicht gesendet », pas le refus 430000',
    v like 'Schicht noch nicht gesendet%', v);
end $$;
insert into _sonde (sonde, ok, detail)
select '430000 grants : service_role seul', not has_function_privilege('authenticated', 'public.schicht_nach_versand_streng_an()', 'execute')
       and not has_function_privilege('anon', 'public.schicht_nach_versand_streng_an()', 'execute'), 'streng_an';

-- ⑬ registre : les 14 + 424100 + 424110 ------------------------------------------------------
insert into _sonde (sonde, ok, detail)
select 'registre : 16 versions du 33 inscrites (14 + 424100 + 424110)', count(*) = 16, string_agg(version, ',' order by version)
  from supabase_migrations.schema_migrations
 where version in ('20261111107000','20261111107100','20261111307000','20261111420900','20261111422100','20261111422300',
                   '20261111422400','20261111424100','20261111424110','20261111428400','20261111428500','20261111428510',
                   '20261111428700','20261111428800','20261111428900','20261111430000');

select n, sonde, ok, detail from _sonde order by n;
