-- corps relus en prod (lecture seule) le 29.11.2026 : app_state_ma_namensschluessel, app_state_b6_woche_sichtbar
CREATE OR REPLACE FUNCTION public.app_state_ma_namensschluessel(p text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select nullif(lower(btrim(regexp_replace(coalesce(p, ''), '\s+', ' ', 'g'))), '')
$function$;
CREATE OR REPLACE FUNCTION public.app_state_b6_woche_sichtbar(p_key text, p_name text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_pf  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_tag text;
  v_m   text[];
  v_mo  date;
  v_wa  jsonb;
begin
  if not coalesce((select c.value ->> 'ma:schichten_nur_versendet' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return true;   -- AUS : aujourd'hui
  end if;
  v_tag := regexp_replace(p_key, '^(demo:)?plan:week:', '');
  if p_name is not null and v_tag <> '' and v_tag <> p_key then
    begin
      select a.value::jsonb into v_wa from public.app_state a where a.key = v_pf || 'state:wa';
    exception when others then v_wa := null;
    end;
    if jsonb_typeof(v_wa) = 'object' and exists (
         select 1 from jsonb_each(v_wa) x(k, v)
          where left(x.k, length(v_tag) + 1) = v_tag || '_'
            and public.app_state_ma_namensschluessel(substr(x.k, length(v_tag) + 2)) = p_name
            and x.v not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)) then
      return true;
    end if;
  end if;
  -- variante b : une semaine entièrement passée reste visible (lecture seule à l'écran)
  v_m := regexp_match(v_tag, '^([0-9]{1,2})\.([0-9]{1,2})-([0-9]{1,2})\.([0-9]{1,2})\.([0-9]{2})$');
  if v_m is null then return false; end if;
  begin
    v_mo := make_date(case when v_m[2]::int > v_m[4]::int then 1999 + v_m[5]::int else 2000 + v_m[5]::int end,
                      v_m[2]::int, v_m[1]::int);
  exception when others then return false;
  end;
  return v_mo + 6 < (now() at time zone 'Europe/Berlin')::date;
end;
$function$;
