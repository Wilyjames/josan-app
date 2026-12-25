-- Inverse von 20261224022400 : das Journal meldet nichts mehr ; keine Zeile wird angefasst. Noch einmal ausführbar.
drop trigger if exists trg_97_verlauf_live on public.event_log;
drop function if exists public.verlauf_live_melden();
do $$
begin
  if to_regclass('realtime.messages') is not null then execute 'drop policy if exists verlauf_signal_lesen on realtime.messages'; end if;
end $$;
