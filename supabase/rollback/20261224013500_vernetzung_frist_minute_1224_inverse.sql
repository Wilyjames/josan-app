-- INVERSE de 20261224013500_vernetzung_frist_minute_1224 : la fonction d'avant (20261217120400), le job de nouveau toutes les 15 min. Rejouable.
create or replace function public.vernetzung_tick()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  n int := 0;
begin
  if not public.vernetzung_ausfuehrer_an() then return 0; end if;
  update public.zwilling_auftraege set status = 'faellig' where status = 'einspruch_frist' and einspruch_bis <= now();
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.vernetzung_tick() from public, anon, authenticated;
grant execute on function public.vernetzung_tick() to service_role;
drop function if exists public.vernetzung_naechste_frist(text[]);
do $$
begin
  if exists (select 1 from pg_catalog.pg_namespace where nspname = 'cron') then
    if exists (select 1 from cron.job where jobname = 'vernetzung-tick') then
      perform cron.schedule('vernetzung-tick', '*/15 * * * *', 'select public.vernetzung_tick()');
    end if;
  end if;
end;
$$;
