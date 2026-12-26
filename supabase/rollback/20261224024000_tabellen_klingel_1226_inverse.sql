-- Inverse zu 20261224024000_tabellen_klingel_1226 : die Auslöser, die Funktionen und die Policy gehen ; keine Zeile ändert sich. Noch einmal ausführbar.
do $$
declare z record;
begin
  for z in select c.relname, t.tgname from pg_catalog.pg_trigger t join pg_catalog.pg_class c on c.oid = t.tgrelid join pg_catalog.pg_namespace n on n.oid = c.relnamespace
            where n.nspname = 'public' and t.tgname in ('trg_98_klingel_ein', 'trg_98_klingel_neu', 'trg_98_klingel_weg') and not t.tgisinternal loop
    execute format('drop trigger if exists %I on public.%I', z.tgname, z.relname);
  end loop;
  if to_regclass('realtime.messages') is not null then execute 'drop policy if exists tabellen_klingel_lesen on realtime.messages'; end if;
end $$;
drop function if exists public.tabellen_klingel_melden();
drop function if exists public.glocke_klingel_melden();
drop function if exists public.tabellen_klingel_liste();
drop function if exists public.tabellen_klingel_buero();
drop function if exists public.tabellen_klingel_an();
