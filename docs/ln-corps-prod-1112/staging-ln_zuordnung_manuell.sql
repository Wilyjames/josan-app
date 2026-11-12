CREATE OR REPLACE FUNCTION public.ln_zuordnung_manuell(p_ln_id uuid, p_baustelle_id uuid, p_von date, p_bis date, p_request_id text DEFAULT NULL::text)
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
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;
  if p_von is null or p_bis is null or p_von > p_bis then
    raise exception 'Ungültiger Leistungszeitraum (% – %)', p_von, p_bis;
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    if public.log_event(
      'rpc.ln_zuordnung_manuell', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id,
                         'von', p_von, 'bis', p_bis, 'request_id', p_request_id),
      public.ln_idempotenz_schluessel('ln_zuordnung_manuell', p_ln_id, p_request_id)
    ) is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id);
    end if;
  else
    perform public.log_event(
      'rpc.ln_zuordnung_manuell', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id, 'von', p_von, 'bis', p_bis)
    );
  end if;

  -- Décoche l'ancien périmètre (Schichten qui vont être délinkées).
  perform public.ln_schichten_haken(p_ln_id, '');

  update public.leistungsnachweise
    set baustelle_id = p_baustelle_id,
        schicht_id = null,
        von_datum = p_von,
        bis_datum = p_bis,
        zuordnung_typ = 'manuell',
        status = 'akzeptiert',
        zuordnung_bestaetigt_von = auth.uid(),
        zuordnung_bestaetigt_am = now(),
        geprueft_von = auth.uid(),
        geprueft_am = now()
    where id = p_ln_id;

  v_n := public.ln_schichten_neu_berechnen(p_ln_id, p_baustelle_id, p_von, p_bis);
  perform public.ln_schichten_haken(p_ln_id, 'X');

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'baustelle_id', p_baustelle_id, 'von', p_von, 'bis', p_bis,
                            'anzahl_gecheckt', v_n);
end $function$

