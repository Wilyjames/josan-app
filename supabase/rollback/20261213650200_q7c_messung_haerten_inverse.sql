-- =============================================================================
-- INVERSE de 20261213650200_q7c_messung_haerten.sql — n'efface rien.
-- Rend à zwilling_messung_an() l'exécution par authenticated et à zwilling_messung_q_schaden son corps de
-- 20261213630300 (mot pour mot). Conditionnel comme l'aller.
-- =============================================================================
do $q7c$
begin
  if to_regprocedure('public.zwilling_messung_an()') is not null then
    grant execute on function public.zwilling_messung_an() to authenticated;
  end if;

  if to_regprocedure('public.zwilling_messung_q_schaden(text)') is not null then
    execute $f$
create or replace function public.zwilling_messung_q_schaden(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_fp jsonb; e jsonb;
  v_basis int := 0;
  v_f jsonb := '[]'::jsonb;
  r record;
begin
  if p_profil is distinct from 'fuhrpark' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für den Fuhrpark' using errcode = '42501';
  end if;
  v_fp := public.zwilling_messung_kv('state:fuhrpark');
  if v_fp is null or jsonb_typeof(v_fp) <> 'object' then return null; end if;
  if jsonb_typeof(v_fp -> 'ereignisse') = 'array' then
    for e in select x from jsonb_array_elements(v_fp -> 'ereignisse') x where jsonb_typeof(x) = 'object' loop
      if jsonb_typeof(e -> 'panneStatus') <> 'string' or coalesce(e ->> 'panneStatus', '') = '' then continue; end if;
      if public.zwilling_messung_weg(e -> 'deletedAt') or public.zwilling_messung_weg(e -> 'geloescht') then continue; end if;
      v_basis := v_basis + 1;
      if e ->> 'panneStatus' = 'erledigt' then continue; end if;
      v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'schaden:' || md5(coalesce(e ->> 'id', e::text)),
        'text', 'Schaden gemeldet, noch nicht erledigt', 'seit', coalesce(e ->> 'createdAt', e ->> 'datum')));
    end loop;
  end if;
  for r in select a.id, a.gemeldet_am, a.bearbeitet_am from public.arbeitsunfaelle a where a.archiviert_am is null loop
    v_basis := v_basis + 1;
    if r.bearbeitet_am is not null then continue; end if;
    v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'unfall:' || md5(r.id::text),
      'text', 'Arbeitsunfall noch nicht als bearbeitet markiert', 'seit', r.gemeldet_am));
  end loop;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$
    $f$;
    revoke all on function public.zwilling_messung_q_schaden(text) from public, anon, authenticated;
    grant execute on function public.zwilling_messung_q_schaden(text) to service_role;
  end if;
end
$q7c$;
