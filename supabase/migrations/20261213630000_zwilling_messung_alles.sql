-- =============================================================================
-- 20261213630000 · ZWILLING — TOUT OBJECTIF EST MESURÉ (MESURE pour Z1, 13.12.2026 ; clé zwilling:messung_alles_1213, AUS).
-- Fiche : docs/schalter/zwilling-messung-alles-1213.md · tableau : docs/z1-rapports/mesure-1213.md.
-- Dépend de 20261213121300 (zwilling_verteil_profile : les profils dont un compte est le Träger résolu — choix de la
-- propriétaire, sinon profil principal, sinon secondaire hors direction ; clé fix:nur_hauptprofil_1213 jugée par elle).
-- Revue Z1/HF2 (13.12) : jamais le drole seul (zwilling_hp_hauptprofil) — un profil sans titulaire principal resterait vide.
--
-- LA BASE (les objectifs viennent chacun dans leur migration, 2026121363xx00) :
--  ① zwilling_messung_an() : read_from["zwilling:messung_alles_1213"] = "an".
--  ② zwilling_messung_darf(p_profil) : connecté, clé AN, et le compte est le TRÄGER RÉSOLU de p_profil
--     (p_profil = any (zwilling_verteil_profile(auth.uid())), sans condition propre sur fix:nur_hauptprofil_1213).
--     Chaque fonction d'objectif l'appelle (le droit est revérifié à chaque étage).
--  ③ zwilling_messung_beginn (table neuve) : le premier jour où la clé a lu une source — « Noch keine Messung seit <Datum> ».
--  ④ zwilling_messung_geste (table neuve) : la plus petite saisie, un geste daté (« Belegung angepasst »,
--     « Wirtschaftlichkeit geprüft », « Notenpunkt abgelehnt ») ; écrit seulement par zwilling_messung_geste_setzen, jamais effacé.
--  ⑤ zwilling_messung_lesen(p_profil) : LA lecture du Leitstand pour un profil dont l'appelant est le Träger (darf) ;
--     zwilling_messung_lesen() sans argument : son profil principal (drole s'il en est Träger, sinon son premier profil
--     de Träger). Profil → ses objectifs → pour chacun la
--     fonction public.zwilling_messung_q_<objectif>(profil) si elle existe (posée par sa migration), sinon rien (« nicht
--     gemessen » à l'écran). Agrégats seulement : aucun nom, aucun montant, aucun contenu médical.
-- ADDITIF : deux tables neuves (RLS, aucun droit direct, leur ligne tabellen_klassen ici), cinq fonctions neuves. Inverse :
-- supabase/rollback/20261213630000_zwilling_messung_alles_inverse.sql (droits retirés, rien effacé).
-- =============================================================================

create table if not exists public.zwilling_messung_beginn (
  quelle text primary key check (quelle ~ '^[a-z0-9_]{2,60}$'),
  seit   timestamptz not null default now()
);
comment on table public.zwilling_messung_beginn is 'Z1 MESURE (13.12.2026) : le premier jour où le Zwilling a lu chaque source de mesure. Nur über RPC.';
alter table public.zwilling_messung_beginn enable row level security;
revoke all on table public.zwilling_messung_beginn from public, anon, authenticated;

create table if not exists public.zwilling_messung_geste (
  id     bigint generated always as identity primary key,
  art    text not null check (art in ('belegung_angepasst', 'wirtschaft_geprueft', 'notenpunkt_abgelehnt')),
  ref    text not null check (ref ~ '^[A-Za-z0-9_:.#|-]{1,200}$'),
  profil text not null check (profil ~ '^[a-z]{2,30}$'),
  von    uuid not null,
  am     timestamptz not null default now()
);
create index if not exists zwilling_messung_geste_art_ref on public.zwilling_messung_geste (art, ref, am desc);
comment on table public.zwilling_messung_geste is 'Z1 MESURE (13.12.2026) : la plus petite saisie qui crée une mesure (un geste daté). Nie löschen. Nur über RPC.';
alter table public.zwilling_messung_geste enable row level security;
revoke all on table public.zwilling_messung_geste from public, anon, authenticated;

do $k$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_messung_beginn', 'betrieb', 'Zwilling (13.12) : Beginn jeder Messquelle des Leitstands, aus dem Betrieb.', null, 0),
      ('zwilling_messung_geste', 'betrieb', 'Zwilling (13.12) : datierte Messgesten (Belegung angepasst, Wirtschaftlichkeit geprüft), aus dem Betrieb.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$k$;

-- ① la clé
create or replace function public.zwilling_messung_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:messung_alles_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_messung_an() from public, anon;
grant execute on function public.zwilling_messung_an() to authenticated, service_role;

-- ② le droit : le profil principal de l'appelant, clé AN
-- plpgsql (et non sql) : le corps n'est lu qu'à l'appel — la migration ne dépend à sa pose que d'elle-même (un banc qui
-- rejoue 121300 après elle monte son monde ; revue t6, 13.12).
create or replace function public.zwilling_messung_darf(p_profil text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  return auth.uid() is not null and public.zwilling_messung_an()
     and coalesce(p_profil, '') <> '' and p_profil = any (public.zwilling_verteil_profile(auth.uid()));
end;
$$;
revoke all on function public.zwilling_messung_darf(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_darf(text) to service_role;

-- ③ le début d'une source (posé à la première lecture, jamais avancé)
create or replace function public.zwilling_messung_seit(p_quelle text)
returns date language plpgsql volatile security definer set search_path = '' as $$
declare v timestamptz;
begin
  insert into public.zwilling_messung_beginn (quelle) values (p_quelle) on conflict (quelle) do nothing;
  select b.seit into v from public.zwilling_messung_beginn b where b.quelle = p_quelle;
  return (v at time zone 'Europe/Berlin')::date;
end;
$$;
revoke all on function public.zwilling_messung_seit(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_seit(text) to service_role;

-- une clé du magasin lue en JSON (null : absente, vide ou illisible — jamais un zéro)
create or replace function public.zwilling_messung_kv(p_key text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v text;
begin
  select a.value::text into v from public.app_state a where a.key = p_key;
  if v is null or btrim(v) = '' then return null; end if;
  return v::jsonb;
exception when others then return null;
end;
$$;
revoke all on function public.zwilling_messung_kv(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_kv(text) to service_role;

-- un jour « AAAA-MM-JJ » (les 10 premiers signes) ou null
create or replace function public.zwilling_messung_tag(p jsonb)
returns date language plpgsql immutable set search_path = '' as $$
declare t text;
begin
  if p is null or jsonb_typeof(p) <> 'string' then return null; end if;
  t := left(p #>> '{}', 10);
  if t !~ '^\d{4}-\d{2}-\d{2}$' then return null; end if;
  if to_char(t::date, 'YYYY-MM-DD') <> t then return null; end if;
  return t::date;
exception when others then return null;
end;
$$;
revoke all on function public.zwilling_messung_tag(jsonb) from public, anon, authenticated;
grant execute on function public.zwilling_messung_tag(jsonb) to service_role;

-- « vrai » au sens JS d'un champ de suppression (deletedAt) : présent et ni null, false, 0, ""
create or replace function public.zwilling_messung_weg(p jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select not (p is null or p in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb));
$$;
revoke all on function public.zwilling_messung_weg(jsonb) from public, anon, authenticated;
grant execute on function public.zwilling_messung_weg(jsonb) to service_role;

-- les objectifs mesurés de chaque profil (profil principal) : nom de la fonction d'objectif = zwilling_messung_q_<objectif>
create or replace function public.zwilling_messung_ziele(p_profil text)
returns text[] language sql immutable set search_path = '' as $$
  select case p_profil
    when 'master'           then array['diagnose']
    when 'chefin'           then array['vorschuss', 'notenpunkte']
    when 'einsatzleiter'    then array['notenpunkte']
    when 'lohn'             then array['au_3t', 'vorschuss']
    when 'fuhrpark'         then array['schaden']
    when 'verwaltung'       then array['unfall']
    when 'qm'               then array['unfall_ursache']
    when 'material'         then array['miete']
    when 'unterkunft'       then array['anpassung', 'leer']
    when 'fahrgemeinschaft' then array['fahrt_person']
    when 'statistiker'      then array['wirtschaft']
    else '{}'::text[] end;
$$;
revoke all on function public.zwilling_messung_ziele(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_ziele(text) to service_role;

-- ④ le geste (la plus petite saisie)
create or replace function public.zwilling_messung_geste_setzen(p_art text, p_ref text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  -- Notation (ligne 124) : un point refusé se décide par l'Einsatzleitung ou la Geschäftsführung (catalogue cb93cc4a05)
  v_profil text := case p_art when 'belegung_angepasst' then 'unterkunft' when 'wirtschaft_geprueft' then 'statistiker'
                              when 'notenpunkt_abgelehnt' then case when public.zwilling_messung_darf('einsatzleiter') then 'einsatzleiter' else 'chefin' end
                              else null end;
  v_am timestamptz;
begin
  if auth.uid() is null or cardinality(public.zwilling_verteil_profile(auth.uid())) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_messung_an() then raise exception 'Die Messung ist ausgeschaltet' using errcode = '55000'; end if;
  if v_profil is null or coalesce(p_ref, '') !~ '^[A-Za-z0-9_:.#|-]{1,200}$' then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  if not public.zwilling_messung_darf(v_profil) then
    raise exception 'Nur das zuständige Profil kann das festhalten' using errcode = '42501';
  end if;
  insert into public.zwilling_messung_geste (art, ref, profil, von) values (p_art, p_ref, v_profil, auth.uid())
  returning am into v_am;
  return jsonb_build_object('ok', true, 'art', p_art, 'ref', p_ref, 'am', v_am);
end;
$$;
revoke all on function public.zwilling_messung_geste_setzen(text, text) from public, anon;
grant execute on function public.zwilling_messung_geste_setzen(text, text) to authenticated, service_role;

-- ⑤ la lecture : pour un profil dont l'appelant est le Träger
create or replace function public.zwilling_messung_lesen(p_profil text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ziel text;
  v_fn text;
  v_r jsonb;
  v_out jsonb := '{}'::jsonb;
begin
  if auth.uid() is null or cardinality(public.zwilling_verteil_profile(auth.uid())) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_messung_an() then raise exception 'Die Messung ist ausgeschaltet' using errcode = '55000'; end if;
  if not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur der Träger dieses Profils' using errcode = '42501';
  end if;
  foreach v_ziel in array public.zwilling_messung_ziele(p_profil) loop
    v_fn := 'zwilling_messung_q_' || v_ziel;
    if to_regprocedure('public.' || v_fn || '(text)') is null then continue; end if;
    begin
      execute format('select public.%I($1)', v_fn) using p_profil into v_r;
    exception when others then v_r := null;   -- une source illisible : « nicht gemessen », jamais un zéro
    end;
    if v_r is null or jsonb_typeof(v_r) <> 'object' then continue; end if;
    v_out := v_out || jsonb_build_object(v_ziel, v_r || jsonb_build_object('seit', public.zwilling_messung_seit(v_ziel)));
  end loop;
  return jsonb_build_object('profil', p_profil, 'stand', now(), 'quellen', v_out);
end;
$$;
revoke all on function public.zwilling_messung_lesen(text) from public, anon;
grant execute on function public.zwilling_messung_lesen(text) to authenticated, service_role;

-- sans argument : le profil principal (le drole s'il en est le Träger, sinon le premier profil dont il est le Träger)
create or replace function public.zwilling_messung_lesen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_tr text[];
  v_profil text;
begin
  if auth.uid() is null then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  v_tr := public.zwilling_verteil_profile(auth.uid());
  if cardinality(v_tr) = 0 then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  select p.drole into v_profil from public.profiles p where p.id = auth.uid();
  if v_profil is null or not (v_profil = any (v_tr)) then v_profil := v_tr[1]; end if;
  return public.zwilling_messung_lesen(v_profil);
end;
$$;
revoke all on function public.zwilling_messung_lesen() from public, anon;
grant execute on function public.zwilling_messung_lesen() to authenticated, service_role;
