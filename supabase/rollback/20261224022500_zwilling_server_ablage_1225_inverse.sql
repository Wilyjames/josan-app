-- Inverse de 20261224022500 : le rendez-vous ne fait plus que les rappels, l'app reste seule à faire ces deux rangements. Ce qui est fait reste.
do $do$ begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null and exists (select 1 from cron.job where jobname = 'zwilling-server-rappel') then
    perform cron.schedule('zwilling-server-rappel', '4-59/15 * * * *', $c$ select public.zwilling_server_rappel(now()) $c$);
  end if;
end $do$;
drop function if exists public.zwilling_server_ablage(timestamptz);
drop function if exists public.zwilling_ablage_schreiben(public.zwilling_auftraege, timestamptz);
drop function if exists public.zwilling_ablage_faelle(text);
