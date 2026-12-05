-- INVERSE de 20261205100940_material_miete_ziel_lot3.sql (M12, lot 3) — JAMAIS JOUÉ D'OFFICE. Refuse (55000) sous la clé AN ; sinon rend
--  _mat_miete_soll (20261204200130) À L'OCTET, droits réémis.
do $inv$
begin
  if coalesce((select c.value ->> 'fuhrpark:glocke_lot3_1205' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'inverse 20261205100940 : la clé fuhrpark:glocke_lot3_1205 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
end
$inv$;
-- le corps de 20261204200130, à l'octet
create or replace function public._mat_miete_soll(p_m jsonb, p_jetzt timestamptz default now())
returns table (o_fakt text, o_stufe text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  m        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_id     text;
  v_plan   text;
  v_ist    text;
  v_bis    date;
  v_tage   int;
  v_bez    text;
  v_bs     text;
  v_dat    text;
  v_liste  jsonb := case when jsonb_typeof(p_m -> 'miete') = 'array' then p_m -> 'miete' else '[]'::jsonb end;
begin
  for m in select x from jsonb_array_elements(v_liste) x where jsonb_typeof(x) = 'object' loop
    -- ouverte : ni rendue (rueckgabeIst lisible, ou status « zurueckgegeben »), ni archivée (archiv.art)
    v_ist := btrim(public._mat_js_s(m -> 'rueckgabeIst'));
    if v_ist ~ '^\d{4}-\d{2}-\d{2}$' and left(v_ist, 4)::int >= 1000 then
      begin
        continue when to_char(to_date(v_ist, 'YYYY-MM-DD'), 'YYYY-MM-DD') = v_ist;   -- mieteTag lisible : rendue
      exception when others then null;   -- un 30.02 n'est pas un jour : pas rendue
      end;
    end if;
    continue when jsonb_typeof(m -> 'status') = 'string' and m ->> 'status' = 'zurueckgegeben';
    continue when jsonb_typeof(m -> 'archiv') = 'object' and public._uk_js_wahr(m -> 'archiv' -> 'art');
    v_id := public._uk_js_clean(public._mat_js_s(m -> 'id'));
    continue when v_id = '';
    v_plan := btrim(public._mat_js_s(m -> 'rueckgabeGeplant'));
    continue when v_plan !~ '^\d{4}-\d{2}-\d{2}$' or left(v_plan, 4)::int < 1000;
    begin
      v_bis := to_date(v_plan, 'YYYY-MM-DD');
      if to_char(v_bis, 'YYYY-MM-DD') <> v_plan then v_bis := null; end if;   -- un 30.02 n'est pas un jour (mieteTag)
    exception when others then v_bis := null;
    end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    continue when v_tage > 3;
    o_stufe := case when v_tage < 0 then 'ueberfaellig' when v_tage = 0 then '0' else '3' end;
    v_bez := coalesce(nullif(public._uk_js_clean(public._mat_js_s(m -> 'bezeichnung')), ''), 'Mietmaterial');
    v_bs := public._uk_js_clean(public._mat_js_s(m -> 'baustelle'));
    v_dat := to_char(v_bis, 'DD.MM.YYYY');
    o_fakt := left('mat-miete:' || v_id || ':' || v_plan || ':' || o_stufe, 150);
    o_prio := case when o_stufe = '3' then 'info' else 'wichtig' end;
    o_titel := case o_stufe when 'ueberfaellig' then 'Mietmaterial: Rückgabe überfällig' when '0' then 'Mietmaterial: Rückgabe heute fällig'
                            else 'Mietmaterial: Rückgabe bald fällig' end;
    o_text := v_bez || case when v_bs <> '' then ' · ' || v_bs else '' end || ' — ' || case o_stufe
                when 'ueberfaellig' then 'Rückgabe an den Vermieter war am ' || v_dat || ' geplant und ist nicht erfasst.'
                when '0' then 'Rückgabe an den Vermieter heute fällig (' || v_dat || ').'
                else 'Rückgabe an den Vermieter in ' || v_tage || case when v_tage = 1 then ' Tag' else ' Tagen' end || ' fällig (' || v_dat || ').' end;
    o_ziel := '{"view": "material"}'::jsonb;
    return next;
  end loop;
end $$;
revoke execute on function public._mat_miete_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;
