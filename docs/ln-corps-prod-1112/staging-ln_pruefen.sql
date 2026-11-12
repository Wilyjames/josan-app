CREATE OR REPLACE FUNCTION public.ln_pruefen(p_ln_id uuid, p_akzeptiert boolean, p_grund_id uuid DEFAULT NULL::uuid, p_note text DEFAULT NULL::text, p_request_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  l record;
  v_ev      bigint;
  v_anzahl  int;
  v_seuil   numeric;
  v_profil  uuid;
  v_eskaliert boolean := false;
begin
  if not public.ln_pruefen_darf() then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_pruefen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('akzeptiert', p_akzeptiert, 'grund_id', p_grund_id, 'request_id', p_request_id),
      public.ln_idempotenz_schluessel('ln_pruefen', p_ln_id, p_request_id)
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
    end if;
  else
    perform public.log_event(
      'rpc.ln_pruefen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('akzeptiert', p_akzeptiert, 'grund_id', p_grund_id)
    );
  end if;

  if l.status <> 'eingereicht' then
    raise exception 'Nur ein eingereichter LN kann geprüft werden (Status %)', l.status;
  end if;

  if p_akzeptiert then
    update public.leistungsnachweise
      set status = 'akzeptiert', geprueft_von = auth.uid(), geprueft_am = now()
      where id = p_ln_id;

    -- Coche le LN sur le Schicht (Wortlaut). Sous josan.intern : exempté du
    -- contrôle colonne par colonne (ln_status n'appartient à aucun rôle).
    perform set_config('josan.intern', 'on', true);
    update public.schichten set ln_status = 'X' where id = l.schicht_id;
    perform set_config('josan.intern', '', true);

    update public.erinnerungen set aktiv = false
      where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = p_ln_id and aktiv;

    if l.sakra_mitarbeiter_id is not null then
      perform public.benachrichtige_mitarbeiter(
        l.sakra_mitarbeiter_id, 'ln_akzeptiert', 'info',
        'Leistungsnachweis akzeptiert',
        'Der LN wurde akzeptiert — vielen Dank.',
        'leistungsnachweise', p_ln_id
      );
    end if;

    return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id, 'status', 'akzeptiert', 'eskaliert', false);
  end if;

  -- Refus motivé.
  v_anzahl := l.anzahl_ablehnungen + 1;
  update public.leistungsnachweise
    set status = 'abgelehnt',
        anzahl_ablehnungen = v_anzahl,
        version = l.version + 1,
        geprueft_von = auth.uid(),
        geprueft_am = now()
    where id = p_ln_id;

  insert into public.ln_ablehnungen (ln_id, grund_id, note, erstellt_von)
  values (p_ln_id, p_grund_id, p_note, auth.uid());

  -- Le même Sakra est sommé de corriger & renvoyer (§5 : ce seul Sakra).
  if l.sakra_mitarbeiter_id is not null then
    perform public.benachrichtige_mitarbeiter(
      l.sakra_mitarbeiter_id, 'ln_abgelehnt', 'wichtig',
      'Leistungsnachweis abgelehnt',
      coalesce(nullif(btrim(p_note), ''), 'Bitte korrigieren & neu hochladen.') || ' — Korrigieren & neu hochladen.',
      'leistungsnachweise', p_ln_id
    );
    -- Relance de correction (re)activée.
    v_profil := public.ln_sakra_profil(l.sakra_mitarbeiter_id);
    update public.erinnerungen
      set stufe = 1, naechste_am = now() + interval '1 day', aktiv = true,
          empfaenger_id = coalesce(v_profil, empfaenger_id)
      where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = p_ln_id;
    if not found then
      insert into public.erinnerungen (typ, ref_tabelle, ref_id, empfaenger_id, naechste_am, stufe, eskalation_rolle)
      values ('ln_korrektur', 'leistungsnachweise', p_ln_id, v_profil,
              now() + interval '1 day', 1, public.ln_eskalation_rolle());
    end if;
  end if;

  -- Escalade au rôle d'escalade à partir du seuil de rejets (§2.4, §5).
  select (value #>> '{}')::numeric into v_seuil
    from public.app_config where key = 'ln_eskalation_ablehnungen';
  v_seuil := coalesce(v_seuil, 2);
  if v_anzahl >= v_seuil then
    perform public.benachrichtige_rolle(
      public.ln_eskalation_rolle(), 'ln_eskalation', 'kritisch',
      'Eskalation: Leistungsnachweis mehrfach abgelehnt',
      format('LN %s-mal abgelehnt — bitte übernehmen.', v_anzahl),
      'leistungsnachweise', p_ln_id
    );
    v_eskaliert := true;
  end if;

  return jsonb_build_object(
    'bereits_verarbeitet', false, 'ln_id', p_ln_id, 'status', 'abgelehnt',
    'anzahl_ablehnungen', v_anzahl, 'eskaliert', v_eskaliert
  );
end $function$

