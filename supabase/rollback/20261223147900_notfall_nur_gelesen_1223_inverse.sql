-- Inverse de 20261223147900 : la fonction de 147800, telle quelle. Éteindre d'abord zwilling:meldungen_ablegen_1223.
create or replace function public.signale_faelle_zu_2_1223(p_jetzt timestamptz default now())
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_grenze date := ((p_jetzt at time zone 'Europe/Berlin') - interval '12 hours')::date;
  v_intern text := coalesce(pg_catalog.current_setting('josan.intern', true), '');
  v_karte jsonb;
  v jsonb;
  w jsonb;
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
  -- c) un Notfall dont le jour est passé, et que quelqu'un du bureau a vu : lu par un des destinataires, ou une personne du bureau a écrit à l'intéressé dans les trois jours
  begin
    select nullif(a.value, '')::jsonb into v from public.app_state a where a.key = 'state:msgs';
  exception when others then v := null;
  end;
  if pg_catalog.jsonb_typeof(v) is distinct from 'array' then v := '[]'::jsonb; end if;
  update public.notifications x set zurueckgezogen_am = p_jetzt, daten = coalesce(x.daten, '{}'::jsonb) || pg_catalog.jsonb_build_object('zurueck_grund', 'vorbei', 'zurueck_weil', 'das Büro ihn gesehen hat und die Schicht vorbei ist')
   where x.typ = 'ma_notfall' and x.zurueckgezogen_am is null and (x.created_at at time zone 'Europe/Berlin')::date < v_grenze
     and (x.gelesen_am is not null
       or exists (select 1 from public.notifications y where y.typ = 'ma_notfall' and (y.gelesen_am is not null or y.bestaetigt_am is not null) and y.an like 'dispo:%' and x.quelle_id like 'ma-meldung:%'
                   and pg_catalog.split_part(y.quelle_id, ':', 2) = pg_catalog.split_part(x.quelle_id, ':', 2) and y.quelle_id like 'ma-meldung:%')
       or exists (select 1 from pg_catalog.jsonb_array_elements(v) ruf join pg_catalog.jsonb_array_elements(v) r on r ->> 'maId' = ruf ->> 'maId'
                   where x.quelle_id like 'ma-meldung:%' and ruf ->> 'id' = pg_catalog.split_part(x.quelle_id, ':', 2) and coalesce(ruf ->> 'maId', '') <> '' and r ->> 'from' = 'dispo' and r ->> 'topic' in ('allgemein', 'problem')
                     and coalesce(r ->> 'von', '') not in ('', 'Josan-Bahnbetrieb') and r ->> 'ts' ~ '^\d{4}-\d{2}-\d{2}T' and (r ->> 'ts')::timestamptz between x.created_at and x.created_at + interval '3 days'));
  get diagnostics k = row_count; n := n + k;
  -- d) l'Antrag n'est plus dans aucun des deux livres : seulement si les deux se lisent et ne sont pas vides, et après sept jours (un envoi en attente hors réseau)
  begin
    select nullif(a.value, '')::jsonb into v from public.app_state a where a.key = 'state:antraege';
    select nullif(a.value, '')::jsonb into w from public.app_state a where a.key = 'state:sonstige_antraege';
    if pg_catalog.jsonb_typeof(w) = 'object' then w := w -> 'antraege'; end if;
    if pg_catalog.jsonb_typeof(v) = 'array' and pg_catalog.jsonb_typeof(w) = 'array' and pg_catalog.jsonb_array_length(v) > 0 and pg_catalog.jsonb_array_length(w) > 0 then
      update public.notifications x set zurueckgezogen_am = p_jetzt, daten = coalesce(x.daten, '{}'::jsonb) || pg_catalog.jsonb_build_object('zurueck_grund', 'erledigt', 'zurueck_weil', 'es den Antrag nicht mehr gibt')
       where x.typ in ('antrag_neu', 'tausch', 'tausch_anfrage') and x.zurueckgezogen_am is null and x.quelle_id like 'antrag:%' and coalesce(x.an, '') <> 'dispo:lohn' and x.created_at < p_jetzt - interval '7 days'
         and not exists (select 1 from pg_catalog.jsonb_array_elements(v || w) e where 'antrag:' || pg_catalog.split_part(e ->> 'id', ':', 1) = public.signal_antrag_sache(x.quelle_id));
      get diagnostics k = row_count; n := n + k;
    end if;
  exception when others then null;
  end;
  -- e) des Schichten non confirmées d'un mois plus ancien que le mois dernier (« [2026-10] … ») ; la Meldung du mois en cours et du mois dernier reste
  update public.notifications x set zurueckgezogen_am = p_jetzt, daten = coalesce(x.daten, '{}'::jsonb) || pg_catalog.jsonb_build_object('zurueck_grund', 'vorbei', 'zurueck_weil', 'der Monat lange vorbei ist')
   where x.typ = 'statistik_daten_unvollstaendig' and x.zurueckgezogen_am is null and coalesce(x.an, '') <> 'dispo:lohn'
     and pg_catalog.substring(x.text, '^\[(\d{4}-\d{2})\]') < pg_catalog.to_char((p_jetzt at time zone 'Europe/Berlin') - interval '1 month', 'YYYY-MM');
  get diagnostics k = row_count; n := n + k;
  perform pg_catalog.set_config('josan.intern', v_intern, true);
  return n;
end;
$$;
revoke all on function public.signale_faelle_zu_2_1223(timestamptz) from public, anon, authenticated;
grant execute on function public.signale_faelle_zu_2_1223(timestamptz) to service_role;
