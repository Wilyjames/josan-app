-- =============================================================================
-- INVERSE de 20261223620000 : app_config.value de nouveau comprimée (STORAGE EXTENDED), la carte réécrite une fois, même valeur.
-- =============================================================================
do $srv2$
declare
  v_alt jsonb;
  v_trg record;
  v_timeout text := current_setting('lock_timeout');
begin
  perform set_config('lock_timeout', '5s', true);
  lock table public.app_config in access exclusive mode;
  alter table public.app_config alter column value set storage extended;
  select value into v_alt from public.app_config where key = 'read_from';
  if found then
    create temp table srv2_trg_620000 on commit drop as
      select tgname, tgenabled from pg_catalog.pg_trigger where tgrelid = 'public.app_config'::regclass and not tgisinternal and tgenabled <> 'D';
    for v_trg in select * from srv2_trg_620000 loop execute format('alter table public.app_config disable trigger %I', v_trg.tgname); end loop;
    update public.app_config set value = (value::text)::jsonb where key = 'read_from';
    for v_trg in select * from srv2_trg_620000 loop
      execute format('alter table public.app_config enable %s trigger %I',
                     case v_trg.tgenabled when 'A' then 'always' when 'R' then 'replica' else '' end, v_trg.tgname);
    end loop;
    drop table srv2_trg_620000;
    if (select value from public.app_config where key = 'read_from') is distinct from v_alt then
      raise exception '20261223620000 : la carte a changé pendant la réécriture, rien n''est posé';
    end if;
  end if;
  perform set_config('lock_timeout', v_timeout, true);
end
$srv2$;
