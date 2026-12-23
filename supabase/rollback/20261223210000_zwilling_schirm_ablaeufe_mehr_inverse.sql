-- Inverse de 20261223210000_zwilling_schirm_ablaeufe_mehr.sql : les corps de 20261223204000.
create or replace function public.zwilling_schirm_laufend(p_id text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_ketten jsonb;
  v_todos jsonb;
begin
  perform public.zwilling_schirm_konto();
  if not public.app_state_lesbar('state:ketten') or not public.app_state_lesbar('state:koordination') then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  v_todos := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:koordination'), ''), '{"todos":[]}')::jsonb -> 'todos';
  if jsonb_typeof(v_ketten) is distinct from 'array' or jsonb_typeof(v_todos) is distinct from 'array' then raise exception 'Ketten nicht lesbar' using errcode = '22P02'; end if;
  return (
    with t as materialized (
      select e.t, e.o, coalesce(substring(e.t ->> 'id' from '^kette:(funktion_folge:.*):folge_[0-9]+(?::teil_[0-9]+)?$'), substring(e.t ->> 'id' from '^kette:(.*):[^:]+$')) kid,
             substring(e.t ->> 'id' from ':folge_([0-9]+)$') nr, coalesce(e.t ->> 'status', '') in ('erledigt', 'geprueft') fertig
        from jsonb_array_elements(v_todos) with ordinality e(t, o) where jsonb_typeof(e.t) = 'object' and e.t ->> 'id' like 'kette:%'),
    k as materialized (
      select e.d, e.o, e.d ->> 'id' id, coalesce(jsonb_typeof(e.d -> 'abgebrochen'), 'null') = 'null'
             and case when e.d ->> 'kette' = 'funktion_folge' and jsonb_typeof(e.d #> '{kontext,folge,schritte}') = 'array'
                      then exists (select 1 from jsonb_array_elements(e.d #> '{kontext,folge,schritte}') s
                                    where not exists (select 1 from t where t.kid = e.d ->> 'id' and t.nr = s.value ->> 'nr' and t.fertig))
                      when jsonb_typeof(e.d -> 'schritte') = 'array' then exists (select 1 from jsonb_array_elements(e.d -> 'schritte') s where s.value ->> 'stand' is distinct from 'erledigt')
                      else true end offen
        from jsonb_array_elements(v_ketten) with ordinality e(d, o) where jsonb_typeof(e.d) = 'object'),
    w as materialized (
      select k.* from k where case when p_id is null then k.offen when p_id like '%:%' then k.id = p_id
               else k.offen and coalesce(nullif(k.d #>> '{kontext,folge,modell,id}', ''), k.d ->> 'kette') = p_id end
       order by coalesce(k.d ->> 'geaendertAm', k.d ->> 'eroeffnetAm') desc nulls last, k.o limit 400)
    select jsonb_build_object('gesamt', (select count(*) from k), 'offen', (select count(*) from k where k.offen), 'gezeigt', (select count(*) from w),
      'ketten', coalesce((select jsonb_agg(w.d order by w.o) from w), '[]'::jsonb),
      'todos', coalesce((select jsonb_agg(t.t order by t.o) from t where t.kid in (select w.id from w)), '[]'::jsonb)));
end;
$$;

create or replace function public.zwilling_schirm_ablaeufe_lesen(p_id text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_t jsonb := '{}'::jsonb;
  v_n jsonb := '[]'::jsonb;
  v_ab text := case when p_id is not null and position(':' in p_id) = 0 then p_id end;   -- un Ablauf ; sinon une chaîne
begin
  if p_id is not null and p_id !~ '^[A-Za-z0-9_.:|-]{2,200}$' then raise exception 'Ungültige Kennung' using errcode = '22023'; end if;
  begin
    v_t := v_t || jsonb_build_object('laufend', public.zwilling_schirm_laufend(p_id));
  exception when others then
    v_t := v_t || jsonb_build_object('laufend', null); v_n := v_n || public.zwilling_schirm_weil('laufend', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('auftraege', case when p_id is null or v_ab is not null then public.zwilling_schirm_auftraege_je_ablauf(v_ab) else public.zwilling_schirm_auftraege_je_ablauf(split_part(p_id, ':', 2)) end);
  exception when others then
    v_t := v_t || jsonb_build_object('auftraege', null); v_n := v_n || public.zwilling_schirm_weil('auftraege', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('stufen', public.zwilling_ablauf_stufen_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('stufen', null); v_n := v_n || public.zwilling_schirm_weil('stufen', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('netz', public.zwilling_schirm_netz_offen(coalesce(v_ab, nullif(split_part(coalesce(p_id, ''), ':', 2), ''))));
  exception when others then
    v_t := v_t || jsonb_build_object('netz', null); v_n := v_n || public.zwilling_schirm_weil('netz', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('meine', public.netz_schritt_ende_meine());
  exception when others then
    v_t := v_t || jsonb_build_object('meine', null); v_n := v_n || public.zwilling_schirm_weil('meine', sqlstate);
  end;
  return jsonb_build_object('form', 1, 'schirm', 'ablaeufe', 'tag', v_tag, 'gelesen_am', now(),
    'ich', jsonb_build_object('profile', to_jsonb(public.zwilling_konto_profile(ich)), 'leitung', public.zwilling_regler_leitung(ich)),
    'teile', v_t, 'nicht_gelesen', v_n);
end;
$$;

drop function if exists public.zwilling_schirm_funktionen_heute();
