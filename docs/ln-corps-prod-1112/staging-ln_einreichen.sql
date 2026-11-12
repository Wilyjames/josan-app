CREATE OR REPLACE FUNCTION public.ln_einreichen(p_ln_id uuid, p_datei_id uuid DEFAULT NULL::uuid, p_request_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  l record;
  v_ma uuid := public.eigene_mitarbeiter_id();
  v_ev bigint;
begin
  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  -- LOT L (11.11.2026) : « le serveur passe » = AUCUN utilisateur (auth.uid() null),
  -- plus « un compte sans claim user_role ». Et, interrupteur
  -- read_from.ln_einreichen_streng = 'ein' : un compte SANS fiche Mitarbeiter
  -- n'est plus pris pour le propriétaire d'un LN sans Sakra (null = null).
  if (case when coalesce((select c.value ->> 'einreichen_garde_ohne_claim' from public.app_config c
                         where c.key = 'read_from'), '') = 'ein'
             then auth.uid() is not null
             else public.jwt_rolle() is not null end)
     and (l.sakra_mitarbeiter_id is distinct from v_ma
          or (v_ma is null
              and coalesce((select c.value ->> 'ln_einreichen_streng' from public.app_config c
                             where c.key = 'read_from'), '') = 'ein'))
     and not public.authorize('ln.bearbeiten') then
    raise exception 'Leistungsnachweis gehört nicht zum eigenen Konto' using errcode = '42501';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_einreichen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('datei_id', p_datei_id, 'request_id', p_request_id),
      public.ln_idempotenz_schluessel('ln_einreichen', p_ln_id, p_request_id)
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
    end if;
  else
    perform public.log_event(
      'rpc.ln_einreichen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('datei_id', p_datei_id)
    );
  end if;

  if l.status not in ('angefordert', 'abgelehnt') then
    raise exception 'LN im Status % kann nicht eingereicht werden', l.status;
  end if;

  update public.leistungsnachweise
    set status = 'eingereicht',
        datei_id = coalesce(p_datei_id, datei_id),
        eingereicht_am = now()
    where id = p_ln_id;

  update public.erinnerungen set aktiv = false
    where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = p_ln_id and aktiv;

  perform public.benachrichtige_rolle(
    'ln_manager', 'ln_eingereicht', 'wichtig',
    'Leistungsnachweis zu prüfen',
    'Ein LN wurde eingereicht und wartet auf Prüfung.',
    'leistungsnachweise', p_ln_id
  );

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id, 'status', 'eingereicht');
end $function$

