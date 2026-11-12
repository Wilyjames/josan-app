CREATE OR REPLACE FUNCTION public.ln_zuordnung_bestaetigen(p_ln_id uuid, p_request_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  l record;
  v_n int;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;
  if l.von_datum is null then
    raise exception 'LN % hat keinen Leistungszeitraum', p_ln_id;
  end if;
  if l.zuordnung_bestaetigt_am is not null then
    return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
  end if;

  if p_request_id is not null then
    if public.log_event(
      'rpc.ln_zuordnung_bestaetigen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('von', l.von_datum, 'bis', l.bis_datum, 'request_id', p_request_id),
      public.ln_idempotenz_schluessel('ln_zuordnung_bestaetigen', p_ln_id, p_request_id)
    ) is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
    end if;
  else
    perform public.log_event(
      'rpc.ln_zuordnung_bestaetigen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('von', l.von_datum, 'bis', l.bis_datum)
    );
  end if;

  update public.leistungsnachweise
    set status = 'akzeptiert',
        zuordnung_typ = coalesce(zuordnung_typ, 'vorschlag'),
        zuordnung_bestaetigt_von = auth.uid(),
        zuordnung_bestaetigt_am = now(),
        geprueft_von = auth.uid(),
        geprueft_am = now()
    where id = p_ln_id;

  -- Coche le LN sur TOUTES les Schichten couvertes par le Zeitraum (Wortlaut).
  v_n := public.ln_schichten_haken(p_ln_id, 'X');

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'status', 'akzeptiert', 'anzahl_gecheckt', v_n);
end $function$

