-- =============================================================================
-- INVERSE de 20261128430000_tagesbericht_auto_erinnerung.sql (HOTFIX TB-28, C). Jamais joué d'office.
-- La clé read_from["tagesbericht:auto_erinnerung_1128"] absente suffit à tout éteindre ; ceci retire en plus les jobs,
-- les déclencheurs et les fonctions. Les cloches déjà posées RESTENT (aucun DELETE) : on les retire, on ne les efface pas.
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(j.jobname) from cron.job j
     where j.jobname in ('tagesbericht-auto-erinnerung-nachmittag', 'tagesbericht-auto-erinnerung-morgen');
  end if;
end $$;
drop trigger if exists tagesbericht_eintraege_auto_erinnerung_1128 on public.tagesbericht_eintraege;
drop trigger if exists tagesbericht_tage_auto_erinnerung_1128 on public.tagesbericht_tage;
drop function if exists public.tagesbericht_auto_erinnerung_nachziehen_1128();
drop function if exists public.tagesbericht_auto_erinnerung_1128(text, date);
drop function if exists public.tagesbericht_auto_glocke_1128(uuid, date, boolean, boolean);
drop function if exists public.tagesbericht_auto_offen_1128(uuid, date, boolean);
drop function if exists public.tagesbericht_auto_tag_faellig_1128(uuid, date);
drop function if exists public.tagesbericht_auto_erinnerung_an_1128();
-- les cloches vivantes : retirées (jamais supprimées)
do $$
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications set zurueckgezogen_am = now()
   where quelle_id = 'tagesbericht:auto-erinnerung' and zurueckgezogen_am is null;
  perform set_config('josan.intern', '', true);
end $$;
