-- =============================================================================
-- LOT S2 (03.11.2026, Sicherheit & Server-Hygiene) — KEIN PIN MEHR IM JOURNAL.
-- =============================================================================
-- BEFUND (nur lesend, Prod 03.11.2026) :
--  · 287 Zeilen in public.event_log (payload : mitarbeiter.update /
--    mitarbeiter.insert, audit_zeile kopiert die GANZE Zeile, `pin` inklusive ;
--    53 in event_log_2026_09, 234 in event_log_2026_10). vorher/nachher : 0.
--    Staging : 0.
--  · Kopien in den Sicherungen : public.sicherung_tabellen (1 Zeile, Kopie
--    event_log vom 02.10), s0x_sicherung._backup_stammdaten_block_20261027
--    (1), s0x_sicherung._backup_dublette_rbz4cl6_20261027 (1) ;
--    s0x_sicherung._backup_mitarbeiter_ohne_fiche_20261026.pin : 0 gefüllt.
--  · Die Anmeldung per PIN ist seit Release 3.2 (27.10) tot : der Client liest
--    keinen PIN mehr (Login.onDispo / onMA lehnen ab, src/legacy/App.jsx).
--
-- WAS (Entscheid Inhaber 03.11 : « PIN = retirer + masquer ») :
--  ① public.s2_geheim_maskieren(jsonb, text[]) : ersetzt rekursiv jeden NICHT
--     LEEREN Wert (Text oder Zahl) eines der genannten Schlüssel durch "***".
--     public.s2_pin_text_maskieren(text) : dasselbe in einem Text, der JSON
--     trägt (roh oder als escapter String im String).
--  ② trg_00_geheim_maskieren BEFORE INSERT OR UPDATE OF payload, vorher,
--     nachher ON public.event_log : maskiert pin / dispoPin in payload,
--     vorher, nachher ; für tabelle = 'push_subscriptions' zusätzlich endpoint,
--     p256dh, auth (das Audit M4, 20261103180350, schreibt diese Tabelle ins
--     Journal — ein Abo-Schlüssel gehört nicht in einen lesbaren Verlauf).
--     MUSS VOR supabase/nur-produktion/20261027_pins_entfernen.mjs liegen : das
--     Leeren von mitarbeiter.pin schreibt über audit_zeile die ALTE Zeile ins
--     Journal.
--  ③ EINMALIG : die vorhandenen Zeilen von event_log und jeder Text-/JSON-
--     Spalte der Sicherungs-Schemata s0x_sicherung, sicherung,
--     befaehigung_sicherung sowie public.sicherung_tabellen werden maskiert ;
--     eine Spalte namens `pin` in einer Sicherung wird NULL. Nur Zeilen, die
--     ein Muster tragen, werden geschrieben. Rejouierbar : beim zweiten Lauf
--     trägt keine Zeile mehr das Muster (0 geschrieben).
--
-- NICHT GEÄNDERT : app:stammdaten, kv_zeilen, public.mitarbeiter (das macht das
--  Skript nur-produktion/20261027_pins_entfernen.mjs), keine Policy, kein
--  Recht an einer Tabelle, audit_zeile bleibt.
--
-- ROLLBACK : drop trigger if exists trg_00_geheim_maskieren on public.event_log;
--   drop function if exists public.s2_event_log_geheim_trg();
--   drop function if exists public.s2_pin_text_maskieren(text);
--   drop function if exists public.s2_geheim_maskieren(jsonb, text[]);
--   (die maskierten Werte kommen NICHT zurück — gewollt.)
-- Bank : src/__tests__/s2/s2-pin-maskieren-pglite.test.js
-- =============================================================================

create or replace function public.s2_geheim_maskieren(p jsonb, p_schluessel text[] default array['pin', 'dispoPin'])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  k text;
  v jsonb;
  aus jsonb;
begin
  if p is null then
    return null;
  end if;
  if jsonb_typeof(p) = 'object' then
    aus := '{}'::jsonb;
    for k, v in select e.key, e.value from jsonb_each(p) e loop
      if k = any (p_schluessel) and jsonb_typeof(v) in ('string', 'number')
         and nullif(v #>> '{}', '') is not null and (v #>> '{}') <> '***' then
        aus := aus || jsonb_build_object(k, '***');
      else
        aus := aus || jsonb_build_object(k, public.s2_geheim_maskieren(v, p_schluessel));
      end if;
    end loop;
    return aus;
  elsif jsonb_typeof(p) = 'array' then
    return coalesce((select jsonb_agg(public.s2_geheim_maskieren(x, p_schluessel) order by n)
                       from jsonb_array_elements(p) with ordinality t(x, n)), '[]'::jsonb);
  elsif jsonb_typeof(p) = 'string' and 'pin' = any (p_schluessel)
        and (p #>> '{}') ~ '\\?"(pin|dispoPin)\\?"' then
    -- ein JSON-Text IM String (z. B. ein KV-Wert, als Text abgelegt)
    return to_jsonb(public.s2_pin_text_maskieren(p #>> '{}'));
  end if;
  return p;
end $$;

create or replace function public.s2_pin_text_maskieren(p text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select regexp_replace(
           regexp_replace(
             regexp_replace(p,
               -- roh : "pin": "1234"  /  "pin": 1234
               '("(pin|dispoPin)"\s*:\s*)("[^"*][^"]*"|"\*[^"*][^"]*"|[0-9]+)', '\1"***"', 'g'),
             -- escapt : \"pin\": \"1234\"
             '(\\"(pin|dispoPin)\\"\s*:\s*)(\\"[^"\\*][^"\\]*\\"|[0-9]+)', '\1\\"***\\"', 'g'),
           -- doppelt escapt : \\\"pin\\\": \\\"1234\\\"
           '(\\\\\\"(pin|dispoPin)\\\\\\"\s*:\s*)(\\\\\\"[^"\\*][^"\\]*\\\\\\")', '\1\\\\\\"***\\\\\\"', 'g')
$$;

revoke all on function public.s2_geheim_maskieren(jsonb, text[]) from public, anon;
revoke all on function public.s2_pin_text_maskieren(text) from public, anon;
-- Der Auslöser läuft mit den Rechten dessen, der schreibt (verlauf_anhaengen,
-- log_event : Definer ; ein direkter INSERT : authenticated).
grant execute on function public.s2_geheim_maskieren(jsonb, text[]) to authenticated, service_role;
grant execute on function public.s2_pin_text_maskieren(text) to authenticated, service_role;

create or replace function public.s2_event_log_geheim_trg()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.payload is not null and new.payload::text ~ '"(pin|dispoPin)\\?"' then
    new.payload := public.s2_geheim_maskieren(new.payload, array['pin', 'dispoPin']);
  end if;
  if new.payload is not null and new.tabelle = 'push_subscriptions' then
    new.payload := public.s2_geheim_maskieren(new.payload, array['endpoint', 'p256dh', 'auth']);
  end if;
  if new.vorher ~ '"(pin|dispoPin)\\?"' then
    new.vorher := public.s2_pin_text_maskieren(new.vorher);
  end if;
  if new.nachher ~ '"(pin|dispoPin)\\?"' then
    new.nachher := public.s2_pin_text_maskieren(new.nachher);
  end if;
  return new;
end $$;
revoke all on function public.s2_event_log_geheim_trg() from public, anon;

drop trigger if exists trg_00_geheim_maskieren on public.event_log;
create trigger trg_00_geheim_maskieren
  before insert or update of payload, vorher, nachher on public.event_log
  for each row execute function public.s2_event_log_geheim_trg();

-- ③ EINMALIG : was schon da ist.
do $s2$
declare
  -- ein nicht leerer, noch nicht maskierter Wert hinter pin / dispoPin
  v_muster constant text := '\\?"(pin|dispoPin)\\?"\s*:\s*(\\?"[^"\\*]|[0-9])';
  v_n bigint;
  v_gesamt bigint := 0;
  r record;
begin
  update public.event_log
     set payload = public.s2_geheim_maskieren(payload, array['pin', 'dispoPin'])
   where payload::text ~ v_muster;
  get diagnostics v_n = row_count;
  raise notice 'S2 PIN : event_log.payload maskiert : %', v_n;
  update public.event_log set vorher = public.s2_pin_text_maskieren(vorher) where vorher ~ v_muster;
  get diagnostics v_n = row_count;
  raise notice 'S2 PIN : event_log.vorher maskiert : %', v_n;
  update public.event_log set nachher = public.s2_pin_text_maskieren(nachher) where nachher ~ v_muster;
  get diagnostics v_n = row_count;
  raise notice 'S2 PIN : event_log.nachher maskiert : %', v_n;

  for r in
    select c.table_schema s, c.table_name t, c.column_name col, c.data_type typ
      from information_schema.columns c
      join information_schema.tables tb
        on tb.table_schema = c.table_schema and tb.table_name = c.table_name and tb.table_type = 'BASE TABLE'
     where (c.table_schema in ('s0x_sicherung', 'sicherung', 'befaehigung_sicherung')
            or (c.table_schema = 'public' and c.table_name = 'sicherung_tabellen'))
       and (c.data_type in ('text', 'json', 'jsonb', 'character varying'))
     order by 1, 2, 3
  loop
    if r.col = 'pin' and r.typ in ('text', 'character varying') then
      execute format('update %I.%I set %I = null where nullif(%I, %L) is not null', r.s, r.t, r.col, r.col, '');
    elsif r.typ = 'jsonb' then
      execute format('update %I.%I set %I = public.s2_geheim_maskieren(%I, array[''pin'', ''dispoPin'']) where %I::text ~ %L',
                     r.s, r.t, r.col, r.col, r.col, v_muster);
    elsif r.typ = 'json' then
      execute format('update %I.%I set %I = public.s2_geheim_maskieren(%I::jsonb, array[''pin'', ''dispoPin''])::json where %I::text ~ %L',
                     r.s, r.t, r.col, r.col, r.col, v_muster);
    else
      execute format('update %I.%I set %I = public.s2_pin_text_maskieren(%I) where %I ~ %L',
                     r.s, r.t, r.col, r.col, r.col, v_muster);
    end if;
    get diagnostics v_n = row_count;
    if v_n > 0 then
      raise notice 'S2 PIN : %.%.% maskiert : %', r.s, r.t, r.col, v_n;
      v_gesamt := v_gesamt + v_n;
    end if;
  end loop;
  raise notice 'S2 PIN : Sicherungen maskiert : % Zeile(n)', v_gesamt;
end $s2$;
