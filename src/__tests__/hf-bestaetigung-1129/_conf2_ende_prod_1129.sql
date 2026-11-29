-- corps relus en prod (lecture seule) le 29.11.2026 : conf2_schicht_ende, conf2_schicht_ende_plan
CREATE OR REPLACE FUNCTION public.conf2_schicht_ende(p_snap jsonb)
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_d   date;
  v_m   text[];
  v_von interval;
  v_bis interval;
begin
  if p_snap is null or jsonb_typeof(p_snap) <> 'object' then return null; end if;
  begin v_d := (p_snap ->> 'd')::date; exception when others then return null; end;
  if v_d is null then return null; end if;
  select array_agg(m[1] || ':' || m[2] order by o) into v_m
    from regexp_matches(coalesce(p_snap ->> 'u', ''), '(\d{1,2})[:.](\d{2})', 'g') with ordinality t(m, o);
  if v_m is null or array_length(v_m, 1) < 2 then return null; end if;
  v_von := v_m[1]::interval; v_bis := v_m[2]::interval;
  return ((v_d + v_bis + case when v_bis <= v_von then interval '1 day' else interval '0' end)::timestamp)
         at time zone 'Europe/Berlin';
end;
$function$;
CREATE OR REPLACE FUNCTION public.conf2_schicht_ende_plan(p_wk text, p_sk text, p_quelle text DEFAULT 'plan'::text)
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_tag  text;
  v_m    text[];
  v_bi   int;
  v_d    int;
  v_week jsonb;
  v_mon  date;
  v_u    text;
  v_hm   text[];
  v_von  interval;
  v_bis  interval;
  v_jso  int;
  v_jmo  int;
begin
  if p_wk is null or strpos(p_wk, '_') < 2 then return null; end if;
  v_tag := left(p_wk, strpos(p_wk, '_') - 1);
  v_m := regexp_match(coalesce(p_sk, ''), '^b(\d{1,4}):t(\d{1,4})');
  if v_m is null then return null; end if;
  v_bi := v_m[1]::int; v_d := v_m[2]::int;

  -- p_quelle = 'plan' : le plan seul (null sans plan lisible) ; 'tag' : le tag seul.
  if p_quelle = 'plan' then
    begin
      select s.value::jsonb into v_week from public.app_state s where s.key = 'plan:week:' || v_tag;
    exception when others then v_week := null;
    end;
  end if;
  if jsonb_typeof(v_week) = 'object' then
    begin
      v_mon := ((v_week ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date;
    exception when others then v_mon := null;
    end;
    if jsonb_typeof(v_week -> 'blocks' -> v_bi -> 'd' -> v_d) = 'array' then
      v_u := v_week -> 'blocks' -> v_bi -> 'd' -> v_d ->> 0;
    end if;
  end if;

  if v_mon is null and p_quelle = 'plan' then return null; end if;
  if v_mon is null then
    v_m := regexp_match(v_tag, '^(\d{1,2})\.(\d{1,2})-(\d{1,2})\.(\d{1,2})\.(\d{2})$');
    if v_m is not null then
      v_jso := 2000 + v_m[5]::int;
      v_jmo := case when v_m[2]::int > v_m[4]::int then v_jso - 1 else v_jso end;
      begin v_mon := make_date(v_jmo, v_m[2]::int, v_m[1]::int); exception when others then v_mon := null; end;
    elsif v_tag ~ '^\d{4}-\d{2}-\d{2}$' then
      begin v_mon := v_tag::date; exception when others then v_mon := null; end;
    end if;
  end if;
  if v_mon is null then return null; end if;

  select array_agg(m[1] || ':' || m[2] order by o) into v_hm
    from regexp_matches(coalesce(v_u, ''), '(\d{1,2})[:.](\d{2})', 'g') with ordinality t(m, o);
  if v_hm is not null and array_length(v_hm, 1) >= 2 then
    begin
      v_von := v_hm[1]::interval; v_bis := v_hm[2]::interval;
      return ((v_mon + v_d + v_bis + case when v_bis <= v_von then interval '1 day' else interval '0' end)::timestamp)
             at time zone 'Europe/Berlin';
    exception when others then null;
    end;
  end if;
  -- sans heure lisible : la Schicht est finie, au plus tard, le lendemain à minuit
  return ((v_mon + v_d + 2)::timestamp) at time zone 'Europe/Berlin';
end;
$function$;
