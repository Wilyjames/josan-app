-- =============================================================================
-- 20261223210000 · ZWILLING NEU (Z5-SERVER, compte 4, 23.12.2026) — trois champs de plus pour la page des Abläufe (demandés par Z4).
--   laufend.fertig_heute : { ketten, todos }, les chaînes finies aujourd'hui (jour de Berlin), à part ; gesamt, offen et gezeigt ne changent pas ;
--   dossier_modell : netz_dossier_profil_lesen telle quelle (sa clé et sa garde) ;
--   funktionen : [{ id, ohne_traeger, ohne_vertretung }] pour AUJOURD'HUI seulement, la règle et la garde de netz_zwilling_verlauf (direction).
-- Aucun droit changé, STABLE. Inverse : supabase/rollback/20261223210000_zwilling_schirm_ablaeufe_mehr_inverse.sql
-- =============================================================================
create or replace function public.zwilling_schirm_funktionen_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tag date := public.tagesbericht_heute();
begin
  perform public.zwilling_schirm_konto();
  perform public.netz_motor_leitung();
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Verlauf für den Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'ohne_traeger', case when x.tr is null then jsonb_build_array(v_tag) else '[]'::jsonb end,
      'ohne_vertretung', case when exists (select 1 from public.tagesbericht_zuordnungen z
               where z.funktion_id = x.id and z.art = 'vertretung' and z.archiviert_am is null and z.gueltig_ab <= v_tag and (z.gueltig_bis is null or z.gueltig_bis >= v_tag)
                 and z.profil_id is distinct from x.tr and not public.tagesbericht_abwesend_am(z.profil_id, v_tag)
                 and not exists (select 1 from public.tagesbericht_absagen a where a.funktion_id = x.id and a.profil_id = z.profil_id and a.datum = v_tag and a.archiviert_am is null))
             then '[]'::jsonb else jsonb_build_array(v_tag) end) order by x.id)
    from (select f.id, nullif(public.netz_motor_traeger(f.id, v_tag) ->> 'traeger', '')::uuid tr from public.tagesbericht_funktionen f where f.archiviert_am is null offset 0) x), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_schirm_funktionen_heute() from public, anon, authenticated;
grant execute on function public.zwilling_schirm_funktionen_heute() to service_role;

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
             substring(e.t ->> 'id' from ':folge_([0-9]+)$') nr, coalesce(e.t ->> 'status', '') in ('erledigt', 'geprueft') fertig,
             case when e.t ->> 'erledigtAm' ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}' then e.t ->> 'erledigtAm' end am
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
       order by coalesce(k.d ->> 'geaendertAm', k.d ->> 'eroeffnetAm') desc nulls last, k.o limit 400),
    -- finie aujourd'hui : toutes les étapes faites, la dernière aujourd'hui à Berlin (la règle de zwillingNeu/ablaeufe/sicht.js)
    f as materialized (
      select k.d, k.o, k.id from k where p_id is null and not k.offen and k.d ->> 'kette' = 'funktion_folge' and coalesce(jsonb_typeof(k.d -> 'abgebrochen'), 'null') = 'null'
         and jsonb_typeof(k.d #> '{kontext,folge,schritte}') = 'array' and jsonb_array_length(k.d #> '{kontext,folge,schritte}') > 0
         and (select (max(t.am::timestamptz) at time zone 'Europe/Berlin')::date from t where t.kid = k.id) = (now() at time zone 'Europe/Berlin')::date)
    select jsonb_build_object('gesamt', (select count(*) from k), 'offen', (select count(*) from k where k.offen), 'gezeigt', (select count(*) from w),
      'ketten', coalesce((select jsonb_agg(w.d order by w.o) from w), '[]'::jsonb),
      'todos', coalesce((select jsonb_agg(t.t order by t.o) from t where t.kid in (select w.id from w)), '[]'::jsonb),
      'fertig_heute', jsonb_build_object('ketten', coalesce((select jsonb_agg(f.d order by f.o) from f), '[]'::jsonb),
        'todos', coalesce((select jsonb_agg(t.t order by t.o) from t where t.kid in (select f.id from f)), '[]'::jsonb))));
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
  begin
    v_t := v_t || jsonb_build_object('dossier_modell', public.netz_dossier_profil_lesen(case when v_ab is null then p_id end));
  exception when others then
    v_t := v_t || jsonb_build_object('dossier_modell', null); v_n := v_n || public.zwilling_schirm_weil('dossier_modell', sqlstate);
  end;
  begin
    v_t := v_t || jsonb_build_object('funktionen', public.zwilling_schirm_funktionen_heute());
  exception when others then
    v_t := v_t || jsonb_build_object('funktionen', null); v_n := v_n || public.zwilling_schirm_weil('funktionen', sqlstate);
  end;
  return jsonb_build_object('form', 1, 'schirm', 'ablaeufe', 'tag', v_tag, 'gelesen_am', now(),
    'ich', jsonb_build_object('profile', to_jsonb(public.zwilling_konto_profile(ich)), 'leitung', public.zwilling_regler_leitung(ich)),
    'teile', v_t, 'nicht_gelesen', v_n);
end;
$$;
