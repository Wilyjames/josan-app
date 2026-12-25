-- =============================================================================
-- 20261224022400 · LIVE (25.12.2026, ZWILLING-SMART-2) — EINE NEUE ZEILE IM JOURNAL : WER DAS BAND « LIVE » OFFEN HAT, ERFÄHRT ES SOFORT.
--   Bisher : das Journal (public.event_log) meldete nichts ; ein offener Schirm musste im Takt nachfragen.
--   ① ein eigenes Thema « verlauf » (Broadcast, privat) : jedes angemeldete Konto darf es hören. Die Nachricht ist LEER : kein Name, kein Bereich, kein Wert. Sie sagt nur
--      « neu lesen » ; gelesen wird durch verlauf_seite, mit den Rechten und Masken der Person.
--   ② ein Auslöser nach dem Einfügen : ein Signal, nur für Zeilen des Verlaufs, höchstens eines je Transaktion.
--   Schlüssel zwilling:live_1225, AUS : kein Signal. Kein Recht, keine Zeile, keine Funktion von gestern wird geändert. Ein Fehler beim Senden hält das Schreiben nie auf.
--   Noch einmal ausführbar. Inverse : supabase/rollback/20261224022400_live_signal_1225_inverse.sql.
--   Bank : src/modules/zwillingNeu/live/__tests__/live-signal-1225-pglite.test.js
-- =============================================================================
do $$
begin
  if to_regclass('realtime.messages') is null then return; end if;
  execute 'drop policy if exists verlauf_signal_lesen on realtime.messages';
  execute $p$create policy verlauf_signal_lesen on realtime.messages for select to authenticated
    using (extension = 'broadcast' and (select realtime.topic()) = 'verlauf' and auth.uid() is not null)$p$;
end $$;

create or replace function public.verlauf_live_melden()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(current_setting('josan.verlauf_live', true), '') = '1' then return null; end if;   -- in dieser Transaktion schon gesagt
  if coalesce((select value ->> 'zwilling:live_1225' from public.app_config where key = 'read_from'), '') <> 'an' then return null; end if;
  if not exists (select 1 from neu where quelle_key = 'verlauf') then return null; end if;
  perform set_config('josan.verlauf_live', '1', true);
  if to_regprocedure('realtime.send(jsonb,text,text,boolean)') is null then return null; end if;
  begin
    execute 'select realtime.send($1, $2, $3, true)' using '{}'::jsonb, 'neu', 'verlauf';
  exception when others then
    null;
  end;
  return null;
end;
$$;
revoke all on function public.verlauf_live_melden() from public, anon, authenticated;

drop trigger if exists trg_97_verlauf_live on public.event_log;
create trigger trg_97_verlauf_live after insert on public.event_log
  referencing new table as neu for each statement execute function public.verlauf_live_melden();
