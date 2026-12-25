-- =============================================================================
-- 20261224019300 · REGLER-100 N° 2 (25.12.2026, ZWILLING-SMART-3) — EINE EINSTELLUNG ÄNDERT SICH : DIE ANDEREN GERÄTE ERFAHREN ES SOFORT.
--   Bisher : das zweite Gerät behielt die alten Fristen bis zu zehn Minuten, und die Tabellen der Stufen und Schwellen meldeten gar nichts.
--   ① ein eigenes Thema « zwilling_einstellung » (Broadcast, privat) : jedes angemeldete Konto darf es hören. Die Nachricht ist LEER, sie sagt nur « neu lesen » ;
--      gelesen wird durch die Türen von gestern, mit den Rechten der Person.
--   ② auf jeder Tabelle mit Einstellungen des Zwillings drei Auslöser : ein Signal, nur wenn sich wirklich ein Wert geändert hat, höchstens eines je Transaktion.
--   Schlüssel zwilling:einstellung_sofort_1225, AUS : kein Signal. Kein Wert, keine Stufe, kein Recht wird geändert. Ein Fehler beim Senden hält das Schreiben nie auf.
--   Noch einmal ausführbar. Inverse : supabase/rollback/20261224019300_zwilling_einstellung_sofort_1225_inverse.sql.
--   Bank : src/__tests__/smart-srv/einstellung-sofort-1225-pglite.test.js
-- =============================================================================
do $$
begin
  if to_regclass('realtime.messages') is null then return; end if;
  execute 'drop policy if exists zwilling_einstellung_lesen on realtime.messages';
  execute $p$create policy zwilling_einstellung_lesen on realtime.messages for select to authenticated
    using (extension = 'broadcast' and (select realtime.topic()) = 'zwilling_einstellung' and auth.uid() is not null)$p$;
end $$;

create or replace function public.zwilling_einstellung_tabellen()
returns text[] language sql immutable set search_path = '' as $$
  select array['zwilling_frist', 'zwilling_soll', 'zwilling_regler_soll', 'zwilling_profilziel_soll', 'zwilling_schwelle_zahl', 'zwilling_stufe5', 'zwilling_autonomie',
               'zwilling_selbststaendigkeit', 'zwilling_ablauf_stufe', 'zwilling_schutz_regler', 'netz_motor_stufen', 'netz_motor_einstellungen', 'netz_signal_schwellen'];
$$;
revoke all on function public.zwilling_einstellung_tabellen() from public, anon, authenticated;
grant execute on function public.zwilling_einstellung_tabellen() to service_role;

create or replace function public.zwilling_einstellung_melden()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_neu boolean := false;
  -- Zeitstempel und Messungen sind keine Einstellung
  v_ohne text[] := array['geaendert_am', 'geaendert_von', 'geprueft_am', 'geprueft', 'gemessen_am', 'letzte_am'];
begin
  if coalesce(current_setting('josan.zwilling_einstellung', true), '') = '1' then return null; end if;   -- in dieser Transaktion schon gesagt
  if coalesce((select value ->> 'zwilling:einstellung_sofort_1225' from public.app_config where key = 'read_from'), '') <> 'an' then return null; end if;
  if tg_op = 'INSERT' then
    select exists (select 1 from neu) into v_neu;
  elsif tg_op = 'DELETE' then
    select exists (select 1 from alt) into v_neu;
  else
    select exists (select to_jsonb(n) - v_ohne from neu n except select to_jsonb(o) - v_ohne from alt o) into v_neu;
  end if;
  if not v_neu then return null; end if;
  perform set_config('josan.zwilling_einstellung', '1', true);
  if to_regprocedure('realtime.send(jsonb,text,text,boolean)') is null then return null; end if;
  begin
    execute 'select realtime.send($1, $2, $3, true)' using '{}'::jsonb, 'geaendert', 'zwilling_einstellung';
  exception when others then
    null;
  end;
  return null;
end;
$$;
revoke all on function public.zwilling_einstellung_melden() from public, anon, authenticated;

do $$
declare
  t text;
begin
  foreach t in array public.zwilling_einstellung_tabellen() loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop trigger if exists trg_97_zwilling_einstellung_ein on public.%I', t);
    execute format('drop trigger if exists trg_97_zwilling_einstellung_neu on public.%I', t);
    execute format('drop trigger if exists trg_97_zwilling_einstellung_weg on public.%I', t);
    execute format('create trigger trg_97_zwilling_einstellung_ein after insert on public.%I referencing new table as neu for each statement execute function public.zwilling_einstellung_melden()', t);
    execute format('create trigger trg_97_zwilling_einstellung_neu after update on public.%I referencing old table as alt new table as neu for each statement execute function public.zwilling_einstellung_melden()', t);
    execute format('create trigger trg_97_zwilling_einstellung_weg after delete on public.%I referencing old table as alt for each statement execute function public.zwilling_einstellung_melden()', t);
  end loop;
end $$;
