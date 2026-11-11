-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-23 (ln-03) : ln_erfassen ist trotz
-- p_request_id NICHT idempotent.
-- =============================================================================
-- BEFUND (Bank ln-rpc-garde-idempotenz « CONSTAT ln-03 ») : derselbe p_request_id zweimal →
--  ZWEI Leistungsnachweise, ein Ereignis. Das insert läuft vor log_event ; log_event
--  verweigert nur das zweite Ereignis, nicht die zweite Zeile. Ruhend : kein Bildschirm ruft
--  ln_erfassen heute (src/ : kein Aufruf).
-- WAS : derselbe Körper, mit :
--  · client_request_id = 'rpc:ln_erfassen:' || p_request_id beim insert (Spalte und UNIQUE
--    gibt es seit 20260717300000), on conflict (client_request_id) do nothing ;
--  · Wiederholung (Zeile schon da) : kein zweites insert, kein Ereignis ; Antwort
--    { bereits_verarbeitet: true, ln_id, quelle, status } (der erste Aufruf antwortet wie heute) ;
--  · Wiederholung eines Aufrufs von VOR dieser Migration (Schlüssel in event_idempotenz,
--    Zeile ohne client_request_id) : der LN aus event_log.ref_id, ebenfalls ohne zweites insert ;
--  · ohne p_request_id : unverändert.
-- RECHTE : unverändert (authorize('ln.bearbeiten') zuerst, wie heute). Kein Schalter : ein
--  Wiederholen legt keinen zweiten LN mehr an ; niemand verliert ein Recht.
-- SPERRE : keine. Keine Daten. REJOUABLE : ja.
-- ROLLBACK : den Körper aus 20260717300100 / der geltenden Definition wieder einspielen.
-- Bank : src/__tests__/m2-s-chantier/ln-erfassen-einmal-pglite.test.js
-- =============================================================================

create or replace function public.ln_erfassen(p_quelle ln_quelle, p_datei_id uuid default null::uuid,
  p_mitarbeiter_id uuid default null::uuid, p_request_id text default null::text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_id     uuid;
  v_status public.ln_status;
  v_key    text := case when p_request_id is not null then 'rpc:ln_erfassen:' || p_request_id end;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;

  v_status := case when p_datei_id is not null then 'eingereicht' else 'angefordert' end;

  -- S-CHANTIER-23 : ein Aufruf von VOR dieser Migration mit demselben Schlüssel (Zeile ohne
  -- client_request_id) : derselbe LN, kein zweites insert.
  if v_key is not null
     and exists (select 1 from public.event_idempotenz i where i.idempotenz_key = v_key)
     and not exists (select 1 from public.leistungsnachweise l where l.client_request_id = v_key) then
    select e.ref_id into v_id from public.event_log e where e.idempotenz_key = v_key order by e.id limit 1;
    return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', v_id, 'quelle', p_quelle,
                              'status', (select l.status from public.leistungsnachweise l where l.id = v_id));
  end if;

  insert into public.leistungsnachweise
    (baustelle_id, schicht_id, sakra_mitarbeiter_id, datei_id, status, quelle, eingereicht_am, client_request_id)
  values
    (null, null, p_mitarbeiter_id, p_datei_id, v_status, p_quelle,
     case when p_datei_id is not null then now() else null end, v_key)
  on conflict (client_request_id) do nothing
  returning id into v_id;

  if v_id is null then
    -- S-CHANTIER-23 : Wiederholung (auch gleichzeitig : das UNIQUE entscheidet) — derselbe LN
    select l.id, l.status into v_id, v_status from public.leistungsnachweise l where l.client_request_id = v_key;
    return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', v_id, 'quelle', p_quelle, 'status', v_status);
  end if;

  if p_request_id is not null then
    perform public.log_event(
      'rpc.ln_erfassen', 'leistungsnachweise', v_id,
      jsonb_build_object('quelle', p_quelle, 'datei_id', p_datei_id,
                         'mitarbeiter_id', p_mitarbeiter_id, 'request_id', p_request_id),
      v_key
    );
  else
    perform public.log_event(
      'rpc.ln_erfassen', 'leistungsnachweise', v_id,
      jsonb_build_object('quelle', p_quelle, 'datei_id', p_datei_id, 'mitarbeiter_id', p_mitarbeiter_id)
    );
  end if;

  return jsonb_build_object('ln_id', v_id, 'quelle', p_quelle, 'status', v_status);
end $function$;
