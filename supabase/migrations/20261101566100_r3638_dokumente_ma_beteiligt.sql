-- =============================================================================
-- r363.8 · A1 (Folge-DELTA zu 20261101566000, Koordinator nach GRÜN R70) —
-- « DAS DOKUMENT BETRIFFT DIE PERSON » KENNT AUCH UMLAUF UND UNTERSCHRIFTEN.
-- =============================================================================
-- MANIFEST
--   Funktionen dokumente_ma_wurzeln (neu gefasst : Plan-Zellen WIE BISHER,
--             dazu dokumente_ma_beteiligt), NEU dokumente_ma_beteiligt(jsonb,
--             text, text) (immutable, ohne Rechte für Clients),
--             app_state_ma_verborgen (Fassung 20261101566000, der
--             state:dokumente-Zweig nur noch für den echten Schlüssel).
--   Schalter  e16_01 unverändert (Standard AUS). AUS : nichts ändert sich
--             (beide Funktionen werden nur bei EIN befragt).
--   Rechte    role_permissions, Policies, GRANTs : NICHT berührt.
--   Daten     keine.
--
-- BEFUND (bei EIN) : eine MA, der ein Dokument zugestellt wurde (umlauf
-- app_gesendet, an = [maId]) oder die als Unterzeichnerin / Sammel-
-- verantwortliche eingetragen ist, aber keine Plan-Zelle in dessen Kasten hat,
-- bekam leere Ketten und `nicht_zugewiesen` — sie konnte weder unterschreiben
-- noch die LN-Rückmeldung senden.
-- REGEL NEU : eine Kette betrifft die Person, wenn EINE ihrer Fiches (wie
-- bisher) eine Plan-Zelle der Person trifft, ODER
--   · umlauf : ein Eintrag mit maId = ihre maId, `an` enthält ihre maId, oder
--     `von` ist ihr Name (namensschluessel) ;
--   · unterschriften : maId = ihre maId oder name = ihr Name ;
--   · sammelverantwortlicher : maId = ihre maId oder name = ihr Name.
-- Fremde Dokumente (nichts davon) bleiben verweigert.
--
-- ENTSCHIEDEN (Demo-MA bei EIN) : demo:state:dokumente bleibt lesbar wie heute.
-- Grund : erfundene Demo-Welt ; die Ketten-Türen bedienen nur den echten
-- Schlüssel, eine Sperre ließe die Demo-MA ganz ohne Dokumente (nichts
-- entfernen, heutiges Verhalten behalten).
--
-- Rejouable : create or replace. Banc : src/__tests__/r3638/dokumente-ma-lesen-pglite.test.js (A1).
-- ROLLBACK : die beiden Funktionen in der Fassung 20261101566000 wiederherstellen ;
--            drop function if exists public.dokumente_ma_beteiligt(jsonb, text, text);
-- =============================================================================

create or replace function public.dokumente_ma_beteiligt(p_dok jsonb, p_id text, p_name text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select jsonb_typeof(p_dok) = 'object' and (p_id is not null or p_name is not null) and (
       exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_dok -> 'umlauf') = 'array' then p_dok -> 'umlauf' else '[]'::jsonb end) e
                where jsonb_typeof(e) = 'object'
                  and ((p_id is not null and (btrim(coalesce(e ->> 'maId', '')) = p_id
                                              or (jsonb_typeof(e -> 'an') = 'array' and (e -> 'an') ? p_id)))
                    or (p_name is not null and public.app_state_ma_namensschluessel(e ->> 'von') = p_name)))
    or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_dok -> 'unterschriften') = 'array' then p_dok -> 'unterschriften' else '[]'::jsonb end) u
                where jsonb_typeof(u) = 'object'
                  and ((p_id is not null and btrim(coalesce(u ->> 'maId', '')) = p_id)
                    or (p_name is not null and public.app_state_ma_namensschluessel(u ->> 'name') = p_name)))
    or (jsonb_typeof(p_dok -> 'sammelverantwortlicher') = 'object'
        and ((p_id is not null and btrim(coalesce(p_dok #>> '{sammelverantwortlicher,maId}', '')) = p_id)
          or (p_name is not null and public.app_state_ma_namensschluessel(p_dok #>> '{sammelverantwortlicher,name}') = p_name))));
$$;
revoke all on function public.dokumente_ma_beteiligt(jsonb, text, text) from public, anon, authenticated;

create or replace function public.dokumente_ma_wurzeln(p_liste jsonb, p_demo boolean)
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_out  text[];
  v_id   text;
  v_name text;
begin
  if jsonb_typeof(p_liste) is distinct from 'array' then return '{}'::text[]; end if;
  select a.ma_id, a.ma_name into v_id, v_name from public.app_state_ma_akte() a;
  with k as materialized (select * from public.dokumente_ma_kaesten(p_demo))
  select coalesce(array_agg(distinct coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id')), '{}'::text[]) into v_out
    from jsonb_array_elements(p_liste) d(x)
   where jsonb_typeof(d.x) = 'object' and coalesce(d.x ->> 'id', '') <> ''
     and (exists (select 1 from k
                   where k.tag = split_part(coalesce(d.x ->> 'baustelle', ''), '|', 1)
                     and k.bi::text = split_part(coalesce(d.x ->> 'baustelle', ''), '|', 2))
       or (jsonb_typeof(d.x #> '{zeitraum,tage}') is distinct from 'array'
           and coalesce(d.x #>> '{zeitraum,von}', '') ~ '^\d{4}-\d{2}-\d{2}$'
           and coalesce(d.x #>> '{zeitraum,bis}', '') ~ '^\d{4}-\d{2}-\d{2}$'
           and exists (select 1 from k
                        where k.montag is not null
                          and k.montag between (d.x #>> '{zeitraum,von}')::date - 6 and (d.x #>> '{zeitraum,bis}')::date))
       or public.dokumente_ma_beteiligt(d.x, v_id, v_name));
  return v_out;
end;
$$;
revoke all on function public.dokumente_ma_wurzeln(jsonb, boolean) from public, anon, authenticated;

create or replace function public.app_state_ma_verborgen(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_gk   text := public.app_state_grundschluessel(p_key);
  v_spec jsonb;
begin
  -- r363.8 (Datenschutz, Schalter e16_01) : die eingeschränkte MA-Sitzung liest state:dokumente nicht ganz.
  -- A1 : nur der echte Schlüssel ; demo:state:dokumente (erfundene Demo-Welt, keine Ketten-Tür für demo:) wie heute.
  if v_gk = 'state:dokumente' then
    return p_key not like 'demo:%' and public.dokumente_ma_eingeschraenkt();
  end if;
  -- C1.b (Inhaber 30.10.) : chat:konv:* ohne Beteiligungs-Prüfung, wie am 27.10.
  if not (v_gk like 'plan:week:%' or v_gk in ('state:msgs', 'state:material', 'state:anwesen', 'state:ln',
                                               'state:psaq', 'state:fahrgemeinschaften', 'state:fahrgemeinschaft',
                                               'state:fahrgemeinschaft_vorschlaege', 'state:fahrgemeinschaft_probleme')) then
    return false;
  end if;
  v_spec := public.app_state_eigen_spec_von(v_gk);
  return v_spec is not null and coalesce((v_spec -> 'ma' ->> 'verbergen')::boolean, false)
     and public.app_state_ma_sitzung()
     and exists (select 1 from public.app_state a where a.key = p_key);
end;
$$;
revoke all on function public.app_state_ma_verborgen(text) from public, anon, authenticated;
