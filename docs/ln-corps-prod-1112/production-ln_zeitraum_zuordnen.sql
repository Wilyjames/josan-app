CREATE OR REPLACE FUNCTION public.ln_zeitraum_zuordnen(p_ln_id uuid, p_von date, p_bis date, p_request_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  l          record;
  v_haupt    uuid;
  v_n_bau    int;
  v_n_schi   int;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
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
      'rpc.ln_zeitraum_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('von', p_von, 'bis', p_bis, 'request_id', p_request_id),
      public.ln_idempotenz_schluessel('ln_zeitraum_zuordnen', p_ln_id, p_request_id)
    ) is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id);
    end if;
  else
    perform public.log_event(
      'rpc.ln_zeitraum_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('von', p_von, 'bis', p_bis)
    );
  end if;

  -- Décoche l'ancien périmètre (Schichten actuellement liées, ex. re-Zuordnung).
  perform public.ln_schichten_haken(p_ln_id, '');

  -- ln_schichten = toutes les Schichten (toutes Baustellen) dans [von,bis].
  delete from public.ln_schichten where ln_id = p_ln_id;
  insert into public.ln_schichten (ln_id, schicht_id)
    select p_ln_id, s.id
      from public.schichten s
      where s.datum between p_von and p_bis
        and s.status is distinct from 'storniert';
  get diagnostics v_n_schi = row_count;

  -- ln_baustellen = Baustellen distinctes de ce périmètre (attribution manuelle).
  v_n_bau := public.ln_baustellen_neu_berechnen(p_ln_id, p_von, p_bis, 'manuell');

  -- Baustelle « principale » (rétrocompat) = 1re Baustelle du périmètre.
  select baustelle_id into v_haupt
    from public.ln_baustellen where ln_id = p_ln_id
    order by baustelle_id limit 1;

  update public.leistungsnachweise
    set von_datum = p_von,
        bis_datum = p_bis,
        baustelle_id = coalesce(v_haupt, baustelle_id),
        zuordnung_typ = 'manuell',
        status = 'akzeptiert',
        zuordnung_bestaetigt_von = auth.uid(),
        zuordnung_bestaetigt_am = now(),
        geprueft_von = auth.uid(),
        geprueft_am = now()
    where id = p_ln_id;

  -- Coche le LN sur toutes les Schichten du Zeitraum (Wortlaut).
  perform public.ln_schichten_haken(p_ln_id, 'X');

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'von', p_von, 'bis', p_bis,
                            'anzahl_baustellen', v_n_bau, 'anzahl_schichten', v_n_schi);
end $function$

