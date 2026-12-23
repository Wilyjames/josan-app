-- C2-STUFE4 (23.12.2026, ordre COORD2) — « RÉGLÉ » VEUT DIRE LA MÊME CHOSE PARTOUT. À poser après 20261223147300.
-- La même règle que src/modules/signale1216/signalErledigt.js : réglé = l'affaire est réglée dans les données, lire n'est pas régler (un banc
-- compare les deux, cas par cas).
--   ① signal_einsatz_tag(ziel)  : le jour de la Schicht que la Meldung nomme (weekTag « 21.12-27.12.26 » et jour 0 à 6, ou datum) ; sinon null.
--   ② signal_offen_1223(…)      : la Meldung attend-elle encore quelque chose ?
--   ③ signale_faelle_zu_1223(h) : retire les Meldungen dont l'affaire est réglée, avec « zurueck_grund » et « zurueck_weil » ; jamais effacées.
--        a) la Schicht qu'elles préparaient est passée depuis 12 heures ; b) l'Antrag est tranché (state:antraege, state:sonstige_antraege) ;
--        c) la tâche est finie (state:koordination). Livre illisible ou affaire introuvable : rien n'est fermé. Jamais dispo:lohn. 1 000 par passage.
--      S'ajoute à zwilling_meldungen_erledigt (20261223143200, C2-BLOCKADEN), sous LA MÊME clé zwilling:meldungen_ablegen_1223. Aucune sorte en double.
--   ④ la Sammelmeldung, sous la clé signale:ein_name_1223 : ce qui est à faire d'abord, l'Auskunft à part, et rien de réglé. AUS : 147300 telle quelle.
-- Cron : signale-faelle-zu, une fois par heure (minute 27).
-- Inverse : supabase/rollback/20261223147400_signale_erledigt_1223_inverse.sql · Banc : src/modules/signale1216/__tests__/signal-erledigt-server-1223-pglite.test.js
-- Contrôle (lecture seule) : ce que le passage a fermé, par sorte et par raison :
--   select typ, daten ->> 'zurueck_weil' weil, count(*) from public.notifications where daten ->> 'zurueck_weil' is not null group by 1, 2 order by 3 desc;

create or replace function public.signal_einsatz_tag(p_ziel jsonb)
returns date language plpgsql immutable set search_path = '' as $$
declare
  w text;
  m text[];
  t int;
  ende date;
begin
  if p_ziel is null or pg_catalog.jsonb_typeof(p_ziel) <> 'object' then return null; end if;
  w := case when p_ziel ->> 'weekTag' ~ '^\d[^-]*-' then p_ziel ->> 'weekTag' when pg_catalog.jsonb_typeof(p_ziel -> 'tag') = 'string' and p_ziel ->> 'tag' ~ '^\d[^-]*-' then p_ziel ->> 'tag' end;
  if w is not null then
    m := pg_catalog.regexp_match(w, '-\s*(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})');
    if m is null then return null; end if;
    ende := pg_catalog.make_date(case when length(m[3]) = 2 then 2000 + m[3]::int else m[3]::int end, m[2]::int, m[1]::int);
    t := case when pg_catalog.jsonb_typeof(p_ziel -> 'tag') = 'number' then (p_ziel ->> 'tag')::numeric::int when pg_catalog.jsonb_typeof(p_ziel -> 'd') = 'number' then (p_ziel ->> 'd')::numeric::int end;
    return case when t between 0 and 6 then ende - 6 + t else ende end;
  end if;
  return pg_catalog.substring(p_ziel ->> 'datum', '^\d{4}-\d{2}-\d{2}')::date;
exception when others then return null;
end;
$$;
revoke all on function public.signal_einsatz_tag(jsonb) from public, anon, authenticated;

create or replace function public.signal_schicht_vorbei_typen()
returns text[] language sql immutable set search_path = '' as $$
  select array['bestaetigung_erinnerung', 'bestaetigung_offen', 'bestaetigung_zurueckgenommen', 'schicht_zuweisung', 'schicht_kritisch', 'schicht_abgelehnt_ohne_ersatz', 
      'schicht_ohne_ersatz', 'schicht_ohne_ersatz_eskalation', 'team_posten_ohne_loesung', 'planungsfall_offen', 'verfuegbarkeit_anfrage', 'verfuegbarkeit_beantwortet', 
      'tausch_umsetzen', 'fahrt_nach_planaenderung', 'fahrgemeinschaft_abgelehnt', 'fahrgemeinschaft_adresse_pruefen', 'fahrgemeinschaft_bestaetigung_aufgehoben', 'fahrgemeinschaft_fahrer_ausgefallen', 
      'fahrgemeinschaft_fahrer_fehlt', 'fahrgemeinschaft_fahrzeug_problem', 'fahrgemeinschaft_passagier_offen', 'fahrgemeinschaft_vorschlag', 'material_geplant', 'material_nicht_bereit', 
      'unterkunft_bedarf_offen', 'unterkunft_suche_offen', 'v2_freigabe_neu_pruefen']::text[]
$$;
revoke all on function public.signal_schicht_vorbei_typen() from public, anon, authenticated;

create or replace function public.signal_ohne_schluss_typen()
returns text[] language sql immutable set search_path = '' as $$
  select array['adresse_pruefen', 'assistent_wache_eingetreten', 'aufgabe_organisation', 'bericht_gemeldet', 'buero_pruefung', 'kraftstoff_fehlendes_geld', 
      'kraftstoff_rueckzahlung', 'krank_aus_durchfuehrung', 'krank_im_urlaub', 'ln_abgelehnt', 'ln_abgelehnt_eskalation', 'ln_akzeptanz_zurueck', 
      'ln_akzeptiert', 'ln_entkoppelt', 'ln_eskalation', 'ln_kw_geoeffnet', 'ln_unterwegs_reexamen', 'material_baustelle_entfallen', 
      'material_offen_nach_austritt', 'material_uebergabe_fehlgeschlagen', 'material_verbrauch_abweichend', 'nachtrag_abrechenbar', 'psa_lieferung_storniert', 'schicht_nicht_durchgefuehrt', 
      'schicht_problem', 'tankbeleg_differenz', 'tankbeleg_korrektur', 'urlaub_freigabe', 'whatsapp_rueckmeldung']::text[]
$$;
revoke all on function public.signal_ohne_schluss_typen() from public, anon, authenticated;

create or replace function public.signal_offen_1223(p_typ text, p_prioritaet text, p_ziel jsonb, p_gelesen timestamptz, p_bestaetigt timestamptz, p_zurueck timestamptz, p_tag date)
returns boolean language sql stable set search_path = '' as $$
  select case
    when p_bestaetigt is not null or p_zurueck is not null then false
    when p_typ = any (public.signal_schicht_vorbei_typen()) and public.signal_einsatz_tag(p_ziel) < p_tag then false
    when p_gelesen is null or lower(btrim(coalesce(p_prioritaet, ''))) = 'kritisch' then true
    when lower(btrim(coalesce(p_prioritaet, ''))) = 'info' or p_typ = any (public.signal_ohne_schluss_typen()) then false
    else coalesce((select not x.auskunft from public.signal_namen_1223() x where x.typ = p_typ), btrim(coalesce(p_prioritaet, '')) = '')
  end;
$$;
revoke all on function public.signal_offen_1223(text, text, jsonb, timestamptz, timestamptz, timestamptz, date) from public, anon, authenticated;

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

create or replace function public.signale_v2_digest_zustellen()
returns int language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  v_n int := 0;
  v_ein boolean := coalesce((select c.value ->> 'signale:ein_name_1223' from public.app_config c where c.key = 'read_from'), '') = 'an';
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
begin
  if not public.signale_v2_an() then return 0; end if;
  perform set_config('josan.intern', 'on', true);
  with offen as (
    select n.empfaenger_id, coalesce(x.name, 'Weitere Meldung') t, v_ein and coalesce(x.auskunft, false) wissen, count(*) k
      from public.notifications n
      left join public.signal_namen_1223() x on x.typ = n.daten ->> 'signal_typ'
     where n.daten ->> 'signal_kanal' = 'digest' and n.created_at > now() - interval '1 day'
       and case when v_ein then public.signal_offen_1223(n.typ, n.prioritaet::text, n.ziel, n.gelesen_am, n.bestaetigt_am, n.zurueckgezogen_am, v_tag) else n.gelesen_am is null end
     group by 1, 2, 3
  ), je as (
    select empfaenger_id, sum(k)::int summe, coalesce(sum(k) filter (where not wissen), 0)::int tun, coalesce(sum(k) filter (where wissen), 0)::int nur,
           string_agg(k || ' × ' || t, ', ' order by k desc, t) filter (where not wissen) liste, string_agg(k || ' × ' || t, ', ' order by k desc, t) filter (where wissen) liste_nur
      from offen group by 1
  ), neu as (
    insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id)
    select je.empfaenger_id, 'konto:' || je.empfaenger_id, 'signal_sammlung', 'info',
           'Deine Sammelmeldung: ' || case when not v_ein then je.summe || ' offen' else concat_ws(', ', case when je.tun > 0 then je.tun || ' zu tun' end, case when je.nur > 0 then je.nur || ' zur Kenntnis' end) end,
           case when not v_ein then je.liste else concat_ws('. ', 'Zu tun: ' || je.liste, 'Nur zur Kenntnis: ' || je.liste_nur) end, '{"view":"notifications"}'::jsonb,
           jsonb_build_object('signal_kanal', 'sofort', 'signal_typ', 'signal_sammlung'),
           'sv2-digest:' || je.empfaenger_id || ':' || (now() at time zone 'Europe/Berlin')::date
      from je
    on conflict do nothing
    returning 1
  )
  select count(*) into v_n from neu;
  return v_n;
end;
$$;
revoke all on function public.signale_v2_digest_zustellen() from public, anon, authenticated;

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('signale-faelle-zu', '27 * * * *', $c$ select public.signale_faelle_zu_1223(now()) $c$);
  else
    raise notice 'pg_cron absent — job "signale-faelle-zu" à planifier au staging/prod.';
  end if;
end
$job$;
