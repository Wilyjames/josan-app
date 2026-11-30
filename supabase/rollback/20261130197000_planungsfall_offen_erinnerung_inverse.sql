-- =============================================================================
-- INVERSE de 20261130197000_planungsfall_offen_erinnerung.sql — vague 4 G3, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE. ① la clé retirée ; ② le job déprogrammé ; ③ la fonction retirée ;
-- ④ les cloches planungsfall-offen:% encore actives retirées LOGIQUEMENT (zurueckgezogen_am, aucun DELETE).
-- Rejouable.
-- =============================================================================
update public.app_config set value = value - 'bestaetigung:planungsfall_erinnerung_1130' where key = 'read_from';

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'planungsfall-offen-erinnern') then
    perform cron.unschedule('planungsfall-offen-erinnern');
  end if;
end $$;

drop function if exists public.planungsfall_offen_erinnern(timestamptz);

do $$
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications set zurueckgezogen_am = now()
   where quelle_id like 'planungsfall-offen:%' and zurueckgezogen_am is null;
  perform set_config('josan.intern', '', true);
end $$;
