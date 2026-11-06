-- =============================================================================
-- LAUF 4 · ps01-conf2 · PS-03 (07.11.2026) — DIE EINSATZPLANUNG WIRD ERINNERT,
-- WENN EIN MITARBEITER SEINE SCHICHTEN NICHT BESTÄTIGT HAT.
-- =============================================================================
-- Wortlaut : « le Einsatzplaner doit pouvoir avoir la notification et il doit
--  avoir des rappels pour dire que tel mitarbeiter n'a pas bestätigt son
--  programme ». Bisher erreicht nur der Mitarbeiter selbst eine Erinnerung
--  (bestaetigung_erinnern, LAUF 4 · D4, Glocke « ma:<maId> »).
--
-- REGEL « OFFEN » : KEINE eigene — dieselbe wie D4,
--  bestaetigung_offen_anwesend(…) (20261106120600 / 20261106150200) : gesendet
--  (state:wa), Schicht in der Zukunft, nicht bestätigt / abgelehnt (state:conf2,
--  Altbestand state:conf), nicht durch eine GEWÄHRTE Abwesenheit gedeckt.
--  Die Quellen werden wie dort gelesen (gleiche Lehre bei Lesefehlern).
--
-- GLOCKE : je (Woche, Person) EINE Glocke an « dispo:einsatzleiter » (wie
--  abwesenheitNotif, src/modules/bestaetigung/absenz.js), typ
--  « bestaetigung_offen » (der Dispo-Typ, den der Client schon kennt :
--  notifications/logic.js « Erinnerung senden » → view « unbest »).
--  Schlüssel bestaetigung-ep:<tag>:<maId>:<stufe> ; ohne maId (Name ohne
--  Stammsatz — gerade DANN erreicht den MA keine Glocke) :
--  bestaetigung-ep:<tag>:n:<namens_schluessel>:<stufe>.
--  Stufe 1 ab Berliner Tag J+1 des ersten Sendens, Stufe 2 ab J+3 (wie D4) ;
--  Stufe 2 zieht Stufe 1 zurück. Text fest je Stufe + der Name aus dem Plan :
--  er ändert sich nicht von Lauf zu Lauf → e6_glocke_setzen klingelt nicht neu.
--  Bestätigt / abgelehnt / Schicht vorbei / abwesend → die Glocke wird
--  zurückgezogen. Neu gesendet (wa jünger als die Glocke) → zurück auf 0 (die Stufe 2 bleibt, wie D4).
--  Nie nachts (7–21 Uhr Berlin), Notschalter
--  read_from["bestaetigung:erinnerung_ep_server"] = "aus".
--
-- TAKT : eigener pg_cron-Job « bestaetigung-ep-erinnern », täglich 06:41 UTC —
--  ma_fristen_glocken (Objekt von ma-erreichbarkeit) bleibt UNVERÄNDERT.
--
-- IDEMPOTENT : create or replace ; cron.schedule ersetzt einen Job gleichen Namens.
-- ROLLBACK :
--   select cron.unschedule('bestaetigung-ep-erinnern');
--   drop function if exists public.bestaetigung_einsatzplanung_erinnern(timestamptz);
--   update public.notifications set zurueckgezogen_am = now()
--    where typ = 'bestaetigung_offen' and quelle_id like 'bestaetigung-ep:%' and zurueckgezogen_am is null;
-- Bank : src/__tests__/ps03/ps03-einsatzplanung-erinnerung-pglite.test.js
-- =============================================================================

create or replace function public.bestaetigung_einsatzplanung_erinnern(p_jetzt timestamptz default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now());
  v_heute date := (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin'))::int;
  v_an constant text := 'dispo:einsatzleiter';
  v_wa jsonb; v_conf2 jsonb; v_conf jsonb; v_text text; v_antr jsonb; v_frei jsonb; v_ohne jsonb;
  x record; r jsonb; v_basis text; v_wer text; v_stufe int; v_alt int; v_tage int; v_n int; v_grund text;
  v_personen int := 0; v_erinnert int := 0; v_unver int := 0; v_zurueck int := 0;
  v_lebend text[] := '{}';
begin
  if coalesce((select c.value ->> 'bestaetigung:erinnerung_ep_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if v_stunde < 7 or v_stunde >= 21 then
    return jsonb_build_object('lauf', 'nacht', 'stunde', v_stunde);
  end if;
  -- Quellen : dieselbe Lehre wie bestaetigung_erinnern (20261106150200).
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:wa';
    v_wa := v_text::jsonb;
    if jsonb_typeof(v_wa) <> 'object' then raise exception 'state:wa ist kein Objekt'; end if;
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g') into strict v_text from public.app_state a where a.key = 'state:conf2';
    v_conf2 := v_text::jsonb;
    if jsonb_typeof(v_conf2) <> 'object' then raise exception 'state:conf2 ist kein Objekt'; end if;
  exception when others then
    v_grund := left(sqlerrm, 300);
    perform public.log_event('bestaetigung_ep_erinnerung.quelle_unlesbar', 'app_state', null,
      jsonb_build_object('grund', v_grund, 'stunde', v_stunde));
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', v_grund, 'journalisiert', true);
  end;
  begin
    select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:wa_ohne') into v_ohne;
    if v_ohne is not null and jsonb_typeof(v_ohne) <> 'object' then v_ohne := null; end if;
  exception when others then v_ohne := null;
  end;
  v_wa := (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(v_wa) x(k, v) where left(k, 5) <> 'ohne:')
          || coalesce((select jsonb_object_agg('ohne:' || k, v) from jsonb_each(v_ohne) x(k, v) where jsonb_typeof(v) = 'string'), '{}'::jsonb);
  begin
    select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:conf'), '{}'::jsonb) into v_conf;
    if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
  exception when others then v_conf := '{}'::jsonb;
  end;
  begin
    select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:antraege'), '[]'::jsonb) into v_antr;
    if jsonb_typeof(v_antr) <> 'array' then v_antr := '[]'::jsonb; end if;
  exception when others then v_antr := '[]'::jsonb;
  end;
  begin
    select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:verwaltung') into v_frei;
    v_frei := case when jsonb_typeof(v_frei) = 'object' and jsonb_typeof(v_frei -> 'urlaubFreigaben') = 'object'
                   then v_frei -> 'urlaubFreigaben' else '{}'::jsonb end;
  exception when others then v_frei := null;
  end;

  perform set_config('josan.intern', 'on', true);
  for x in
    select o.tag, o.ma_id, min(o.wk) as wk, min(btrim(o.name)) as name, min(o.gesendet) as gesendet
      from public.bestaetigung_offen_anwesend(v_jetzt, v_wa, v_conf2, v_conf, v_antr, v_frei) o
     group by o.tag, o.ma_id, case when o.ma_id is null then o.wk end
  loop
    v_personen := v_personen + 1;
    v_wer := coalesce(x.ma_id, 'n:' || public.namens_schluessel(x.name));
    v_basis := 'bestaetigung-ep:' || x.tag || ':' || v_wer || ':';
    v_lebend := v_lebend || v_basis;
    -- neu gesendet : was vor dem letzten Senden klingelte, gilt nicht mehr
    update public.notifications n set zurueckgezogen_am = now()
     where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_offen'
       and left(n.quelle_id, length(v_basis)) = v_basis and n.created_at < x.gesendet
       and n.quelle_id <> v_basis || '2';                                    -- wie D4 : die letzte bleibt
    get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
    v_tage := v_heute - (x.gesendet at time zone 'Europe/Berlin')::date;
    v_stufe := case when v_tage >= 3 then 2 when v_tage >= 1 then 1 else 0 end;
    select max((substring(n.quelle_id from ':(\d+)$'))::int) into v_alt from public.notifications n
     where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_offen' and left(n.quelle_id, length(v_basis)) = v_basis;
    v_stufe := greatest(v_stufe, coalesce(v_alt, 0));
    if v_stufe = 0 then continue; end if;
    r := public.e6_glocke_setzen(v_an, v_basis || v_stufe, 'bestaetigung_offen', 'wichtig',
           case when v_stufe = 2 then 'Weiterhin unbestätigt: ' else 'Unbestätigt: ' end || coalesce(x.name, '?'),
           coalesce(x.name, '?') || ' hat die Schichten der Woche ' || x.tag || ' noch nicht bestätigt.',
           jsonb_build_object('view', 'unbest', 'weekTag', x.tag),
           jsonb_build_object('erinnerung', v_stufe, 'weekTag', x.tag, 'maId', x.ma_id));
    v_erinnert := v_erinnert + (r ->> 'geschrieben')::int;
    v_unver := v_unver + (r ->> 'unveraendert')::int;
    perform set_config('josan.intern', 'on', true);
    if v_stufe = 2 then
      update public.notifications n set zurueckgezogen_am = now()
       where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_offen' and n.quelle_id = v_basis || '1';
      get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
    end if;
  end loop;

  -- nichts mehr offen für diese Person / Woche → zurückziehen
  update public.notifications n set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_offen'
     and left(n.quelle_id, 16) = 'bestaetigung-ep:'
     and not exists (select 1 from unnest(v_lebend) b where left(n.quelle_id, length(b)) = b);
  get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'personen', v_personen, 'erinnert', v_erinnert,
    'unveraendert', v_unver, 'zurueckgezogen', v_zurueck);
end $$;
revoke all on function public.bestaetigung_einsatzplanung_erinnern(timestamptz) from public, anon, authenticated;
comment on function public.bestaetigung_einsatzplanung_erinnern(timestamptz) is
  'LAUF 4 · PS-03 (07.11.2026) : Erinnerung an die Einsatzplanung (dispo:einsatzleiter, typ bestaetigung_offen), je Woche und Person, die ihre gesendeten Schichten nicht bestätigt hat — Regel bestaetigung_offen_anwesend (D4), Stufe 1 ab J+1, Stufe 2 ab J+3, nie nachts. Notschalter : read_from["bestaetigung:erinnerung_ep_server"] = "aus".';

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('bestaetigung-ep-erinnern', '41 6 * * *',
      $job$select public.bestaetigung_einsatzplanung_erinnern()$job$);
  else
    raise notice 'pg_cron absent — job "bestaetigung-ep-erinnern" à activer au staging/prod.';
  end if;
end $$;
