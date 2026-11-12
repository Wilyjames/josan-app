CREATE OR REPLACE FUNCTION public.ln_neu_zuordnen(p_ln_id uuid, p_baustelle_id uuid, p_request_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  l record;
  v_ev bigint;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_neu_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id, 'request_id', p_request_id),
      public.ln_idempotenz_schluessel('ln_neu_zuordnen', p_ln_id, p_request_id)
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'baustelle_id', l.baustelle_id);
    end if;
  else
    perform public.log_event(
      'rpc.ln_neu_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id)
    );
  end if;

  update public.leistungsnachweise set baustelle_id = p_baustelle_id where id = p_ln_id;

  -- Réassignation manuelle : ln_baustellen ne pointe plus que la bonne Baustelle.
  delete from public.ln_baustellen where ln_id = p_ln_id;
  insert into public.ln_baustellen (ln_id, baustelle_id, typ)
    values (p_ln_id, p_baustelle_id, 'manuell')
    on conflict do nothing;

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'alte_baustelle', l.baustelle_id, 'baustelle_id', p_baustelle_id);
end $function$

