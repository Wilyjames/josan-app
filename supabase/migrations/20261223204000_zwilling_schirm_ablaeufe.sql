-- =============================================================================
-- 20261223204000 · Z5-SERVER (23.12.2026, compte 4) — « ABLÄUFE » EN UNE LECTURE : zwilling_schirm_ablaeufe_lesen(p_id)
-- « laufend » rend les chaînes en cours et LEURS tâches telles qu'elles sont rangées : l'écran les donne au juge de l'app (folgeLage, dossiersLesen), le même que le
-- Planspiel : même étape « jetzt », même blocage. Le serveur ne recalcule rien. Remplace pour l'écran neuf : la lecture entière de state:ketten et state:koordination,
-- zwilling_ablauf_stufen_lesen, zwilling_auftraege_lesen, netz_schritt_ende_meine. netz_zwilling_verlauf (1,5 MB, 4 s) n'est plus demandé : « netz » en donne le compte par étape.
-- p_id = une chaîne (« funktion_folge:… ») ou un Ablauf (« d1_app_… ») : le détail seul, avec ses ordres. Droit de lire les chaînes : app_state_lesbar, la RLS d'aujourd'hui.
-- Une partie qui ne se lit pas vaut null et son motif est dans « nicht_gelesen » ; jamais un faux 0. Chaque partie garde la garde d'aujourd'hui.
-- Clé zwilling:nach_planspiel_1223 (AUS : 55000). STABLE, rien n'est écrit. Prérequis : 20261223200000. ÉCRITE SEULEMENT : COORD2 seul pose.
-- RETOUR : supabase/rollback/20261223204000_zwilling_schirm_ablaeufe_inverse.sql · BANC : src/__tests__/zwilling-schirm-1223/zwilling-schirm-1223-pglite.test.js
-- =============================================================================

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
revoke all on function public.zwilling_schirm_laufend(text) from public, anon;
grant execute on function public.zwilling_schirm_laufend(text) to authenticated, service_role;

-- les ordres du Zwilling par Ablauf (garde de zwilling_auftraege_lesen), sous l'id des modèles (zwilling_schirm_ablauf_id : un ordre porte celui du code) ; avec p_ablauf : ses 50 dernières lignes
create or replace function public.zwilling_schirm_auftraege_je_ablauf(p_ablauf text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_von timestamptz := ((now() at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin';
begin
  perform public.zwilling_schirm_konto();
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if p_ablauf is not null then
    return coalesce((select jsonb_agg(public.vernetzung_auftrag_zeile(a) order by a.erstellt_am desc, a.id) from (select * from public.zwilling_auftraege x
             where x.ablauf in (select d.a from (select distinct z.ablauf a from public.zwilling_auftraege z) d where public.zwilling_schirm_ablauf_id(d.a) = public.zwilling_schirm_ablauf_id(p_ablauf)) and not public.zwilling_schirm_lohn(x.ablauf) order by x.erstellt_am desc, x.id limit 50) a), '[]'::jsonb);
  end if;
  return coalesce((select jsonb_object_agg(y.id, jsonb_build_object('offen', y.offen, 'heute', y.heute, 'fehler', y.fehler, 'letzte_am', y.letzte)) from (
    select public.zwilling_schirm_ablauf_id(x.ablauf) id, sum(x.offen) offen, sum(x.heute) heute, sum(x.fehler) fehler, max(x.letzte) letzte from (
    select a.ablauf, count(*) filter (where a.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'faellig', 'fehler')) offen, count(*) filter (where a.status = 'fehler') fehler,
           count(*) filter (where a.status = 'ausgefuehrt' and a.ausgefuehrt_am >= v_von) heute, max(greatest(a.erstellt_am, a.ausgefuehrt_am)) letzte
      from public.zwilling_auftraege a where a.ablauf is not null and not public.zwilling_schirm_lohn(a.ablauf) group by 1) x group by 1) y), '{}'::jsonb);
end;
$$;
revoke all on function public.zwilling_schirm_auftraege_je_ablauf(text) from public, anon;
grant execute on function public.zwilling_schirm_auftraege_je_ablauf(text) to authenticated, service_role;

-- les étapes ouvertes que le moteur suit, comptées par étape (garde de netz_zwilling_verlauf : la direction)
create or replace function public.zwilling_schirm_netz_offen(p_ablauf text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
begin
  perform public.zwilling_schirm_konto();
  perform public.netz_motor_leitung();
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.ueberfaellig desc, x.offen desc, x.ablauf_id, x.nr) from (
    select v.ablauf_id, v.nr, count(*) offen, count(*) filter (where v.frist < v_tag) ueberfaellig, count(*) filter (where v.traeger is null) ohne_traeger, min(v.eroeffnet_am) seit, min(v.frist) frist
      from public.netz_motor_vorgaenge v where v.stand = 'offen' and (p_ablauf is null or v.ablauf_id = p_ablauf) group by 1, 2) x), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_schirm_netz_offen(text) from public, anon;
grant execute on function public.zwilling_schirm_netz_offen(text) to authenticated, service_role;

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
revoke all on function public.zwilling_schirm_ablaeufe_lesen(text) from public, anon;
grant execute on function public.zwilling_schirm_ablaeufe_lesen(text) to authenticated, service_role;

create index if not exists zwilling_auftraege_ablauf_1223_idx on public.zwilling_auftraege (ablauf, erstellt_am desc);
