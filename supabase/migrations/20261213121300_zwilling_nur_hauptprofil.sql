-- =============================================================================
-- 20261213121300 · ZWILLING — SEUL LE PROFIL PRINCIPAL COMPTE DANS LA DISTRIBUTION (Z1 HOTFIX 2, 13.12.2026 ;
-- clé fix:nur_hauptprofil_1213, AUS par défaut). Fiche : docs/schalter/fix-nur-hauptprofil-1213.md.
--
-- PLAINTE (propriétaire, capture prod « Was bei dir liegt ») : avec son profil principal Administrator, elle reçoit
-- « aus dem Katalog » des étapes Fuhrpark, Lohn, Verwaltung et Projekt-Controlling qu'aucune ligne du catalogue ne lui
-- donne. CAUSE : `zwilling_konto_profile` additionne `drole` ET tous les profils secondaires `droles` (un compte master
-- en a 15) ; `zwilling_meine_ablaeufe` donne ensuite TOUTES les étapes de l'Ablauf à chaque profil de la ligne.
--
-- CLÉ AN (et seulement alors) :
--   ① la distribution ne compte que le PROFIL PRINCIPAL (`drole`) d'un compte. Ordre de résolution des comptes d'un
--      profil : (a) les comptes choisis par la propriétaire (table neuve zwilling_profil_traeger, même un compte de
--      direction) ; sinon (b) les comptes qui l'ont en principal ; sinon (c) ceux qui l'ont en secondaire, SAUF ceux dont
--      le principal est master ou chefin ; sinon (d) personne : « ohne Hauptträger » (la ligne reste au profil).
--   ② dans un Ablauf, un compte ne reçoit que les étapes de SON profil : profil de l'étape connu par sa Funktion
--      (tagesbericht_funktion_abteilungen) ou par la besitzerRolle de sa tâche ; inconnu : seule la première étape
--      ouverte au profil inconnu va aux profils de la ligne.
--   Les lignes du catalogue ne changent pas (aucun destinataire modifié, lignes eig intouchées).
-- CLÉ AUS : chaque fonction réécrite ici rend EXACTEMENT ce qu'elle rendait (même corps, même sortie : prouvé par
-- src/modules/tagesbericht/__tests__/hotfix-profil-1213-pglite.test.js) ; les deux fonctions neuves répondent 55000.
--
-- ADDITIF : deux tables neuves (RLS armée, aucun accès direct), des fonctions neuves, et sept fonctions de distribution
-- re-posées avec une branche sous la clé (zwilling_vertreten_von, zwilling_profil_abwesend, zwilling_e6_profil_da,
-- zwilling_verteilung, zwilling_meine_ablaeufe, zwilling_fakten_lesen, zwilling_darf_schliessen). Les GARDES DE DROIT
-- ne changent pas : zwilling_buero_garde, zwilling_darf_regeln, zwilling_konto_profile et zwilling_profil_konten gardent
-- leur corps (un compte reste « du bureau » et la Leitung règle comme hier). Rien n'est jamais effacé : un Träger retiré
-- garde sa ligne (entfernt_am). Aucune table de paie lue. Inverse : supabase/rollback/20261213121300_…_inverse.sql.
-- =============================================================================

-- ① l'interrupteur ------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_nur_hauptprofil_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'fix:nur_hauptprofil_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- ② les Träger choisis par la propriétaire, et leur journal -------------------------------------------------------------
create table if not exists public.zwilling_profil_traeger (
  id           bigint generated always as identity primary key,
  profil       text not null,
  konto        uuid not null,
  gesetzt_von  uuid,
  gesetzt_am   timestamptz not null default now(),
  herkunft     text not null default 'inhaberin' check (herkunft = 'inhaberin'),
  entfernt_am  timestamptz,
  entfernt_von uuid
);
comment on table public.zwilling_profil_traeger is
  'Z1 HOTFIX 2 (13.12.2026) : les comptes que la propriétaire a choisis pour porter un profil (passe avant le profil principal). Nur über RPC. Nie löschen (entfernt_am).';
create unique index if not exists zwilling_profil_traeger_aktiv_idx on public.zwilling_profil_traeger (profil, konto) where entfernt_am is null;
alter table public.zwilling_profil_traeger enable row level security;
revoke all on table public.zwilling_profil_traeger from public, anon, authenticated;

create table if not exists public.zwilling_profil_traeger_verlauf (
  id         bigint generated always as identity primary key,
  profil     text not null,
  vorher     jsonb,
  nachher    jsonb,
  von        uuid,
  von_profil text,
  am         timestamptz not null default now()
);
comment on table public.zwilling_profil_traeger_verlauf is
  'Z1 HOTFIX 2 (13.12.2026) : chaque choix de Träger d''un profil — qui, quand, avant, après. Nie löschen.';
alter table public.zwilling_profil_traeger_verlauf enable row level security;
revoke all on table public.zwilling_profil_traeger_verlauf from public, anon, authenticated;

-- ③ la résolution : quels comptes portent un profil (clé AN) ------------------------------------------------------------
--   quelle : inhaberin (choisis) | haupt (profil principal) | neben (secondaire, hors direction) | ohne (personne)
create or replace function public.zwilling_hp_traeger(p_profil text)
returns table (quelle text, konten uuid[]) language sql stable security definer set search_path = '' as $$
  with k as (
    select p.id, p.drole, coalesce(p.droles, '{}'::text[]) droles
      from public.profiles p
     where p_profil = any (public.zwilling_buero_profile())
       and p.role = 'disposition' and coalesce(p.aktiv, true)
  ), stufen as (
    select 1 s, 'inhaberin'::text q,
           array(select k.id from k where exists (select 1 from public.zwilling_profil_traeger t
                                                   where t.profil = p_profil and t.konto = k.id and t.entfernt_am is null) order by k.id) a
    union all
    select 2, 'haupt', array(select k.id from k where k.drole = p_profil order by k.id)
    union all
    select 3, 'neben', array(select k.id from k where p_profil = any (k.droles) and coalesce(k.drole, '') not in ('master', 'chefin') order by k.id)
    union all
    select 4, 'ohne', '{}'::uuid[]
  )
  select st.q, st.a from stufen st where cardinality(st.a) > 0 or st.s = 4 order by st.s limit 1;
$$;

create or replace function public.zwilling_hp_konten(p_profil text)
returns uuid[] language sql stable security definer set search_path = '' as $$
  select coalesce((select t.konten from public.zwilling_hp_traeger(p_profil) t), '{}'::uuid[]);
$$;

-- les profils qu'un compte porte pour la distribution (clé AN), dans l'ordre de la liste du bureau
create or replace function public.zwilling_hp_konto_profile(p_uid uuid)
returns text[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(b order by o), '{}'::text[])
    from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)
   where p_uid = any (public.zwilling_hp_konten(u.b));
$$;

-- les versions qui lisent la clé : AUS = les fonctions d'hier, AN = le profil principal
create or replace function public.zwilling_verteil_konten(p_profil text)
returns uuid[] language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_nur_hauptprofil_an() then public.zwilling_hp_konten(p_profil)
              else public.zwilling_profil_konten(p_profil) end;
$$;

create or replace function public.zwilling_verteil_profile(p_uid uuid)
returns text[] language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_nur_hauptprofil_an() then public.zwilling_hp_konto_profile(p_uid)
              else public.zwilling_konto_profile(p_uid) end;
$$;

-- ④ le profil d'une étape : par sa Funktion (Abteilung), sinon par la besitzerRolle de sa tâche ; null : inconnu ------
create or replace function public.zwilling_hp_schritt_profil(p_funktion_id text, p_todo jsonb)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  v text;
begin
  if coalesce(p_funktion_id, '') <> '' and to_regclass('public.tagesbericht_funktion_abteilungen') is not null then
    execute 'select fa.rolle from public.tagesbericht_funktion_abteilungen fa where fa.funktion_id = $1' into v using p_funktion_id;
    if v = any (public.zwilling_buero_profile()) then return v; end if;
  end if;
  v := case when jsonb_typeof(p_todo) = 'object' then p_todo ->> 'besitzerRolle' end;
  if v = any (public.zwilling_buero_profile()) then return v; end if;
  return null;
end;
$$;

-- les profils de la ligne qui reçoivent l'étape nr de cet Ablauf (clé AN) : le profil de l'étape s'il est connu et nommé
-- par la ligne ; profil inconnu : la ligne entière, mais seulement pour la PREMIÈRE étape ouverte au profil inconnu
create or replace function public.zwilling_hp_schritt_empfaenger(p_d jsonb, p_tmap jsonb, p_nr int, p_kat text[])
returns text[] language plpgsql stable security definer set search_path = '' as $$
declare
  v_id text := p_d ->> 'id';
  v_s jsonb;
  v_sp text;
  v_erster int;
begin
  if jsonb_typeof(p_d #> '{kontext,folge,schritte}') is distinct from 'array' then return '{}'::text[]; end if;
  select s.value into v_s from jsonb_array_elements(p_d #> '{kontext,folge,schritte}') s(value)
   where jsonb_typeof(s.value) = 'object' and jsonb_typeof(s.value -> 'nr') = 'number' and (s.value ->> 'nr') = p_nr::text limit 1;
  if v_s is null then return '{}'::text[]; end if;
  v_sp := public.zwilling_hp_schritt_profil(v_s ->> 'funktion_id', coalesce(p_tmap, '{}'::jsonb) -> ('kette:' || v_id || ':folge_' || p_nr));
  if v_sp is not null then
    return case when v_sp = any (coalesce(p_kat, '{}'::text[])) then array[v_sp] else '{}'::text[] end;
  end if;
  select min((s.value ->> 'nr')::int) into v_erster
    from jsonb_array_elements(p_d #> '{kontext,folge,schritte}') s(value)
   where jsonb_typeof(s.value) = 'object' and jsonb_typeof(s.value -> 'nr') = 'number' and (s.value ->> 'nr') ~ '^[1-8]$'
     and (coalesce(p_tmap, '{}'::jsonb) -> ('kette:' || v_id || ':folge_' || (s.value ->> 'nr'))) is not null
     and coalesce(coalesce(p_tmap, '{}'::jsonb) -> ('kette:' || v_id || ':folge_' || (s.value ->> 'nr')) ->> 'status', '')
         not in ('erledigt', 'geprueft', 'storniert', 'verworfen')
     and public.zwilling_hp_schritt_profil(s.value ->> 'funktion_id', coalesce(p_tmap, '{}'::jsonb) -> ('kette:' || v_id || ':folge_' || (s.value ->> 'nr'))) is null;
  return case when v_erster = p_nr then coalesce(p_kat, '{}'::text[]) else '{}'::text[] end;
end;
$$;

revoke all on function public.zwilling_nur_hauptprofil_an() from public, anon, authenticated;
revoke all on function public.zwilling_hp_traeger(text) from public, anon, authenticated;
revoke all on function public.zwilling_hp_konten(text) from public, anon, authenticated;
revoke all on function public.zwilling_hp_konto_profile(uuid) from public, anon, authenticated;
revoke all on function public.zwilling_verteil_konten(text) from public, anon, authenticated;
revoke all on function public.zwilling_verteil_profile(uuid) from public, anon, authenticated;
revoke all on function public.zwilling_hp_schritt_profil(text, jsonb) from public, anon, authenticated;
revoke all on function public.zwilling_hp_schritt_empfaenger(jsonb, jsonb, int, text[]) from public, anon, authenticated;
grant execute on function public.zwilling_nur_hauptprofil_an() to service_role;
grant execute on function public.zwilling_hp_traeger(text) to service_role;
grant execute on function public.zwilling_hp_konten(text) to service_role;
grant execute on function public.zwilling_hp_konto_profile(uuid) to service_role;
grant execute on function public.zwilling_verteil_konten(text) to service_role;
grant execute on function public.zwilling_verteil_profile(uuid) to service_role;
grant execute on function public.zwilling_hp_schritt_profil(text, jsonb) to service_role;
grant execute on function public.zwilling_hp_schritt_empfaenger(jsonb, jsonb, int, text[]) to service_role;

-- ⑤ les fonctions de distribution, re-posées (AUS : corps d'hier ; seules les lectures konto_profile / profil_konten
--   passent par zwilling_verteil_profile / zwilling_verteil_konten, qui rendent la même chose quand la clé est éteinte)
create or replace function public.zwilling_profil_abwesend(p_profil text, p_tag date)
returns boolean language sql stable security definer set search_path = '' as $$
  select cardinality(public.zwilling_verteil_konten(p_profil)) > 0
     and not exists (select 1 from unnest(public.zwilling_verteil_konten(p_profil)) k(id)
                      where not public.zwilling_konto_abwesend(k.id, p_tag));
$$;

create or replace function public.zwilling_vertreten_von(p_uid uuid, p_tag date)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('profil', v.profil, 'durch', v.vertretung) order by v.profil), '[]'::jsonb)
    from public.zwilling_vertretung v
   where v.vertretung is not null
     and v.vertretung = any (public.zwilling_verteil_profile(p_uid))
     and not (v.profil = any (public.zwilling_verteil_profile(p_uid)))
     and public.zwilling_profil_abwesend(v.profil, p_tag);
$$;

create or replace function public.zwilling_e6_profil_da(p_profil text, p_tag date)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from unnest(public.zwilling_verteil_konten(p_profil)) k(id) where not public.zwilling_konto_abwesend(k.id, p_tag));
$$;

-- zwilling_verteilung : AN, chaque profil dit aussi d'où viennent ses comptes (quelle) et s'il n'a aucun Träger
create or replace function public.zwilling_verteilung(p_katalog_id text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tag date;
  v_z public.zwilling_katalog%rowtype;
  v_out jsonb := '[]'::jsonb;
  v_p text;
  v_v text;
  v_abw boolean;
  v_hp boolean;
  v_q text;
  v_e jsonb;
begin
  perform public.zwilling_buero_garde();
  v_hp := public.zwilling_nur_hauptprofil_an();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  select * into v_z from public.zwilling_katalog where id = p_katalog_id;
  if not found then raise exception 'Unbekannte Katalogzeile' using errcode = '22023'; end if;
  foreach v_p in array public.zwilling_zeile_profile(v_z.profile) loop
    if v_p in ('mitarbeiter', 'sakra') then
      v_out := v_out || jsonb_build_array(jsonb_build_object('profil', v_p, 'konten', '[]'::jsonb, 'betroffene_person', true));
      continue;
    end if;
    v_abw := public.zwilling_profil_abwesend(v_p, v_tag);
    select z.vertretung into v_v from public.zwilling_vertretung z where z.profil = v_p;
    v_e := jsonb_build_object(
      'profil', v_p,
      'konten', to_jsonb(public.zwilling_verteil_konten(v_p)),
      'abwesend', v_abw,
      'vertretung', case when v_abw and v_v is not null then jsonb_build_object('profil', v_v, 'konten', to_jsonb(public.zwilling_verteil_konten(v_v))) end,
      'ohne_vertretung', v_abw and v_v is null);
    if v_hp then
      select t.quelle into v_q from public.zwilling_hp_traeger(v_p) t;
      v_e := v_e || jsonb_build_object('quelle', v_q, 'ohne_haupttraeger', v_q = 'ohne');
    end if;
    v_out := v_out || jsonb_build_array(v_e);
    v_v := null;
  end loop;
  return jsonb_build_object('id', v_z.id, 'art', v_z.art, 'tag', v_tag, 'empfang', v_out);
end;
$$;
revoke all on function public.zwilling_verteilung(text) from public, anon;
grant execute on function public.zwilling_verteilung(text) to authenticated, service_role;

-- zwilling_meine_ablaeufe : AN, mes profils = mon profil principal (résolu) + ceux que je couvre ; chaque étape va au
-- profil de l'étape (④), plus jamais tout le modèle à chaque profil de la ligne ; « traeger_quelle » dit pourquoi
create or replace function public.zwilling_meine_ablaeufe()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  v_meine text[];
  v_vertr jsonb;
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_kat text[];
  v_treffer text;
  v_out jsonb := '[]'::jsonb;
  v_hp boolean;
  v_st text;
  v_e jsonb;
begin
  ich := public.zwilling_buero_garde();
  v_hp := public.zwilling_nur_hauptprofil_an();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  v_vertr := public.zwilling_vertreten_von(ich, v_tag);
  v_meine := public.zwilling_verteil_profile(ich)
          || coalesce((select array_agg(e ->> 'profil') from jsonb_array_elements(v_vertr) e), '{}'::text[]);
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return jsonb_build_object('gelesen', false, 'schritte', '[]'::jsonb); end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return jsonb_build_object('gelesen', false, 'schritte', '[]'::jsonb); end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
           order by e.value ->> 'id') t;
  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_id := v_d ->> 'id';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
    select public.zwilling_zeile_profile(k.profile) into v_kat
      from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
     where a.art = 'modell' and a.element = v_modell;
    continue when v_kat is null;
    select x into v_treffer from unnest(v_kat) x where x = any (v_meine) limit 1;
    continue when v_treffer is null;
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
      continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
      if v_hp then
        v_st := null;
        select x into v_st from unnest(public.zwilling_hp_schritt_empfaenger(v_d, v_tmap, v_nr, v_kat)) x where x = any (v_meine) limit 1;
        continue when v_st is null;
        v_treffer := v_st;
      end if;
      v_e := jsonb_build_object(
        'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
        'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
        'nr', v_nr, 'anzahl', jsonb_array_length(v_d #> '{kontext,folge,schritte}'), 'titel', coalesce(v_s ->> 'titel', ''),
        'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_s ->> 'funktion_id'),
        'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
        'via', 'katalog', 'profil', v_treffer,
        'vertretung', exists (select 1 from jsonb_array_elements(v_vertr) e where e ->> 'profil' = v_treffer));
      if v_hp then
        v_e := v_e || jsonb_build_object('traeger_quelle', (select t.quelle from public.zwilling_hp_traeger(v_treffer) t),
          'durch', (select e ->> 'durch' from jsonb_array_elements(v_vertr) e where e ->> 'profil' = v_treffer limit 1));
      end if;
      v_out := v_out || jsonb_build_array(v_e);
    end loop;
    v_treffer := null;
  end loop;
  return jsonb_build_object('gelesen', true, 'schritte', v_out, 'vertreten', v_vertr);
end;
$$;
revoke all on function public.zwilling_meine_ablaeufe() from public, anon;
grant execute on function public.zwilling_meine_ablaeufe() to authenticated, service_role;

-- zwilling_fakten_lesen (cloches, bande, compteurs) : mes profils de distribution
create or replace function public.zwilling_fakten_lesen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  meine text[];
  vertr text[];
  v_netz int;
  v_out jsonb;
begin
  ich := public.zwilling_zustand_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  meine := public.zwilling_verteil_profile(ich);
  vertr := coalesce((select array_agg(e ->> 'profil') from jsonb_array_elements(public.zwilling_vertreten_von(ich, v_tag)) e), '{}'::text[]);
  v_netz := public.zwilling_netz_spiegeln();
  perform public.zwilling_ereignisse_spiegeln();
  with sicht as (
    select z.*, (select k.profile from public.zwilling_katalog k where k.id = z.katalog_id) kp
      from public.zwilling_fakten z
     where z.offen and (z.quelle in ('netz', 'ereignis') or z.letzte_am > now() - interval '24 hours')
  ), meins as (
    select s.* from sicht s
     where (s.inhaber && meine)
        or (not s.geschuetzt and s.inhaber && vertr)
        or (not s.geschuetzt and s.kp is not null and public.zwilling_zeile_profile(s.kp) && (meine || vertr))
  ), neu as (
    insert into public.zwilling_fakt_klingel (fakt_id, profil_id) select m.id, ich from meins m
    on conflict do nothing returning fakt_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'quelle', m.quelle, 'herkunft', m.herkunft, 'regel', m.regel, 'katalog_id', m.katalog_id,
           'objekt_art', m.objekt_art, 'objekt_ref', m.objekt_ref, 'titel', m.titel, 'daten', m.daten, 'frist', m.frist, 'schwere', m.schwere,
           'erste_am', m.erste_am, 'neu', m.id in (select fakt_id from neu)) order by m.frist nulls last, m.erste_am), '[]'::jsonb)
    into v_out from meins m;
  return jsonb_build_object('fakten', v_out, 'ich', to_jsonb(meine), 'vertreten', to_jsonb(vertr), 'netz_gelesen', v_netz >= 0, 'gelesen_am', now());
end;
$$;
revoke all on function public.zwilling_fakten_lesen() from public, anon;
grant execute on function public.zwilling_fakten_lesen() to authenticated, service_role;

-- zwilling_darf_schliessen : AN, fermer par le catalogue = l'étape est à MON profil (④), ou au profil que je couvre
create or replace function public.zwilling_darf_schliessen(p_kette_id text, p_nr int)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  v_ketten jsonb;
  v_d jsonb;
  v_modell text;
  v_kl text;
  v_meine text[];
  v_vertr jsonb;
  v_kat text[];
  v_treffer text;
  v_roh text;
  v_todos jsonb;
  v_tmap jsonb;
begin
  ich := public.zwilling_buero_garde();   -- bureau actif, et la clé du catalogue (étape 1) allumée
  if coalesce((select value ->> 'zwilling:schliessen_katalog_1213' from public.app_config where key = 'read_from'), '') <> 'an' then
    raise exception 'Schließen nach Katalog ist ausgeschaltet' using errcode = '55000';
  end if;
  if coalesce(p_kette_id, '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or p_nr is null or p_nr < 1 or p_nr > 8 then
    raise exception 'Unbekannter Schritt' using errcode = '22023';
  end if;
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return jsonb_build_object('darf', false, 'grund', 'nicht_gelesen'); end if;
  select e.value into v_d from jsonb_array_elements(v_ketten) e(value)
   where jsonb_typeof(e.value) = 'object' and e.value ->> 'id' = p_kette_id limit 1;
  if v_d is null then return jsonb_build_object('darf', false, 'grund', 'unbekannt'); end if;
  if (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null' then
    return jsonb_build_object('darf', false, 'grund', 'abgebrochen');
  end if;
  v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(p_kette_id, ':', 2));
  -- paie et geld : jamais par le catalogue (la classe la plus stricte connue du Netz)
  if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null then
    execute 'select public.netz_schutz_klasse_von($1, $2, null)' into v_kl using v_modell, p_nr;
    if v_kl in ('paie', 'geld') then return jsonb_build_object('darf', false, 'grund', 'geschuetzt', 'klasse', v_kl); end if;
  end if;
  select public.zwilling_zeile_profile(k.profile) into v_kat
    from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id
   where a.art = 'modell' and a.element = v_modell;
  if v_kat is null then return jsonb_build_object('darf', false, 'grund', 'ohne_zeile'); end if;
  if public.zwilling_nur_hauptprofil_an() then
    select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
    begin
      v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
    exception when others then v_todos := null;
    end;
    select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
      from (select distinct on (e.value ->> 'id') e.value
              from jsonb_array_elements(case when jsonb_typeof(v_todos) = 'array' then v_todos else '[]'::jsonb end) e(value)
             where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
             order by e.value ->> 'id') t;
    v_kat := public.zwilling_hp_schritt_empfaenger(v_d, v_tmap, p_nr, v_kat);
  end if;
  v_vertr := public.zwilling_vertreten_von(ich, v_tag);
  v_meine := public.zwilling_verteil_profile(ich);
  select x into v_treffer from unnest(v_kat) x where x = any (v_meine) limit 1;
  if v_treffer is not null then return jsonb_build_object('darf', true, 'via', 'katalog', 'profil', v_treffer); end if;
  select x into v_treffer from unnest(v_kat) x
   where exists (select 1 from jsonb_array_elements(v_vertr) e where e ->> 'profil' = x) limit 1;
  if v_treffer is not null then return jsonb_build_object('darf', true, 'via', 'vertretung', 'profil', v_treffer); end if;
  return jsonb_build_object('darf', false, 'grund', 'nicht_im_katalog');
end;
$$;
revoke all on function public.zwilling_darf_schliessen(text, int) from public, anon;
grant execute on function public.zwilling_darf_schliessen(text, int) to authenticated, service_role;

-- ⑥ l'écran de Verteilung : les Träger de chaque profil, et les comptes du bureau qu'on peut choisir (clé AN) ----------
create or replace function public.zwilling_traeger_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  ich := public.zwilling_buero_garde();
  if not public.zwilling_nur_hauptprofil_an() then
    raise exception 'Nur Hauptprofil ist ausgeschaltet' using errcode = '55000';
  end if;
  return jsonb_build_object(
    'profile', coalesce((select jsonb_agg(jsonb_build_object(
        'profil', u.b,
        'quelle', t.quelle,
        'konten', to_jsonb(t.konten),
        'ohne_haupttraeger', t.quelle = 'ohne',
        'gewaehlt', coalesce((select jsonb_agg(jsonb_build_object('konto', g.konto, 'am', g.gesetzt_am) order by g.konto)
                                from public.zwilling_profil_traeger g where g.profil = u.b and g.entfernt_am is null), '[]'::jsonb),
        'haupt', (select count(*) from public.profiles p where p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole = u.b),
        'neben', (select count(*) from public.profiles p where p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole is distinct from u.b
                     and u.b = any (coalesce(p.droles, '{}'::text[]))))
      order by u.o)
      from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)
      cross join lateral public.zwilling_hp_traeger(u.b) t), '[]'::jsonb),
    'konten', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', coalesce(nullif(btrim(p.name), ''), p.email, ''), 'drole', p.drole)
                          order by coalesce(nullif(btrim(p.name), ''), p.email, ''), p.id)
                          from public.profiles p
                         where p.role = 'disposition' and coalesce(p.aktiv, true) and cardinality(public.zwilling_konto_profile(p.id)) > 0), '[]'::jsonb),
    'darf_regeln', public.zwilling_darf_regeln(ich),
    'tag', (now() at time zone 'Europe/Berlin')::date);
end;
$$;
revoke all on function public.zwilling_traeger_lesen() from public, anon;
grant execute on function public.zwilling_traeger_lesen() to authenticated, service_role;

-- ⑦ choisir les Träger d'un profil (liste vide : plus de choix, la règle du profil principal reprend) — Geschäftsführung
--   ou Administrator ; au journal ; rien n'est effacé (entfernt_am). Possible clé AUS (rien ne change alors : seule la
--   clé AN lit cette table), pour que les choix soient saisis avant d'allumer.
create or replace function public.zwilling_profil_traeger_setzen(p_profil text, p_konten uuid[])
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_neu uuid[];
  v_alt uuid[];
begin
  ich := public.zwilling_buero_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if p_profil is null or not (p_profil = any (public.zwilling_buero_profile())) then
    raise exception 'Unbekanntes Profil' using errcode = '22023';
  end if;
  select coalesce(array_agg(distinct k order by k), '{}'::uuid[]) into v_neu from unnest(coalesce(p_konten, '{}'::uuid[])) k where k is not null;
  if cardinality(v_neu) > 20 or exists (select 1 from unnest(v_neu) k
       where not exists (select 1 from public.profiles p where p.id = k and p.role = 'disposition' and coalesce(p.aktiv, true))
          or cardinality(public.zwilling_konto_profile(k)) = 0) then
    raise exception 'Nur aktive Konten des Büros' using errcode = '22023';
  end if;
  select coalesce(array_agg(t.konto order by t.konto), '{}'::uuid[]) into v_alt
    from public.zwilling_profil_traeger t where t.profil = p_profil and t.entfernt_am is null;
  update public.zwilling_profil_traeger set entfernt_am = now(), entfernt_von = ich
   where profil = p_profil and entfernt_am is null and not (konto = any (v_neu));
  insert into public.zwilling_profil_traeger (profil, konto, gesetzt_von)
  select p_profil, k, ich from unnest(v_neu) k where not (k = any (v_alt));
  insert into public.zwilling_profil_traeger_verlauf (profil, vorher, nachher, von, von_profil)
  values (p_profil, jsonb_build_object('konten', to_jsonb(v_alt)), jsonb_build_object('konten', to_jsonb(v_neu)), ich,
          coalesce((select p.drole from public.profiles p where p.id = ich and p.drole in ('chefin', 'master')),
                   case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'chefin' else 'master' end));
  return jsonb_build_object('profil', p_profil, 'konten', to_jsonb(v_neu), 'vorher', to_jsonb(v_alt), 'herkunft', 'inhaberin');
end;
$$;
revoke all on function public.zwilling_profil_traeger_setzen(text, uuid[]) from public, anon;
grant execute on function public.zwilling_profil_traeger_setzen(text, uuid[]) to authenticated, service_role;
