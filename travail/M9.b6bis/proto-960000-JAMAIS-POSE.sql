create or replace function public.app_state_b6_woche_sichtbar(p_key text, p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_pf  text := case when p_key like 'demo:%' then 'demo:' else '' end;
  v_tag text;
  v_m   text[];
  v_mo  date;
  v_wa  jsonb;
  v_ids text[];   -- 901800 HF
  v_w   jsonb;    -- 901800 HF
  v_ms  jsonb;    -- PROTO
begin
  if not coalesce((select c.value ->> 'ma:schichten_nur_versendet' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return true;   -- AUS : aujourd'hui
  end if;
  v_tag := regexp_replace(p_key, '^(demo:)?plan:week:', '');
  if v_tag <> '' and v_tag <> p_key then
    begin
      select a.value::jsonb into v_wa from public.app_state a where a.key = v_pf || 'state:wa';
    exception when others then v_wa := null;
    end;
    if p_name is not null and jsonb_typeof(v_wa) = 'object' and exists (
         select 1 from jsonb_each(v_wa) x(k, v)
          where left(x.k, length(v_tag) + 1) = v_tag || '_'
            and public.app_state_ma_namensschluessel(substr(x.k, length(v_tag) + 2)) = p_name
            and x.v not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)) then
      return true;
    end if;
    -- 901800 HF : envoyée sous le nom d'une case qui porte SA maId (fiche renommée après l'envoi, fiche sans nom)
    if jsonb_typeof(v_wa) = 'object' then
      select array_remove(array[a.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[])
        into v_ids from public.app_state_ma_akte() a;
      if cardinality(v_ids) > 0 then
        begin
          select s.value::jsonb into v_w from public.app_state s where s.key = p_key;
        exception when others then v_w := null;
        end;
        if jsonb_typeof(v_w) = 'object' and exists (
             select 1
               from public.app_state_ma_woche_zellen(v_w) z
               join jsonb_each(v_wa) x(k, v)
                 on left(x.k, length(v_tag) + 1) = v_tag || '_'
                and public.app_state_ma_namensschluessel(substr(x.k, length(v_tag) + 2)) = public.app_state_ma_namensschluessel(z.name)
              where z.maid = any (v_ids)
                and x.v not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)) then
          return true;
        end if;
        -- PROTO : la Mitteilung de l'envoi (state:msgs) porte SA maId et le nom de la clé, à la même heure
        begin
          select s.value::jsonb into v_ms from public.app_state s where s.key = v_pf || 'state:msgs';
        exception when others then v_ms := null;
        end;
        if jsonb_typeof(v_ms) = 'array' and exists (
             select 1
               from jsonb_each(v_wa) x(k, v)
               join jsonb_array_elements(v_ms) e(m)
                 on jsonb_typeof(e.m) = 'object'
                and e.m ->> 'from' = 'dispo'
                and btrim(coalesce(e.m ->> 'maId', '')) = any (v_ids)
                and public.app_state_ma_namensschluessel(e.m ->> 'name') = public.app_state_ma_namensschluessel(substr(x.k, length(v_tag) + 2))
                and e.m ->> 'ts' = x.v #>> '{}'
              where left(x.k, length(v_tag) + 1) = v_tag || '_'
                and x.v not in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)) then
          return true;
        end if;
      end if;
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
$$;
revoke all on function public.app_state_b6_woche_sichtbar(text, text) from public, anon, authenticated;
