-- Inverse de 20261224017600 : la tâche, les portes et la table disparaissent. L'app garde ses lignes sur l'appareil.
do $cron$
begin
  if to_regprocedure('cron.unschedule(text)') is not null then
    if exists (select 1 from cron.job where jobname = 'zwilling-geprueft-weg') then perform cron.unschedule('zwilling-geprueft-weg'); end if;
  end if;
end $cron$;
drop function if exists public.zwilling_geprueft_tausch(jsonb);
drop function if exists public.zwilling_geprueft_weg();
drop function if exists public.zwilling_geprueft_sicht(text, text);
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'zwilling_geprueft'; end if;
end $kl$;
drop table if exists public.zwilling_geprueft;
