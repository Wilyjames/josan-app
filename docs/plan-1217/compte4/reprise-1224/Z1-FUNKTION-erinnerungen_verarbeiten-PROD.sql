CREATE OR REPLACE FUNCTION public.erinnerungen_verarbeiten()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  r record;
  v_n int := 0;
  v_intervall numeric;
  v_titel text;
begin
  select (value #>> '{}')::numeric into v_intervall
    from public.app_config where key = 'erinnerung_stufen_intervall_h';
  v_intervall := coalesce(v_intervall, 12);

  for r in
    select * from public.erinnerungen
    where aktiv and naechste_am <= now()
    order by naechste_am
    for update
  loop
    v_titel := case r.typ
      when 'bestaetigung'    then 'Schicht-Bestätigung steht aus'
      when 'tankbeleg'       then 'Tankbeleg fehlt'
      when 'dokument_ablauf' then 'Dokument läuft ab'
      else                        'Leistungsnachweis korrigieren'
    end;

    if r.stufe <= 1 then
      -- Rappel à l'empfänger + visibilité Einsatzplaner.
      if r.empfaenger_id is not null then
        perform public.benachrichtige_profil(
          r.empfaenger_id, 'erinnerung_' || r.typ, 'wichtig',
          format('Erinnerung: %s', v_titel),
          'Bitte so bald wie möglich reagieren.',
          r.ref_tabelle, r.ref_id
        );
      end if;
      perform public.benachrichtige_rolle(
        'einsatzplaner', 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      );
      update public.erinnerungen
        set stufe = 2, naechste_am = now() + make_interval(hours => v_intervall::int)
        where id = r.id;
    else
      -- Stufe >= 2 échue → escalade au rôle configuré, relance terminée.
      perform public.benachrichtige_rolle(
        r.eskalation_rolle, 'eskalation_' || r.typ, (case when r.typ = 'dokument_ablauf' and not public.dokument_ablauf_sperrt(r.ref_id) then 'wichtig' else 'kritisch' end)::public.notification_prioritaet,
        format('Eskalation: %s', v_titel),
        case when r.typ <> 'dokument_ablauf' then 'Keine Reaktion trotz Erinnerung — bitte übernehmen.'
             when public.dokument_ablauf_sperrt(r.ref_id) then 'Nach dem Ablauf gesperrt, weil die Sperre für dieses Dokument eingeschaltet ist — bitte erneuern lassen.'
             else 'Bitte erneuern lassen. Erinnerung, kein Sperrgrund.' end,
        r.ref_tabelle, r.ref_id
      );
      update public.erinnerungen
        set stufe = 3, aktiv = false
        where id = r.id;
      perform public.log_event(
        'erinnerung.eskaliert', 'erinnerungen', r.id,
        jsonb_build_object('typ', r.typ, 'ref_tabelle', r.ref_tabelle,
                           'ref_id', r.ref_id, 'eskalation_rolle', r.eskalation_rolle)
      );
    end if;
    v_n := v_n + 1;
  end loop;

  return v_n;
end $function$

