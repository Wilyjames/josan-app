-- Inverse von 20261224018300 : kein Signal mehr bei einer geänderten Einstellung ; kein Wert wird angefasst. Noch einmal ausführbar.
do $$
declare
  t text;
begin
  if to_regprocedure('public.zwilling_einstellung_tabellen()') is null then return; end if;
  foreach t in array public.zwilling_einstellung_tabellen() loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop trigger if exists trg_97_zwilling_einstellung_ein on public.%I', t);
    execute format('drop trigger if exists trg_97_zwilling_einstellung_neu on public.%I', t);
    execute format('drop trigger if exists trg_97_zwilling_einstellung_weg on public.%I', t);
  end loop;
end $$;
drop function if exists public.zwilling_einstellung_melden();
drop function if exists public.zwilling_einstellung_tabellen();
do $$
begin
  if to_regclass('realtime.messages') is not null then execute 'drop policy if exists zwilling_einstellung_lesen on realtime.messages'; end if;
end $$;
