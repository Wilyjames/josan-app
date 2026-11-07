-- ============================================================
--  07.11.2026 · TEAM-CHAT PHASE 2 · T2-k — DER TAKT DER AUTO-ERINNERUNG.
--  Entscheid A (bus 20261107T093554Z-A-B_t2k-23pv) : in der Plage von B.t2k,
--  alle 15 Minuten, Name « team-anforderung-auto-erinnern ».
--  Die Funktion (20261108203000) ist je Empfänger und Stufe einmalig
--  (auto_vor_am / auto_nach_am) : ein doppelter Lauf klingelt nicht zweimal.
--  Mit Takt 15 min geht « 2 h vor der Frist » zwischen 2 h und 1 h 45 vorher.
--  IDEMPOTENT : ein Job gleichen Namens wird zuerst abgemeldet, dann neu gesetzt.
--  Ohne pg_cron (Banc, lokale Welt) : nur ein Hinweis.
--  ROLLBACK :
--    select cron.unschedule('team-anforderung-auto-erinnern');
-- ============================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'team-anforderung-auto-erinnern') then
      perform cron.unschedule('team-anforderung-auto-erinnern');
    end if;
    perform cron.schedule('team-anforderung-auto-erinnern', '*/15 * * * *',
      $job$select public.team_anforderung_auto_erinnern()$job$);
  else
    raise notice 'pg_cron absent — job "team-anforderung-auto-erinnern" à activer au staging/prod.';
  end if;
end $$;
