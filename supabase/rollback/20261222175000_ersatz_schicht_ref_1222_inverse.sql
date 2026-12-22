-- =============================================================================
-- INVERSE de 20261222175000_ersatz_schicht_ref_1222 (C2-SIM-KERN, 22.12.2026) : zwilling_ersatz_fuer_fakt reprend le corps de
-- 20261213640300 à l'octet (droits compris) ; les deux aides neuves sont retirées. Aucune donnée touchée. Idempotent.
-- Plus simple : laisser la migration et remettre read_from["fix:ersatz_schicht_ref_1222"] à « aus » (effet immédiat).
-- =============================================================================

create or replace function public.zwilling_ersatz_fuer_fakt(p_fakt text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_f    public.zwilling_fakten%rowtype;
  v_tag  date;
  v_wt   text;
  v_roh  text;
  v_w    jsonb;
  v_mon  date;
  v_d    int;
  v_b    record;
  v_r    record;
begin
  perform public.zwilling_leitstand_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if coalesce(p_fakt, '') = '' or char_length(p_fakt) > 200 then raise exception 'Ungültige Angabe' using errcode = '22023'; end if;
  select * into v_f from public.zwilling_fakten where id = p_fakt;
  if not found or v_f.regel is distinct from 'ausfall' or v_f.objekt_art is distinct from 'schicht' then
    return jsonb_build_object('grund', 'kein_ausfall', 'optionen', '[]'::jsonb);
  end if;
  v_tag := coalesce(v_f.frist, case when coalesce(v_f.daten ->> 'tag', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then (v_f.daten ->> 'tag')::date end);
  if v_tag is null then return jsonb_build_object('grund', 'zelle_unbekannt', 'optionen', '[]'::jsonb); end if;
  -- les semaines candidates : plan:index ∪ plan_wochen (lundi dans les 7 jours) ; chacune par sa copie plan:week:<tag>
  for v_wt in
    select distinct x from (
      select x #>> '{}' as x from jsonb_array_elements(
        case when (select jsonb_typeof(public.zwilling_q6_json(s.value)) from public.app_state s where s.key = 'plan:index') = 'array'
             then (select public.zwilling_q6_json(s.value) from public.app_state s where s.key = 'plan:index') else '[]'::jsonb end) x
       where jsonb_typeof(x) in ('string', 'number')
      union all
      select pw.tag from public.plan_wochen pw where pw.deleted_at is null and pw.monday between v_tag - 6 and v_tag) q
    where x is not null
  loop
    select s.value into v_roh from public.app_state s where s.key = 'plan:week:' || v_wt;
    continue when v_roh is null;
    v_mon := public._uk_js_berlin_tag(substring(v_roh from '"monday"\s*:\s*"([^"]*)"'));
    continue when v_mon is null or v_tag < v_mon or v_tag > v_mon + 6;
    v_w := public.zwilling_q6_json(v_roh);
    continue when coalesce(jsonb_typeof(v_w), '') <> 'object' or coalesce(jsonb_typeof(v_w -> 'blocks'), '') <> 'array';
    v_d := v_tag - v_mon;
    for v_b in select (n - 1)::int as bi, x from jsonb_array_elements(v_w -> 'blocks') with ordinality b(x, n) loop
      continue when coalesce(jsonb_typeof(v_b.x), '') <> 'object' or coalesce(jsonb_typeof(v_b.x -> 'p'), '') <> 'array';
      for v_r in select (n - 1)::int as pi from jsonb_array_elements(v_b.x -> 'p') with ordinality r(y, n) loop
        if public.zwilling_q6_kurz_hash(v_wt || '|' || v_d || '|b' || v_b.bi || ':t' || v_d || ':p' || v_r.pi) = v_f.objekt_ref then
          return public.zwilling_ersatz_optionen(v_wt, v_b.bi, v_d, v_r.pi) || jsonb_build_object('fakt', v_f.id);
        end if;
      end loop;
    end loop;
  end loop;
  return jsonb_build_object('grund', 'zelle_unbekannt', 'optionen', '[]'::jsonb, 'fakt', v_f.id);
end;
$$;
revoke all on function public.zwilling_ersatz_fuer_fakt(text) from public, anon;
grant execute on function public.zwilling_ersatz_fuer_fakt(text) to authenticated, service_role;

drop function if exists public.ersatz_schicht_1222_luecken(jsonb, int, date);
drop function if exists public.ersatz_schicht_1222_an();
