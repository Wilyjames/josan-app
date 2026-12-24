-- ============================================================
-- 20261224000200 · Z5-SERVER (24.12.2026) — UNE MÉMOIRE COMMUNE POUR LES ADRESSES. PAS POSÉE (COORD2 seul pose).
-- Remplace 20261224000100 (posée sur le staging seulement, retirée de l'arbre) : nominatim et photon répondent 403 à notre serveur.
-- Constat : chaque appareil redemande la même adresse à des services étrangers ; « introuvable » est redemandé à chaque ouverture.
-- Pose (rejouable) : ① le magasin des réponses, nommées par une empreinte, fermé à la lecture directe ; ② adressen_gemerkt_1224 : la réponse gardée,
--   pour tout compte actif ; ③ adressen_merken_1224 : l'appareil rend la réponse qu'il a reçue.
-- Qui rend : seulement un compte du bureau actif qui écrit DÉJÀ aujourd'hui les clés geo:* / route:* (app_state_schreibbar). Un Mitarbeiter lit et ne pose
--   rien, comme hier (trg_15) : les kilomètres entrent dans le Kraftstoff.
-- Ce qui entre : la forme exacte des trois services, un point en Allemagne, rien d'autre. Une réponse gardée ne s'écrase pas ; « introuvable » vaut 30 jours.
-- Rien ne change pour l'app tant que read_from["fix:adressen_server_1224"] ≠ « an ».
-- Inverse : supabase/rollback/20261224000200_adressen_gemeinsam_1224_inverse.sql. Banc : src/lib/__tests__/adressen-server-1224-pglite.test.js.
-- ============================================================
-- le reste de 20261224000100, là où elle a été posée
drop function if exists public.adressen_reihe_nehmen_1224(uuid, text);
drop function if exists public.adressen_merken_1224(text, jsonb, boolean);
drop table if exists public.adressen_reihe_1224, public.adressen_konto_1224;

create table if not exists public.adressen_antwort_1224 (
  schluessel text primary key check (schluessel ~ '^[0-9a-f]{64}$'),
  daten jsonb not null check (pg_column_size(daten) <= 4096),
  leer boolean not null,
  am timestamptz not null default now()
);
alter table public.adressen_antwort_1224 enable row level security;
revoke all on table public.adressen_antwort_1224 from public, anon, authenticated;
grant select, insert, update, delete on table public.adressen_antwort_1224 to service_role;
comment on table public.adressen_antwort_1224 is '24.12.2026 · réponses des services de cartes, nommées par une empreinte. Lue et écrite par deux fonctions seulement.';

-- la réponse gardée ; null : rien de gardé, ou « introuvable » depuis plus de 30 jours
create or replace function public.adressen_gemerkt_1224(p_schluessel text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.aktiv is not false) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return (select a.daten from public.adressen_antwort_1224 a
           where a.schluessel = p_schluessel and (not a.leer or a.am > now() - interval '30 days'));
end;
$$;

-- la réponse telle que l'app la relit, reconstruite champ par champ ; null : pas la forme de ce service, ou pas en Allemagne
create or replace function public.adressen_form_1224(p_dienst text, p_daten jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  v_t jsonb;
  v_lat text;
  v_lon text;
  v_felder text[];
  v_teil jsonb;
begin
  if p_dienst = 'osrm' then
    if p_daten = '{"routes": []}'::jsonb then return p_daten; end if;
    v_t := p_daten #> '{routes,0,distance}';
    if jsonb_typeof(v_t) is distinct from 'number' then return null; end if;
    if (v_t #>> '{}')::numeric < 0 or (v_t #>> '{}')::numeric > 1500000 then return null; end if;
    return jsonb_build_object('routes', jsonb_build_array(jsonb_build_object('distance', v_t)));
  elsif p_dienst = 'photon' then
    if p_daten = '{"features": []}'::jsonb then return p_daten; end if;
    v_t := p_daten #> '{features,0,properties}';
    if upper(coalesce(v_t ->> 'countrycode', '')) <> 'DE' then return null; end if;
    v_lon := p_daten #>> '{features,0,geometry,coordinates,0}';
    v_lat := p_daten #>> '{features,0,geometry,coordinates,1}';
    v_felder := array['countrycode', 'name', 'street', 'housenumber', 'postcode', 'city', 'town', 'village', 'county'];
  elsif p_dienst = 'nominatim' then
    if p_daten in ('[]'::jsonb, '{}'::jsonb) then return p_daten; end if;
    v_t := case when jsonb_typeof(p_daten) = 'array' then p_daten -> 0 else p_daten end;
    if jsonb_typeof(v_t) is distinct from 'object' then return null; end if;
    if v_t ? 'address' and lower(coalesce(v_t #>> '{address,country_code}', '')) <> 'de' then return null; end if;
    v_lat := v_t ->> 'lat';
    v_lon := v_t ->> 'lon';
    v_felder := array['country_code', 'railway', 'public_transport', 'building', 'road', 'pedestrian', 'footway', 'house_number', 'postcode', 'city', 'town', 'village', 'municipality', 'hamlet', 'suburb', 'county'];
  else
    return null;
  end if;
  if v_lat is null or v_lon is null or v_lat !~ '^[0-9]{1,2}(\.[0-9]{1,15})?$' or v_lon !~ '^[0-9]{1,2}(\.[0-9]{1,15})?$' then return null; end if;
  if v_lat::numeric not between 47.2 and 55.1 or v_lon::numeric not between 5.8 and 15.1 then return null; end if;
  select coalesce(jsonb_object_agg(f.k, left(f.w, 200)), '{}'::jsonb) into v_teil
    from (select e.key as k, e.value #>> '{}' as w
            from jsonb_each(case when p_dienst = 'photon' then v_t when jsonb_typeof(v_t -> 'address') = 'object' then v_t -> 'address' else '{}'::jsonb end) e
           where e.key = any (v_felder) and jsonb_typeof(e.value) in ('string', 'number')) f;
  if p_dienst = 'photon' then
    return jsonb_build_object('features', jsonb_build_array(jsonb_build_object(
      'geometry', jsonb_build_object('coordinates', jsonb_build_array(v_lon::numeric, v_lat::numeric)), 'properties', v_teil)));
  end if;
  v_teil := jsonb_strip_nulls(jsonb_build_object('lat', v_lat, 'lon', v_lon, 'name', left(v_t ->> 'name', 200),
    'address', case when v_t ? 'address' then v_teil end));
  return case when jsonb_typeof(p_daten) = 'array' then jsonb_build_array(v_teil) else v_teil end;
end;
$$;

-- → true : gardée ; false : une réponse valable était déjà là
create or replace function public.adressen_merken_1224(p_schluessel text, p_dienst text, p_daten jsonb)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_daten jsonb;
begin
  if not exists (select 1 from public.profiles p where p.id = auth.uid() and p.aktiv is not false and p.role = 'disposition')
     or not coalesce(public.app_state_schreibbar(case when p_dienst = 'osrm' then 'route:x' else 'geo:x' end), false) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_schluessel is null or p_schluessel !~ '^[0-9a-f]{64}$' then raise exception 'Schlüssel ungültig' using errcode = '22023'; end if;
  if p_daten is null or pg_column_size(p_daten) > 8192 then raise exception 'Antwort ungültig' using errcode = '22023'; end if;
  v_daten := public.adressen_form_1224(p_dienst, p_daten);
  if v_daten is null then raise exception 'Antwort ungültig' using errcode = '22023'; end if;
  insert into public.adressen_antwort_1224 as a (schluessel, daten, leer, am)
  values (p_schluessel, v_daten, v_daten in ('[]'::jsonb, '{}'::jsonb, '{"features": []}'::jsonb, '{"routes": []}'::jsonb), now())
  on conflict (schluessel) do update set daten = excluded.daten, leer = excluded.leer, am = excluded.am
   where a.leer and a.am <= now() - interval '30 days';
  return found;
end;
$$;
revoke all on function public.adressen_gemerkt_1224(text) from public, anon;
revoke all on function public.adressen_form_1224(text, jsonb) from public, anon, authenticated;
revoke all on function public.adressen_merken_1224(text, text, jsonb) from public, anon;
grant execute on function public.adressen_gemerkt_1224(text) to authenticated, service_role;
grant execute on function public.adressen_merken_1224(text, text, jsonb) to authenticated, service_role;

-- la classe (werksreset, wache1)
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    delete from public.tabellen_klassen k where k.tabelle in ('adressen_reihe_1224', 'adressen_konto_1224');
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('adressen_antwort_1224', 'betrieb', 'Z5 (24.12) : behaltene Antworten der Kartendienste; enthaelt Orte, bildet sich bei der naechsten Frage neu.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
