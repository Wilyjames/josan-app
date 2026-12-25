-- Inverse de 20261224019200 : la tâche, le déclencheur et les fonctions disparaissent ; les cloches encore vivantes sont retirées (jamais effacées), les coches restent.
do $cron$
begin
  if to_regprocedure('cron.unschedule(text)') is not null then
    if exists (select 1 from cron.job where jobname = 'tagesbericht-frist-erinnern') then perform cron.unschedule('tagesbericht-frist-erinnern'); end if;
  end if;
end $cron$;
drop trigger if exists tagesbericht_frist_erledigt_nachziehen_1225 on public.tagesbericht_frist_erledigt;
do $weg$
declare v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications set zurueckgezogen_am = now() where quelle_id = 'tagesbericht:frist-ueberfaellig' and zurueckgezogen_am is null;
  perform set_config('josan.intern', v_intern, true);
end $weg$;
drop function if exists public.tagesbericht_frist_nachziehen_1225();
drop function if exists public.tagesbericht_frist_erinnern_ticken_1225();
drop function if exists public.tagesbericht_frist_erinnern_1225(date);
drop function if exists public.tagesbericht_frist_text_1225(uuid, date);
drop function if exists public.tagesbericht_frist_glocke_1225(uuid, text, text, boolean, boolean, text);
drop function if exists public.tagesbericht_fristen_ueberfaellig_1225(date);
drop function if exists public.tagesbericht_frist_erinnern_an_1225();
