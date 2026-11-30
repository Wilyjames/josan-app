-- =============================================================================
-- VAGUE 4 · G3 (30.11.2026) — DER OFFENE PLANUNGSFALL KLINGELT BEIM EINSATZLEITER,
-- BIS ER GEKLÄRT IST. Schalter read_from["bestaetigung:planungsfall_erinnerung_1130"],
-- AUS bei der Pose (Schlüssel fehlt) : nur "an" schaltet ein.
-- =============================================================================
-- Wortlaut (Eigentümerin, 30.11) : « pour le 2 envoie la cloche au einsatzleiter jusqu'à ce qu'il corrige ».
-- Die 2 = die Planungsfälle in state:planungsfaelle, die seit dem 24.10 und dem 13.11 auf « offen » stehen
-- (gemessen in prod, Aggregate). F3 (bestaetigung:planungsfaelle_alle_1130, an) zeigt sie im Board ; es
-- fehlte der Anstoß : keine Glocke erinnert daran.
--
-- REGEL « OFFEN » : dieselbe wie das Board (planungsfaelleAlle.js#offeneFaelleAlleWochen) :
--  Element von state:planungsfaelle mit id und status = "offen".
--
-- GLOCKE : je offenem Fall EINE Glocke je Berliner Tag an « dispo:einsatzleiter »,
--  quelle_id planungsfall-offen:<fallId>:<JJJJ-MM-TT>, typ « abwesenheit_konflikt » (der Typ, den der
--  Client beim Entstehen des Falls an dieselbe Adresse schickt, bestaetigung/absenz.js#abwesenheitNotif),
--  prioritaet wichtig, ziel {view:"unbest"} (dasselbe Ziel : das Bestätigungs-Board, Abschnitt
--  « Offen aus anderen Wochen » unter F3, oder die Fälle der Woche). Text ohne Namen, ohne beschreibung :
--  « Planungsfall offen seit TT.MM.JJJJ (Schicht Wt TT.MM.JJJJ) — bitte klären oder schließen. »
--  Empfänger : glocke_empfaenger('dispo:einsatzleiter') — wie glocke_senden ; keine Umleitung
--  « ohne App-Konto » (die gilt nur für ma:<id>). Garde n°1064 : eine zurückgezogene Zeile lebt nicht
--  identisch wieder auf, wenn glocke:keine_auferstehung_1064 = an.
--  Die neue Tagesglocke zieht die Glocken der Vortage DESSELBEN Falls zurück ; ein Fall, der nicht mehr
--  offen ist oder verschwunden ist → alle seine Glocken zurück. Immer zurueckgezogen_am, nie DELETE.
--  Derselbe Tag noch einmal : nichts wird geschrieben (Inhalt gleich → kein Upsert).
--  Nie nachts (nur 7–21 Uhr Berlin, wie PS-03 20261107180100). Quelle fehlt / unlesbar → nichts wird
--  gefegt (n°266 : nie auf einer ungelesenen Quelle aufräumen).
--
-- TAKT : eigener pg_cron-Job « planungsfall-offen-erinnern », stündlich '13 * * * *' (wie PS-03 ein
--  eigener Job : waechter_uhr_ticken bleibt UNVERÄNDERT, sein Prod-Körper muss nicht neu ausgegeben
--  werden). Stündlich, damit die erste Tagesglocke um ~07:13 Berlin kommt und ein geschlossener Fall
--  binnen einer Stunde still wird ; die anderen Läufe des Tages schreiben nichts. AUS : der Job läuft
--  leer ({lauf:"aus"}).
--
-- RECHTE : SECURITY DEFINER, search_path leer ; EXECUTE nur service_role (der Job läuft als Eigentümer).
-- IDEMPOTENT : create or replace ; cron.schedule ersetzt einen Job gleichen Namens.
-- ROLLBACK : supabase/rollback/20261130197000_planungsfall_offen_erinnerung.rollback.sql
-- Bank : src/__tests__/v4-g3/planungsfall-offen-erinnerung-pglite.test.js
-- Fiche : docs/schalter/bestaetigung-planungsfall-erinnerung-1130.md
-- =============================================================================

create or replace function public.planungsfall_offen_erinnern(p_jetzt timestamptz default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute  date := (coalesce(p_jetzt, pg_catalog.now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, pg_catalog.now()) at time zone 'Europe/Berlin'))::int;
  v_an constant text := 'dispo:einsatzleiter';
  v_wt constant text[] := array['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  v_1064 boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);
  v_roh text; v_faelle jsonb; f jsonb; e uuid; v_id uuid;
  v_fall text; v_basis text; v_quelle text; v_seit text; v_schicht text; v_text text;
  v_m text[]; v_ende date; v_day int;
  v_lebend text[] := '{}'; v_offen int := 0; v_geschr int := 0; v_empf int := 0; v_zurueck int := 0; v_n int;
begin
  if not coalesce((select c.value ->> 'bestaetigung:planungsfall_erinnerung_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return pg_catalog.jsonb_build_object('lauf', 'aus');
  end if;
  if v_stunde < 7 or v_stunde >= 21 then
    return pg_catalog.jsonb_build_object('lauf', 'nacht', 'stunde', v_stunde);
  end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:planungsfaelle';
  if v_roh is null then
    return pg_catalog.jsonb_build_object('lauf', 'leer', 'grund', 'state:planungsfaelle fehlt');
  end if;
  begin
    v_faelle := pg_catalog.regexp_replace(v_roh, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb;
  exception when others then
    return pg_catalog.jsonb_build_object('lauf', 'quelle_unlesbar');
  end;
  if pg_catalog.jsonb_typeof(v_faelle) is distinct from 'array' then
    return pg_catalog.jsonb_build_object('lauf', 'quelle_unlesbar');
  end if;

  perform pg_catalog.set_config('josan.intern', 'on', true);   -- die Spaltenwache lässt den Server selbst durch
  for f in select x from pg_catalog.jsonb_array_elements(v_faelle) x
            where pg_catalog.jsonb_typeof(x) = 'object' and pg_catalog.jsonb_typeof(x -> 'id') = 'string'
              and coalesce(x ->> 'id', '') <> '' and x ->> 'status' = 'offen'
  loop
    v_fall := f ->> 'id';
    v_basis := 'planungsfall-offen:' || v_fall || ':';
    v_quelle := v_basis || pg_catalog.to_char(v_heute, 'YYYY-MM-DD');
    v_lebend := v_lebend || v_basis;
    v_offen := v_offen + 1;
    -- « seit » : created_at, Berliner Datum
    v_seit := null;
    if coalesce(f ->> 'created_at', '') ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}' then
      begin
        v_seit := pg_catalog.to_char(((f ->> 'created_at')::timestamptz at time zone 'Europe/Berlin'), 'DD.MM.YYYY');
      exception when others then v_seit := null;
      end;
    end if;
    -- die Schicht : Wochen-Tag « TT.MM-TT.MM.JJ » (Mo–So) + day (0 = Montag)
    v_schicht := null;
    v_m := pg_catalog.regexp_match(coalesce(f ->> 'tag', ''), '^\d{2}\.\d{2}-(\d{2})\.(\d{2})\.(\d{2})$');
    if v_m is not null and coalesce(f ->> 'day', '') ~ '^[0-6]$' then
      begin
        v_ende := pg_catalog.make_date(2000 + v_m[3]::int, v_m[2]::int, v_m[1]::int);
        v_day := (f ->> 'day')::int;
        v_schicht := 'Schicht ' || v_wt[v_day + 1] || ' ' || pg_catalog.to_char(v_ende - 6 + v_day, 'DD.MM.YYYY');
      exception when others then v_schicht := null;
      end;
    end if;
    if v_schicht is null and coalesce(f ->> 'tag', '') <> '' then
      v_schicht := 'Woche ' || pg_catalog.left(f ->> 'tag', 40);
    end if;
    v_text := 'Planungsfall offen seit ' || coalesce(v_seit, '?')
      || coalesce(' (' || v_schicht || ')', '') || ' — bitte klären oder schließen.';

    for e in select public.glocke_empfaenger(v_an) loop
      v_empf := v_empf + 1; v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
      values (e, v_an, 'abwesenheit_konflikt', 'wichtig'::public.notification_prioritaet, 'Planungsfall offen', v_text,
              pg_catalog.jsonb_build_object('view', 'unbest'),
              pg_catalog.jsonb_build_object('planungsfall', v_fall, 'tag', pg_catalog.to_char(v_heute, 'YYYY-MM-DD')),
              v_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        deadline = excluded.deadline, daten = excluded.daten, absender_id = excluded.absender_id,
        created_at = pg_catalog.now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                              excluded.ziel, excluded.daten, excluded.deadline)
         or (n.zurueckgezogen_am is not null and not v_1064)   -- n°1064 : keine Auferstehung im Gleichen
      returning n.id into v_id;
      if v_id is not null then v_geschr := v_geschr + 1; end if;
    end loop;

    -- die neue Tagesglocke zieht die der Vortage desselben Falls zurück
    update public.notifications n set zurueckgezogen_am = pg_catalog.now()
     where n.zurueckgezogen_am is null
       and pg_catalog.left(n.quelle_id, pg_catalog.length(v_basis)) = v_basis
       and n.quelle_id <> v_quelle;
    get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  end loop;

  -- nicht mehr offen / verschwunden → alle seine Glocken zurück
  update public.notifications n set zurueckgezogen_am = pg_catalog.now()
   where n.zurueckgezogen_am is null
     and n.quelle_id like 'planungsfall-offen:%'
     and not exists (select 1 from pg_catalog.unnest(v_lebend) b where pg_catalog.left(n.quelle_id, pg_catalog.length(b)) = b);
  get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  perform pg_catalog.set_config('josan.intern', '', true);
  return pg_catalog.jsonb_build_object('lauf', 'gelaufen', 'tag', pg_catalog.to_char(v_heute, 'YYYY-MM-DD'),
    'offen', v_offen, 'empfaenger', v_empf, 'geschrieben', v_geschr, 'zurueckgezogen', v_zurueck);
end $$;
revoke all on function public.planungsfall_offen_erinnern(timestamptz) from public, anon, authenticated;
grant execute on function public.planungsfall_offen_erinnern(timestamptz) to service_role;
comment on function public.planungsfall_offen_erinnern(timestamptz) is
  'Vague 4 G3 (30.11.2026) : je offenem Planungsfall (state:planungsfaelle, status offen) eine Glocke je Berliner Tag an dispo:einsatzleiter (planungsfall-offen:<fallId>:<Tag>), Vortage und geschlossene Fälle zurückgezogen, nie nachts, Garde 1064. Schalter read_from["bestaetigung:planungsfall_erinnerung_1130"] = "an", AUS bei der Pose.';

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('planungsfall-offen-erinnern', '13 * * * *',
      $job$select public.planungsfall_offen_erinnern()$job$);
  else
    raise notice 'pg_cron absent — job "planungsfall-offen-erinnern" à activer au staging/prod.';
  end if;
end $$;
