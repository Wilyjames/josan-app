-- =============================================================================
-- r363.8 · DATENSCHUTZ (Deploy-Befund Staging 01.11. ~00:58Z) — DIE MA-SITZUNG
-- LIEST state:dokumente NICHT MEHR GANZ. Schalter `e16_01`, Standard AUS.
-- =============================================================================
-- MANIFEST
--   Schalter  public.app_state_c15_schalter, Zeile 'e16_01' (Standard AUS ;
--             die Tafel und c15_tuer_zu wie 20261031160100, rejouierbar).
--   Wer       app_state_ma_sitzung() : eine Sitzung, deren Rollen in
--             role_permissions KEIN Recht tragen (r35/E16, aus der Matrix
--             gelesen, keine Rolle beim Namen). Jede Rolle mit einem Recht
--             (Büro, LN-Manager, Dispo …) liest wie heute.
--   Lesen     app_state_ma_verborgen (von jeder Fassung des MA-Urteils
--             zuerst gefragt) : EIN + MA-Sitzung + state:dokumente (auch
--             demo:) → true, also verborgen. Damit verweigern die Zeile (RLS
--             app_state_lesen) und jede Tür, die app_state_lesbar fragt.
--             app_state_ma_lese_urteil selbst : NICHT berührt.
--   Türen     dokumente_wahlkoepfe_lesen(), dokumente_ketten_lesen(text[])
--             (SECURITY INVOKER) : UNVERÄNDERT ; bei EIN gibt die Zeile der
--             MA-Sitzung NULL (wie jede verborgene Zeile).
--             NEU dokumente_ma_koepfe_lesen() : die Köpfe der Ketten, die die
--             Person betreffen (nur EIN + MA-Sitzung, sonst NULL).
--             NEU dokumente_ketten_der_ids(text[]) : die Ketten, die eine der
--             Fiches enthalten (Warteschlange `synchronisieren`, Türen,
--             Katalog über die Wurzel-Ids). Wache : app_state_lesbar (wie die
--             Policy) → jede genannte Kette ; EIN + MA-Sitzung → nur ihre ;
--             sonst NULL.
--             NEU dokument_ma_setzen(text, text, bigint) : nur EIN +
--             MA-Sitzung, nur eine bestehende Fiche einer Kette der Person ;
--             ruft dokument_setzen (Text, CAS, Spiegel, MA-Wache trg_16
--             unverändert — die Wache urteilt über die JWT-Claims, nicht über
--             den Datenbank-Benutzer).
--   Rechte    role_permissions, Policies, GRANTs an Tabellen : NICHT berührt.
--   Daten     keine.
--
-- DIE REGEL « betrifft die Person » (Obermenge der Client-Regel
-- maKatalog.maRelevanteWurzeln, nie weniger für Kästen mit Schicht) :
-- eine Kette betrifft die Person, wenn EINE ihrer Fiches
--   · baustelle = '<wochentag>|<block>' trägt und die Person in
--     plan:week:<wochentag>, Block <block>, eine Zelle hat ; oder
--   · ohne Tagesauswahl (zeitraum.tage) mit Zeitraum {von, bis} ist (LN « je
--     Baustelle ») und die Person in einer Woche mit Montag in
--     [von − 6 Tage, bis] eine Zelle hat (die Grappe über mehrere Wochen).
-- Erkannt wird die Person wie in r35 (app_state_ma_akte : maId, sonst Name).
--
-- VOR DEM UMLEGEN (Client r3638 dokumente-ma-lesen ausgerollt) : MA-Katalog
-- (maKatalog : wahlkoepfe NULL → dokumente_ma_koepfe_lesen + ketten_der_ids),
-- Warteschlange, Türen (ablage.js) und einDokument (dokument_lesen /
-- dokument_kette_lesen antworten der MA-Sitzung « verweigert » → Kette über
-- dokumente_ketten_der_ids) lesen dann über diese Türen.
--
-- Rejouable : create if not exists, on conflict do nothing, create or replace.
-- Banc : src/__tests__/r3638/dokumente-ma-lesen-pglite.test.js
--
-- ROLLBACK :
--   update public.app_state_c15_schalter set scharf = false where tuer = 'e16_01';
--   (app_state_ma_verborgen in der Fassung 20261031127000 wiederherstellen ;
--    die neuen Funktionen dürfen bleiben, sie antworten bei AUS NULL bzw. wie
--    die Zeile.)
-- =============================================================================

create table if not exists public.app_state_c15_schalter (
  tuer   text primary key check (tuer ~ '^e[0-9]{2}(_[0-9]{2})?$'),
  scharf boolean not null default false,
  notiz  text
);
alter table public.app_state_c15_schalter enable row level security;
revoke all on public.app_state_c15_schalter from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_c15_schalter', 'system',
   'B-07 K1E-03 C15 (31.10.2026) : die Scharf-Schalter der neun Server-Tueren, eine Zeile je Tuer, Standard AUS. '
   'Ein Systemzustand wie app_state_c12_schalter, nie von einer Werksreset geloescht : entschaerfen ist eine Geste, keine Reinigung.',
   null)
on conflict (tabelle) do nothing;

create or replace function public.c15_tuer_zu(p_tuer text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select s.scharf from public.app_state_c15_schalter s where s.tuer = p_tuer), false);
$$;
revoke all on function public.c15_tuer_zu(text) from public, anon;
grant execute on function public.c15_tuer_zu(text) to authenticated, service_role;

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e16_01', false, 'r363.8 Datenschutz : MA liest state:dokumente nicht mehr ganz (nur die eigenen Ketten ueber die Tueren). Standard AUS. Vor EIN: Client r3638 dokumente-ma-lesen ausgerollt.')
on conflict (tuer) do nothing;

-- Die eingeschränkte Sitzung : Schalter EIN und MA-Sitzung (aus role_permissions).
-- plpgsql : der Schalter zuerst (AUS = keine Rollenprüfung, kein Mehraufwand ; EXT-13 : ma_sitzung kostet).
create or replace function public.dokumente_ma_eingeschraenkt()
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.c15_tuer_zu('e16_01') then return false; end if;
  return public.app_state_ma_sitzung();
end;
$$;
revoke all on function public.dokumente_ma_eingeschraenkt() from public, anon;
grant execute on function public.dokumente_ma_eingeschraenkt() to authenticated, service_role;

-- Die Zellen der Person : (Wochentag, Montag, Block), aus plan:week:* (wie r35).
create or replace function public.dokumente_ma_kaesten(p_demo boolean)
returns table (tag text, montag date, bi int)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_akte record;
  v_pf   text := case when coalesce(p_demo, false) then 'demo:plan:week:' else 'plan:week:' end;
begin
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  if v_akte.ma_id is null and v_akte.ma_name is null then return; end if;
  return query
    select distinct substr(w.key, length(v_pf) + 1),
           (case when (w.v ->> 'monday') ~ '^\d{4}-\d{2}-\d{2}' then left(w.v ->> 'monday', 10)::date end),
           z.bi
      from (select a.key, case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb end as v
              from public.app_state a
             where left(a.key, length(v_pf)) = v_pf and a.value is not null) w
     cross join lateral public.app_state_ma_woche_zellen(w.v) z
     where w.v is not null
       and ((v_akte.ma_id is not null and z.maid = v_akte.ma_id)
         or (v_akte.ma_name is not null and public.app_state_ma_namensschluessel(z.name) = v_akte.ma_name));
end;
$$;
revoke all on function public.dokumente_ma_kaesten(boolean) from public, anon, authenticated;

-- Die Wurzeln der Ketten, die die Person betreffen (Regel im Kopf).
create or replace function public.dokumente_ma_wurzeln(p_liste jsonb, p_demo boolean)
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_out text[];
begin
  if jsonb_typeof(p_liste) is distinct from 'array' then return '{}'::text[]; end if;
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
                          and k.montag between (d.x #>> '{zeitraum,von}')::date - 6 and (d.x #>> '{zeitraum,bis}')::date)));
  return v_out;
end;
$$;
revoke all on function public.dokumente_ma_wurzeln(jsonb, boolean) from public, anon, authenticated;

-- Die Sperre sitzt in app_state_ma_verborgen (Fassung 20261031127000 wörtlich,
-- davor EIN Zweig) : JEDE Fassung von app_state_ma_lese_urteil (r35, E16,
-- 20261101568000 LN-Rückgabe …) fragt sie zuerst (« verborgen → false »). So
-- bleibt app_state_ma_lese_urteil unberührt — keine Kollision mit den Türen,
-- die es neu fassen. Schalter AUS : der neue Zweig antwortet nicht (false →
-- weiter wie bisher).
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
  if v_gk = 'state:dokumente' then
    return public.dokumente_ma_eingeschraenkt();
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

-- dokumente_wahlkoepfe_lesen / dokumente_ketten_lesen (20261029160620, SECURITY
-- INVOKER) bleiben UNVERÄNDERT : wer die Zeile liest, liest dort wie heute ; bei
-- EIN gibt die Zeile der MA-Sitzung NULL. Für sie zwei neue Türen :

-- NEU : die Köpfe der eigenen Ketten (eingeschränkte MA-Sitzung) ; sonst NULL.
create or replace function public.dokumente_ma_koepfe_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_liste  jsonb;
  v_ver    bigint;
  v_am     timestamptz;
  v_wurzel text[];
begin
  if not public.dokumente_ma_eingeschraenkt() then return null; end if;
  select a.value::jsonb, a.version, a.updated_at into v_liste, v_ver, v_am
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  v_wurzel := public.dokumente_ma_wurzeln(v_liste, false);
  return jsonb_build_object(
    'liste', case when jsonb_typeof(v_liste) <> 'array' then '[]'::jsonb else coalesce((
      select jsonb_agg((select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb)
                          from jsonb_each(d.dok) f
                         where f.key in ('id', 'wurzel', 'version', 'zustand', 'vorlage', 'baustelle', 'anr', 'zeitraum'))
                       order by d.n)
        from jsonb_array_elements(v_liste) with ordinality d(dok, n)
       where jsonb_typeof(d.dok) = 'object'
         and coalesce(nullif(d.dok ->> 'wurzel', ''), d.dok ->> 'id') = any (v_wurzel)), '[]'::jsonb) end,
    'version', v_ver,
    'am', v_am);
end;
$$;

-- NEU : die vollständigen Ketten, die eine der Fiches enthalten (Warteschlange,
-- Türen, Katalog der MA-Sitzung über ihre Wurzel-Ids). Wache : wer die Zeile
-- liest (app_state_lesbar, wie die Policy), bekommt jede genannte Kette ; die
-- eingeschränkte MA-Sitzung nur ihre ; sonst NULL.
create or replace function public.dokumente_ketten_der_ids(p_ids text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_ganz   boolean := public.app_state_lesbar('state:dokumente');
  v_liste  jsonb;
  v_ver    bigint;
  v_am     timestamptz;
  v_wurzel text[];
begin
  if not v_ganz and not public.dokumente_ma_eingeschraenkt() then return null; end if;
  select a.value::jsonb, a.version, a.updated_at into v_liste, v_ver, v_am
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if jsonb_typeof(v_liste) <> 'array' then
    return jsonb_build_object('liste', '[]'::jsonb, 'version', v_ver, 'am', v_am);
  end if;
  select coalesce(array_agg(distinct coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id')), '{}'::text[]) into v_wurzel
    from jsonb_array_elements(v_liste) d(x)
   where jsonb_typeof(d.x) = 'object' and d.x ->> 'id' = any (coalesce(p_ids, '{}'::text[]));
  if not v_ganz then
    select coalesce(array_agg(w), '{}'::text[]) into v_wurzel
      from unnest(v_wurzel) w where w = any (public.dokumente_ma_wurzeln(v_liste, false));
  end if;
  return jsonb_build_object(
    'liste', coalesce((
      select jsonb_agg(d.dok order by d.n)
        from jsonb_array_elements(v_liste) with ordinality d(dok, n)
       where jsonb_typeof(d.dok) = 'object'
         and coalesce(nullif(d.dok ->> 'wurzel', ''), d.dok ->> 'id') = any (v_wurzel)), '[]'::jsonb),
    'version', v_ver,
    'am', v_am);
end;
$$;

-- NEU : die Schreib-Tür der eingeschränkten MA-Sitzung (eine Fiche ihrer Ketten).
create or replace function public.dokument_ma_setzen(p_key text, p_dok text, p_version bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_id    text;
  v_liste jsonb;
  v_w     text;
begin
  if p_key is distinct from 'state:dokumente' then
    raise exception 'dokument_ma_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  if not public.dokumente_ma_eingeschraenkt() then
    raise exception 'dokument_ma_setzen : nur fuer die eingeschraenkte MA-Sitzung' using errcode = '42501';
  end if;
  begin v_id := (p_dok::jsonb) ->> 'id'; exception when others then v_id := null; end;
  if coalesce(v_id, '') = '' then
    raise exception 'dokument_ma_setzen : document sans id' using errcode = '22023';
  end if;
  select a.value::jsonb into v_liste from public.app_state a where a.key = p_key and a.value is not null;
  select coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id') into v_w
    from jsonb_array_elements(case when jsonb_typeof(v_liste) = 'array' then v_liste else '[]'::jsonb end) d(x)
   where jsonb_typeof(d.x) = 'object' and d.x ->> 'id' = v_id limit 1;
  if v_w is null or not (v_w = any (public.dokumente_ma_wurzeln(v_liste, false))) then
    return jsonb_build_object('ok', false, 'grund', 'nicht_zugewiesen');
  end if;
  return public.dokument_setzen(p_key, p_dok, p_version);
end;
$$;

revoke all on function public.dokumente_ma_koepfe_lesen() from public, anon;
grant execute on function public.dokumente_ma_koepfe_lesen() to authenticated, service_role;
revoke all on function public.dokumente_ketten_der_ids(text[]) from public, anon;
grant execute on function public.dokumente_ketten_der_ids(text[]) to authenticated, service_role;
revoke all on function public.dokument_ma_setzen(text, text, bigint) from public, anon;
grant execute on function public.dokument_ma_setzen(text, text, bigint) to authenticated, service_role;
comment on function public.dokumente_ma_koepfe_lesen() is
  'r363.8 : die Wahlkoepfe (id/wurzel/version/zustand/vorlage/baustelle/anr/zeitraum) der Ketten der eingeschraenkten MA-Sitzung (e16_01) ; sonst NULL.';
comment on function public.dokumente_ketten_der_ids(text[]) is
  'r363.8 : die vollstaendigen Ketten, die eine der Fiches enthalten (Warteschlange synchronisieren). Wache : app_state_lesbar ganz, eingeschraenkte MA-Sitzung (e16_01) nur ihre Ketten, sonst NULL.';
comment on function public.dokument_ma_setzen(text, text, bigint) is
  'r363.8 : dokument_setzen fuer die eingeschraenkte MA-Sitzung (e16_01), nur eine bestehende Fiche einer ihrer Ketten ; MA-Wache unveraendert.';
