-- =============================================================================
--  20261031099800 · W1-b (Audit 30.10.2026, Befunde 01-B3, 03-H3, 08-B3) —
--  DIE MA-SITZUNG LIEST BESTÄTIGUNGEN, IST-ZEITEN UND UNTERKÜNFTE NUR NOCH
--  FÜR SICH (Nachzug zu r35, 20261029180600 / 20261029180700).
--
--  BEFUND (PGlite, MA-Konto) : state:conf2, state:conf, state:ist und
--  state:unterkunft haben weder eine Zeile in der Lesematrix noch eine
--  « ma »-Projektion → app_state_lesbar endet auf « else true », der MA liest
--  sie GANZ : Status, Ablehnungs- und Vertretungsgründe aller Kollegen (conf2),
--  die Ist-Zeiten aller (ist), Miete, Eigentümer, Zahlungen und alle
--  Belegungen mit Namen (unterkunft).
--
--  WAS DER MA DAVON BRAUCHT (Muster E1/E5 von r35) :
--   · state:conf2 — die eigenen Einträge « <tag>_<name> » ganz. Kollegen, mit
--     denen er an einem Block-Tag arbeitet : nur die Schichten dieses Block-Tags
--     mit {st, ts, v, snap} — das liest die Bestätigungs-Tür (woche.js
--     torBestaetigt), damit LN und Zeiterfassung des Sakra unverändert zählen.
--     Ohne grund, stellvertretend, erfasst_von, quelle, gedeckt. Die übrigen
--     Schichten des Kollegen bleiben als leere Platzhalter « {} » (die Tür
--     unterscheidet « Eintrag mit Schichten » von « ohne », siehe woche.js) ;
--   · state:conf — die eigenen Einträge ; Kollegen am selben Block-Tag : ihr
--     Wert (« <ts>|<quelle> », nur ein Zeitstempel ; die Tür braucht ihn) ;
--   · state:ist — die eigene Schicht ganz ; der Sakra : sein Team am selben
--     Block-Tag ganz (er erfasst dessen Zeiten, Zeiterfassung sicht="sakra") ;
--   · state:unterkunft — nur Häuser mit eigener Belegung, je Haus
--     {id, name, adresse, kontakt, baustelle} und nur die eigenen Belegungen.
--     Keine Miete, kein Eigentümer, keine Notiz, keine Zahlungen.
--  Dispo und viewAsMa : unverändert (nur die MA-Sitzung, wie r35).
--  SCHREIBEN : über app_state_eigen_schreiben (Projektor-Zweig von r35) —
--  einblenden trägt nur den Unterschied ein, verborgene Einträge und Felder
--  bleiben ; trg_15 urteilt danach wie bisher (endet:_{name}, schicht).
--
--  ROLLBACK (sofort, ohne Deploy) :
--    update public.app_state_eigen_spec set spec = spec - 'ma'
--     where grundschluessel in ('state:conf2', 'state:conf', 'state:ist', 'state:unterkunft');
--    delete from public.app_state_eigen_spec
--     where grundschluessel in ('state:conf2', 'state:conf', 'state:ist', 'state:unterkunft') and spec = '{}'::jsonb;
--  Bank : src/__tests__/w4/w1b-ma-projektion-pglite.test.js. Rejouable.
-- =============================================================================

-- conf / conf2 : « <tag>_<name> ». p_v2 : die Tri-State-Karte (Schichten).
create or replace function public.app_state_ma_conf_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text, p_v2 boolean)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tags text[];
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  v_tags := array(select distinct split_part(k, '_', 1) from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1);
  return coalesce((
    with z as (select * from public.app_state_ma_wochen_zellen(p_praefix, v_tags, p_id, p_name)),
         geteilt as (
           select f.tag, public.app_state_ma_namensschluessel(f.name) as nk, f.bi, f.d, f.pi
             from z f
            where not f.eigen
              and exists (select 1 from z m where m.eigen and m.tag = f.tag and m.bi = f.bi and m.d = f.d)),
         eintrag as (
           select e.k, e.v, split_part(e.k, '_', 1) as tag,
                  public.app_state_ma_namensschluessel(substr(e.k, strpos(e.k, '_') + 1)) as nk
             from jsonb_each(p_wert) e(k, v)
            where strpos(e.k, '_') > 1)
    select jsonb_object_agg(x.k, x.v)
      from (select e.k,
                   case when p_name is not null and e.nk = p_name then e.v
                        when not exists (select 1 from geteilt g where g.tag = e.tag and g.nk = e.nk) then null
                        when not p_v2 then e.v
                        when jsonb_typeof(e.v -> 'schichten') = 'object' then
                          jsonb_build_object('schichten', coalesce((
                            select jsonb_object_agg(s.k,
                                     case when exists (select 1 from geteilt g
                                                        where g.tag = e.tag and g.nk = e.nk
                                                          and s.k in (format('b%s:t%s:p%s', g.bi, g.d, g.pi), format('b%s:t%s', g.bi, g.d)))
                                          then public.app_state_ma_nur(s.v, array['st', 'ts', 'v', 'snap'])
                                          else '{}'::jsonb end)
                              from jsonb_each(e.v -> 'schichten') s(k, v)), '{}'::jsonb))
                        else jsonb_build_object('schichten', '{}'::jsonb) end as v
              from eintrag e) x
     where x.v is not null), '{}'::jsonb);
end;
$$;

-- ist : « <tag>_<bi>_<d>_<pi> » — die eigene Schicht ; der Sakra : sein Team am selben Block-Tag, ganz.
create or replace function public.app_state_ma_ist_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tags text[];
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  v_tags := array(select distinct substring(k from '^(.*)_\d+_\d+_\d+$') from jsonb_object_keys(p_wert) k
                   where k ~ '^.*_\d+_\d+_\d+$');
  return coalesce((
    with z as (select * from public.app_state_ma_wochen_zellen(p_praefix, v_tags, p_id, p_name) where eigen)
    select jsonb_object_agg(e.k, e.v)
      from jsonb_each(p_wert) e(k, v)
     where e.k ~ '^.*_\d+_\d+_\d+$'
       and exists (select 1 from z
                    where z.tag = substring(e.k from '^(.*)_\d+_\d+_\d+$')
                      and z.bi = substring(e.k from '_(\d+)_\d+_\d+$')::int
                      and z.d = substring(e.k from '_(\d+)_\d+$')::int
                      and (z.pi = substring(e.k from '_(\d+)$')::int
                           or public.app_state_ma_ist_sakra(z.funktion) or public.app_state_ma_ist_sakra(z.zweit)))), '{}'::jsonb);
end;
$$;

-- unterkunft : { unterkuenfte: [...] } — Häuser mit eigener Belegung, ohne Geld und ohne fremde Namen.
create or replace function public.app_state_ma_unterkunft_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
immutable
as $$
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  return jsonb_build_object('unterkuenfte', coalesce((
    select jsonb_agg(public.app_state_ma_nur(u.e, array['id', 'name', 'adresse', 'kontakt', 'baustelle'])
                     || jsonb_build_object('belegungen', u.eigen) order by u.n)
      from (select h.e, h.n,
                   (select jsonb_agg(b.e order by b.n)
                      from jsonb_array_elements(case when jsonb_typeof(h.e -> 'belegungen') = 'array' then h.e -> 'belegungen' else '[]'::jsonb end)
                           with ordinality b(e, n)
                     where public.app_state_ma_ich(b.e, array['maId'], array['name'], p_id, p_name)) as eigen
              from jsonb_array_elements(case when jsonb_typeof(p_wert -> 'unterkuenfte') = 'array' then p_wert -> 'unterkuenfte' else '[]'::jsonb end)
                   with ordinality h(e, n)
             where jsonb_typeof(h.e) = 'object') u
     where u.eigen is not null), '[]'::jsonb));
end;
$$;

-- Der Verteiler von 180700, um vier Arten erweitert (alle anderen unverändert).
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
    -- W1-b (099800)
    when 'conf2'       then public.app_state_ma_conf_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, true)
    when 'conf'        then public.app_state_ma_conf_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, false)
    when 'ist'         then public.app_state_ma_ist_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'unterkunft'  then public.app_state_ma_unterkunft_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    else null end;
end;
$$;

-- Die Schnellprüfung von 180700 kennt ihre Schlüssel beim Namen : die vier kommen dazu.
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
                                               'state:fahrgemeinschaft_vorschlaege', 'state:fahrgemeinschaft_probleme',
                                               'state:conf2', 'state:conf', 'state:ist', 'state:unterkunft')) then
    return false;
  end if;
  v_spec := public.app_state_eigen_spec_von(v_gk);
  return v_spec is not null and coalesce((v_spec -> 'ma' ->> 'verbergen')::boolean, false)
     and public.app_state_ma_sitzung()
     and exists (select 1 from public.app_state a where a.key = p_key);
end;
$$;

insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:conf2', '{"ma": {"projektor": "conf2", "verbergen": true}}',
   'W1-b 30.10.2026 (01-B3, 03-H3) : MA — eigene Bestaetigungen ; Kollegen am selben Block-Tag nur st/ts/v/snap dieser Schichten, ohne Gruende.'),
  ('state:conf', '{"ma": {"projektor": "conf", "verbergen": true}}',
   'W1-b 30.10.2026 (01-B3, 03-H3) : MA — eigene Wochen-Bestaetigung ; Kollegen am selben Block-Tag (Zeitstempel fuer die Tuer).'),
  ('state:ist', '{"ma": {"projektor": "ist", "verbergen": true}}',
   'W1-b 30.10.2026 (01-B3, 03-H3) : MA — die eigene Schicht ; Sakra : sein Team am selben Block-Tag.'),
  ('state:unterkunft', '{"ma": {"projektor": "unterkunft", "verbergen": true}}',
   'W1-b 30.10.2026 (08-B3) : MA — Haeuser mit eigener Belegung, {id, name, adresse, kontakt, baustelle}, nur eigene Belegungen.')
on conflict (grundschluessel) do update
  set spec = (public.app_state_eigen_spec.spec - 'ma') || excluded.spec, notiz = excluded.notiz;

revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_verborgen(text) from public, anon, authenticated;
revoke all on function public.app_state_ma_conf_sicht(text, jsonb, text, text, boolean) from public, anon, authenticated;
revoke all on function public.app_state_ma_ist_sicht(text, jsonb, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_unterkunft_sicht(jsonb, text, text) from public, anon;
