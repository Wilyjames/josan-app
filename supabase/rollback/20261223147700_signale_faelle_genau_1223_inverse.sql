-- Inverse de 20261223147700 : les deux fonctions de 147400 et 147600, telles quelles. À jouer avant l'inverse de 147600. Les Meldungen déjà retirées le restent.
create or replace function public.signale_faelle_zu_1223(p_jetzt timestamptz default now())
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_grenze date := ((p_jetzt at time zone 'Europe/Berlin') - interval '12 hours')::date;   -- une Nachtschicht finit le lendemain matin
  v_heute text := pg_catalog.to_char(p_jetzt at time zone 'Europe/Berlin', 'YYYY-MM-DD');
  v_intern text := coalesce(pg_catalog.current_setting('josan.intern', true), '');
  v_karte jsonb;
  v jsonb;
  s text;
  n int := 0;
  k int;
begin
  select c.value into v_karte from public.app_config c where c.key = 'read_from';
  if coalesce(v_karte ->> 'zwilling:meldungen_ablegen_1223', '') <> 'an' then return 0; end if;
  perform pg_catalog.set_config('josan.intern', 'on', true);
  -- a) la Schicht est passée
  update public.notifications x set zurueckgezogen_am = p_jetzt, daten = coalesce(x.daten, '{}'::jsonb) || pg_catalog.jsonb_build_object('zurueck_grund', 'vorbei', 'zurueck_weil', 'die Schicht vorbei ist')
   where x.id in (select y.id from public.notifications y where y.zurueckgezogen_am is null and y.typ = any (public.signal_schicht_vorbei_typen())
      and coalesce(y.an, '') <> 'dispo:lohn' and public.signal_einsatz_tag(y.ziel) < v_grenze order by y.created_at limit 1000);
  get diagnostics k = row_count; n := n + k;
  -- b) l'Antrag est tranché ; retiré par la personne : seulement une fois lu, ou un jour après (« wieder verfügbar » doit être vu)
  if exists (select 1 from public.notifications y where y.zurueckgezogen_am is null and y.quelle_id like 'antrag:%' and y.typ in ('antrag_neu', 'tausch', 'tausch_anfrage')) then
    foreach s in array array['state:antraege', 'state:sonstige_antraege'] loop
      begin
        select nullif(a.value, '')::jsonb into v from public.app_state a where a.key = s;
        if pg_catalog.jsonb_typeof(v) = 'object' then v := v -> 'antraege'; end if;
        if pg_catalog.jsonb_typeof(v) = 'array' then
          update public.notifications x set zurueckgezogen_am = p_jetzt, daten = coalesce(x.daten, '{}'::jsonb) || pg_catalog.jsonb_build_object('zurueck_grund', 'erledigt', 'zurueck_weil', z.weil)
            from (select 'antrag:' || (e ->> 'id') q, bool_and(e ->> 'status' in ('zurueckgezogen', 'storniert', 'entfallen')) weg,
                         min(case when e ->> 'status' in ('zurueckgezogen', 'storniert', 'entfallen') then 'der Antrag zurückgenommen ist' else 'der Antrag entschieden ist' end) weil
                    from pg_catalog.jsonb_array_elements(v) e
                   where coalesce(e ->> 'id', '') <> '' and (e ->> 'status' in ('zurueckgezogen', 'storniert', 'entfallen', 'abgelehnt')
                      or (e ->> 'status' in ('genehmigt', 'umgesetzt', 'erledigt', 'abgezogen') and (coalesce(e ->> 'typ', '') <> 'krank' or left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von', '9999'), 10) < v_heute)))
                   group by 1 having count(*) = 1) z
           where x.quelle_id = z.q and x.zurueckgezogen_am is null and x.typ in ('antrag_neu', 'tausch', 'tausch_anfrage') and coalesce(x.an, '') <> 'dispo:lohn'
             and (not z.weg or x.gelesen_am is not null or x.created_at < p_jetzt - interval '1 day');
          get diagnostics k = row_count; n := n + k;
        end if;
      exception when others then null;   -- livre illisible : rien n'est fermé
      end;
    end loop;
  end if;
  -- c) la tâche est finie
  if exists (select 1 from public.notifications y where y.zurueckgezogen_am is null and y.typ in ('aufgabe_erinnerung', 'aufgabe_faellig', 'aufgabe_zugewiesen')) then
    begin
      select nullif(a.value, '')::jsonb -> 'todos' into v from public.app_state a where a.key = 'state:koordination';
      if pg_catalog.jsonb_typeof(v) = 'array' then
        with zu as (select e ->> 'id' id from pg_catalog.jsonb_array_elements(v) e where coalesce(e ->> 'id', '') <> '' group by 1 having bool_and(e ->> 'status' in ('erledigt', 'geprueft', 'storniert', 'verworfen')))
        update public.notifications x set zurueckgezogen_am = p_jetzt, daten = coalesce(x.daten, '{}'::jsonb) || pg_catalog.jsonb_build_object('zurueck_grund', 'erledigt', 'zurueck_weil', 'die Aufgabe fertig ist')
          from zu where x.zurueckgezogen_am is null and x.typ in ('aufgabe_erinnerung', 'aufgabe_faellig', 'aufgabe_zugewiesen')
           and (x.quelle_id = 'aufgabe:' || zu.id || ':erinnerung' or starts_with(x.quelle_id, 'aufgabe-zugewiesen:' || zu.id || ':'));
        get diagnostics k = row_count; n := n + k;
      end if;
    exception when others then null;
    end;
  end if;
  perform pg_catalog.set_config('josan.intern', v_intern, true);
  return n;
end;
$$;
revoke all on function public.signale_faelle_zu_1223(timestamptz) from public, anon, authenticated;
grant execute on function public.signale_faelle_zu_1223(timestamptz) to service_role;
create or replace function public.signale_faelle_zu_2_1223(p_jetzt timestamptz default now())
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_grenze date := ((p_jetzt at time zone 'Europe/Berlin') - interval '12 hours')::date;
  v_intern text := coalesce(pg_catalog.current_setting('josan.intern', true), '');
  v_karte jsonb;
  v jsonb;
  f record;
  n int := 0;
  k int;
begin
  select c.value into v_karte from public.app_config c where c.key = 'read_from';
  if coalesce(v_karte ->> 'zwilling:meldungen_ablegen_1223', '') <> 'an' then return 0; end if;
  perform pg_catalog.set_config('josan.intern', 'on', true);
  -- a) le destinataire a répondu dans le même fil, après la Meldung
  for f in select distinct y.ziel ->> 'konvId' konv from public.notifications y where y.typ = 'chat_nachricht' and y.zurueckgezogen_am is null and y.an like 'dispo:%' and y.an <> 'dispo:lohn' and coalesce(y.ziel ->> 'konvId', '') <> '' limit 200 loop
    begin
      select nullif(a.value, '')::jsonb -> 'messages' into v from public.app_state a where a.key = 'chat:konv:' || f.konv;
      if pg_catalog.jsonb_typeof(v) = 'array' then
        update public.notifications x set zurueckgezogen_am = p_jetzt, daten = coalesce(x.daten, '{}'::jsonb) || pg_catalog.jsonb_build_object('zurueck_grund', 'erledigt', 'zurueck_weil', 'du im Gespräch geantwortet hast')
         where x.typ = 'chat_nachricht' and x.zurueckgezogen_am is null and x.an like 'dispo:%' and x.an <> 'dispo:lohn' and x.ziel ->> 'konvId' = f.konv
           and exists (select 1 from pg_catalog.jsonb_array_elements(v) m where 'dispo:' || (m ->> 'vonRolle') = x.an and m ->> 'ts' ~ '^\d{4}-\d{2}-\d{2}T' and (m ->> 'ts')::timestamptz > x.created_at
                        and x.quelle_id not like '%:' || (m ->> 'id') || ':%');
        get diagnostics k = row_count; n := n + k;
      end if;
    exception when others then null;
    end;
  end loop;
  -- b) le Ziel est jugé
  if exists (select 1 from public.notifications y where y.typ = 'ziel_rueckmeldung' and y.zurueckgezogen_am is null) then
    begin
      select nullif(a.value, '')::jsonb -> 'ziele' into v from public.app_state a where a.key = 'state:koordination';
      if pg_catalog.jsonb_typeof(v) = 'array' then
        update public.notifications x set zurueckgezogen_am = p_jetzt, daten = coalesce(x.daten, '{}'::jsonb) || pg_catalog.jsonb_build_object('zurueck_grund', 'erledigt', 'zurueck_weil', 'das Ziel geprüft ist')
         where x.typ = 'ziel_rueckmeldung' and x.zurueckgezogen_am is null and coalesce(x.an, '') <> 'dispo:lohn'
           and x.quelle_id in (select 'ziel:' || (e ->> 'id') || ':rueckmeldung' from pg_catalog.jsonb_array_elements(v) e where coalesce(e ->> 'id', '') <> '' group by e ->> 'id' having bool_and(coalesce(e ->> 'status', '') in ('erreicht', 'verfehlt', 'unzureichend')));
        get diagnostics k = row_count; n := n + k;
      end if;
    exception when others then null;
    end;
  end if;
  -- c) un Notfall lu, le jour est passé
  update public.notifications x set zurueckgezogen_am = p_jetzt, daten = coalesce(x.daten, '{}'::jsonb) || pg_catalog.jsonb_build_object('zurueck_grund', 'vorbei', 'zurueck_weil', 'er gelesen ist und die Schicht vorbei ist')
   where x.typ = 'ma_notfall' and x.zurueckgezogen_am is null and x.gelesen_am is not null and (x.created_at at time zone 'Europe/Berlin')::date < v_grenze;
  get diagnostics k = row_count; n := n + k;
  perform pg_catalog.set_config('josan.intern', v_intern, true);
  return n;
end;
$$;
revoke all on function public.signale_faelle_zu_2_1223(timestamptz) from public, anon, authenticated;
grant execute on function public.signale_faelle_zu_2_1223(timestamptz) to service_role;
drop function if exists public.signal_antrag_sache(text);
