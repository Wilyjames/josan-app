-- Inverse de 20261223147000 : le job, puis les fonctions. Aucune donnée n'est touchée : ce que le serveur a écrit
-- (statut, cas, Verlauf) a la forme exacte de ce qu'écrit l'app et reste valable. À jouer APRÈS les inverses de 147100 et suivantes
-- (elles se servent de stufe4_bereich_haelt et stufe4_kv).
do $do$
begin
  if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
     and exists (select 1 from cron.job where jobname = 'abwesenheit-abgleich-server') then
    perform cron.unschedule('abwesenheit-abgleich-server');
  end if;
end $do$;
drop function if exists public.abwesenheit_abgleich_ticken(timestamptz);
drop function if exists public.abwesenheit_abgleich_konflikte(timestamptz, jsonb, jsonb, jsonb, jsonb, jsonb);
drop function if exists public.stufe4_norm(text);
drop function if exists public.stufe4_kv(text, jsonb);
drop function if exists public.stufe4_bereich_haelt(text);
