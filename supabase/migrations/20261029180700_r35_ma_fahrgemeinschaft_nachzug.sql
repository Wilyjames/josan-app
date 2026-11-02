-- ============================================================
-- Umbenannt 28.10.2026 (Zug 3.5, Koordination) : vorher 20261029180100 — mitverschoben, damit sie weiter NACH 180600 (vorher 180000) läuft, deren Funktionen sie erneuert.
--  r35 (27.10.2026) — NACHZUG : DIE DREI SCHWESTERSCHLÜSSEL DER
--  FAHRGEMEINSCHAFT (Koordination, Punkt 3 nach 20261029180600).
--
--  Gemessen (PGlite, MA-Konto ohne role_permissions) : state:fahrgemeinschaft,
--  state:fahrgemeinschaft_vorschlaege und state:fahrgemeinschaft_probleme
--  lagen dem MA GANZ vor — Fahrer- und Mitfahrernamen, Abfahrtsorte
--  (Wohnadressen), Problemtexte anderer MA mit deren Namen.
--
--  Was der MA davon braucht (App.jsx#MaFahrgemeinschaftPanel liest
--  state:fahrgemeinschaften, schon seit 180600 projiziert) :
--   · state:fahrgemeinschaft        — die eigenen Fahrten (Fahrer oder
--                                     Mitfahrer), ganz ; fremde : nichts ;
--   · state:fahrgemeinschaft_vorschlaege — nichts (ungeprüfte Rechenergebnisse,
--                                     Regel 2 : kein Vorschlag ist eine
--                                     Bestätigung ; kein MA-Schirm liest sie) ;
--   · state:fahrgemeinschaft_probleme — die selbst gemeldeten (von = sein Name :
--                                     dieselbe Regel wie trg_15, 035900) ; das
--                                     Melden hängt an (einblenden : die
--                                     verborgenen Einträge bleiben).
--  Dispo und viewAsMa : unverändert (nur die MA-Sitzung, wie 180600).
--  Dazu : app_state_lesbar spricht in der MA-Stufe nur mit Urteil (Siegel ③).
--  Rejouable : create or replace, on conflict.
-- ============================================================

create or replace function public.app_state_ma_fahrt_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
immutable
as $$
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  return jsonb_build_object('fahrten', coalesce((select jsonb_agg(f.e order by f.n)
           from jsonb_array_elements(case when jsonb_typeof(p_wert -> 'fahrten') = 'array' then p_wert -> 'fahrten' else '[]'::jsonb end)
                with ordinality f(e, n)
          where public.app_state_ma_ich(f.e, array['fahrerId'], array['fahrerName'], p_id, p_name)
             or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(f.e -> 'mitfahrer') = 'array'
                                                                then f.e -> 'mitfahrer' else '[]'::jsonb end) m
                         where public.app_state_ma_ich(m, array['maId'], array['name'], p_id, p_name))), '[]'::jsonb));
end;
$$;

create or replace function public.app_state_ma_fg_probleme_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
immutable
as $$
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  return jsonb_build_object('probleme', coalesce((select jsonb_agg(f.e order by f.n)
           from jsonb_array_elements(case when jsonb_typeof(p_wert -> 'probleme') = 'array' then p_wert -> 'probleme' else '[]'::jsonb end)
                with ordinality f(e, n)
          where public.app_state_ma_ich(f.e, null, array['von'], p_id, p_name)), '[]'::jsonb));
end;
$$;

-- Der Verteiler von 180600, um drei Arten erweitert (alle anderen unverändert).
create or replace function public.app_state_ma_projektion(p_art text, p_key text, p_wert jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_akte record;
  v_pf   text := case when p_key like 'demo:%' then 'demo:' else '' end;
begin
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  return case p_art
    when 'plan_woche'  then public.app_state_ma_plan_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'msgs'        then case when jsonb_typeof(p_wert) = 'array'
                                 then coalesce((select jsonb_agg(m.e order by m.n) from jsonb_array_elements(p_wert) with ordinality m(e, n)
                                                 where public.app_state_ma_ich(m.e, array['maId'], null, v_akte.ma_id, v_akte.ma_name)), '[]'::jsonb)
                                 else p_wert end
    when 'anwesen'     then public.app_state_ma_schicht_karte(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, array['st', 'grund'])
    when 'psaq'        then public.app_state_ma_schicht_karte(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, null)
    when 'ln'          then public.app_state_ma_ln_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'antraege'    then public.app_state_ma_antraege_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'stammdaten'  then public.app_state_ma_stammdaten_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'material'    then public.app_state_ma_material_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fahrgem'     then public.app_state_ma_fahrgem_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fahrt'       then public.app_state_ma_fahrt_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fg_vorschlaege' then case when jsonb_typeof(p_wert) = 'object'
                                    then jsonb_build_object('vorschlaege', '[]'::jsonb) else p_wert end
    when 'fg_probleme' then public.app_state_ma_fg_probleme_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    else null end;
end;
$$;

-- Die Schnellprüfung von 180600 kennt ihre Schlüssel beim Namen : die drei kommen dazu.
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
  if v_gk like 'chat:konv:%' then
    return public.app_state_ma_sitzung()
       and exists (select 1 from public.app_state a where a.key = p_key)
       and not public.app_state_ma_konv_beteiligt(case when p_key like 'demo:%' then 'demo:' else '' end,
                                                  substr(v_gk, length('chat:konv:') + 1));
  end if;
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

-- ------------------------------------------------------------
-- Siegel (agenten-migrationen-drei-entscheidungen ③) : jede Stufe nach den
-- vier Schlössern spricht nur mit einem Urteil (« is not null ») ; der
-- trockene Refus von 180600 (« then false ») wird ein Urteil, das sonst
-- schweigt. Gleiches Ergebnis : verborgen → false, sonst weiter.
-- ------------------------------------------------------------
create or replace function public.app_state_ma_lese_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_ma_verborgen(p_key) then false end;
$$;

create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_grundschluessel(p_key) = 'state:lohnsaetze'
                   then public.authorize('lohnsatz.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_grundschluessel(p_key) = 'state:lohnkosten'
                   then public.authorize('lohn.select') or public.authorize('personalkosten.select')
              when public.app_state_ist_lohn(p_key)
                   then public.authorize('lohn.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              -- r35 : die MA-Sitzung liest ihre Projektion (app_state_eigen_lesen).
              when public.app_state_ma_lese_urteil(p_key) is not null
                   then public.app_state_ma_lese_urteil(p_key)
              when public.app_state_lese_urteil(p_key) is not null
                   then public.app_state_lese_urteil(p_key)
              else true end;
$$;

insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:fahrgemeinschaft', '{"ma": {"projektor": "fahrt", "verbergen": true}}',
   'r35 27.10.2026 (Nachzug) : MA — die eigenen Fahrten (Fahrer oder Mitfahrer) ; fremde nicht.'),
  ('state:fahrgemeinschaft_vorschlaege', '{"ma": {"projektor": "fg_vorschlaege", "verbergen": true}}',
   'r35 27.10.2026 (Nachzug) : MA — nichts (ungeprüfte Vorschläge, kein MA-Schirm).'),
  ('state:fahrgemeinschaft_probleme', '{"ma": {"projektor": "fg_probleme", "verbergen": true}}',
   'r35 27.10.2026 (Nachzug) : MA — die selbst gemeldeten Probleme (von) ; Melden hängt an.')
on conflict (grundschluessel) do update
  set spec = (public.app_state_eigen_spec.spec - 'ma') || excluded.spec, notiz = excluded.notiz;

revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_verborgen(text) from public, anon, authenticated;
revoke all on function public.app_state_ma_lese_urteil(text) from public, anon, authenticated;
revoke all on function public.app_state_ma_fahrt_sicht(jsonb, text, text) from public, anon;
revoke all on function public.app_state_ma_fg_probleme_sicht(jsonb, text, text) from public, anon;
