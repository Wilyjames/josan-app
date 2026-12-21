-- =============================================================================
-- INVERSE de 20261213720100_q7d_fakt_stunden_verlauf.sql — n'efface rien.
-- Rend à zwilling_messung_stunden_setzen son corps de 20261213631000 (mot pour mot, conditionnel). La table
-- zwilling_fakt_stunden_verlauf, sa classe et ses lignes RESTENT (la trace ne s'efface jamais).
-- =============================================================================
do $q7d$
begin
  if to_regprocedure('public.zwilling_messung_stunden_setzen(jsonb)') is not null then
    execute $f$
create or replace function public.zwilling_messung_stunden_setzen(p_mess jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  meine text[];
  v_n int := 0;
  e jsonb;
  v_h numeric;
  v_f public.zwilling_fakten;
begin
  if ich is null then raise exception 'Nicht angemeldet' using errcode = '42501'; end if;
  if not public.zwilling_messung_an() then raise exception 'Messung ist aus' using errcode = '55000'; end if;
  meine := public.zwilling_verteil_profile(ich);
  if coalesce(cardinality(meine), 0) = 0 then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  if jsonb_typeof(p_mess) is distinct from 'array' or jsonb_array_length(p_mess) > 200 then
    raise exception 'Ungültige Messung' using errcode = '22023';
  end if;
  for e in select x from jsonb_array_elements(p_mess) x loop
    if jsonb_typeof(e) <> 'object' or jsonb_typeof(e -> 'h') <> 'number' or jsonb_typeof(e -> 'id') <> 'string' then
      raise exception 'Ungültige Messung' using errcode = '22023';
    end if;
    v_h := round((e ->> 'h')::numeric, 1);
    if v_h < 0 or v_h > 10000 then raise exception 'Ungültige Messung' using errcode = '22023'; end if;
    select * into v_f from public.zwilling_fakten f where f.id = e ->> 'id';
    if not found or not public.zwilling_messung_fakt_sichtbar(v_f, meine) then continue; end if;
    insert into public.zwilling_fakt_stunden (fakt_id, h, schichten, gemessen_am, von)
    values (v_f.id, v_h, case when jsonb_typeof(e -> 'schichten') = 'number' then greatest(0, (e ->> 'schichten')::int) end, now(), ich)
    on conflict (fakt_id) do update set h = excluded.h, schichten = excluded.schichten, gemessen_am = excluded.gemessen_am, von = excluded.von;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('gespeichert', v_n);
end;
$$
    $f$;
    revoke all on function public.zwilling_messung_stunden_setzen(jsonb) from public, anon;
    grant execute on function public.zwilling_messung_stunden_setzen(jsonb) to authenticated, service_role;
  end if;
end
$q7d$;
