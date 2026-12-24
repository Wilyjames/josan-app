-- Inverse de 20261224005400 (Z1, 24.12.2026) : les deux lectures reprennent le work_mem de la session.
do $wm$
declare f text;
begin
  foreach f in array array['public.kv_zeilen_lesen(text[])', 'public.kv_tabellen_lesen(text[])'] loop
    if to_regprocedure(f) is not null then execute format('alter function %s reset work_mem', f); end if;
  end loop;
end
$wm$;
