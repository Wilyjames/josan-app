-- C2-STUFE4 (23.12.2026, ordre COORD2 17:27) — LES CLOCHES DES ANTRÄGE SE FERMENT CHEZ TOUS, PAS SEULEMENT CHEZ LA VERWALTUNG. À poser après 20261223147600.
-- Le défaut (147400) : la cloche d'un Antrag s'appelle « antrag:<id> » chez la Verwaltung, « antrag:<id>:gf » à la direction, « antrag:<id>:p:<profil> » ailleurs
-- (antraege/logic.js, antragGlockenId). 147400 comparait l'identifiant entier : hors de la Verwaltung, rien ne se fermait.
--   ① signal_antrag_sache(q)  : l'Antrag que nomme la cloche, sans la fin.
--   ② signale_faelle_zu_1223  : la même fonction, avec ①, et un Antrag mis à la corbeille se ferme aussi.
--   ③ signale_faelle_zu_2_1223 : en plus c) un Notfall passé que quelqu'un du bureau a vu ; d) un Antrag qui n'est plus dans aucun livre ; e) les mois anciens de la statistique.
-- Mêmes crons, même clé zwilling:meldungen_ablegen_1223. Rien n'est effacé, chaque Meldung garde sa raison.
-- Inverse : supabase/rollback/20261223147700_signale_faelle_genau_1223_inverse.sql · Banc : src/modules/signale1216/__tests__/signal-faelle-zu-2-1223-pglite.test.js
-- Contrôle AVANT d'allumer la clé (lecture seule) : prets/C2-INFO-FAELLE-offen-geregelt.sql ; après : select typ, daten ->> 'zurueck_weil' weil, count(*) from public.notifications where daten ->> 'zurueck_weil' is not null group by 1, 2 order by 3 desc;

create or replace function public.signal_antrag_sache(p_quelle text)
returns text language sql immutable set search_path = '' as $$
  select pg_catalog.regexp_replace(pg_catalog.regexp_replace(p_quelle, ':sv2:[^:]+$', ''), '^(antrag:.+):(lohn|gf|p:[^:]+)$', '\1')
$$;
revoke all on function public.signal_antrag_sache(text) from public, anon, authenticated;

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
            from (select 'antrag:' || (e ->> 'id') q, bool_and(e ->> 'status' in ('zurueckgezogen', 'storniert', 'entfallen') or e ->> 'geloescht' = 'true') weg,
                         min(case when e ->> 'geloescht' = 'true' then 'der Antrag gelöscht ist' when e ->> 'status' in ('zurueckgezogen', 'storniert', 'entfallen') then 'der Antrag zurückgenommen ist' else 'der Antrag entschieden ist' end) weil
                    from pg_catalog.jsonb_array_elements(v) e
                   where coalesce(e ->> 'id', '') <> '' and (e ->> 'geloescht' = 'true' or e ->> 'status' in ('zurueckgezogen', 'storniert', 'entfallen', 'abgelehnt')
                      or (e ->> 'status' in ('genehmigt', 'umgesetzt', 'erledigt', 'abgezogen') and (coalesce(e ->> 'typ', '') <> 'krank' or left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von', '9999'), 10) < v_heute)))
                   group by 1 having count(*) = 1) z
           where public.signal_antrag_sache(x.quelle_id) = z.q and x.zurueckgezogen_am is null and x.typ in ('antrag_neu', 'tausch', 'tausch_anfrage') and coalesce(x.an, '') <> 'dispo:lohn'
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
         and not exists (select 1 from pg_catalog.jsonb_array_elements(v || w) e where 'antrag:' || (e ->> 'id') = public.signal_antrag_sache(x.quelle_id));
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
