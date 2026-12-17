-- =============================================================================
-- INVERSE de 20261217420100 · C20 — rend EXECUTE à PUBLIC sur les trois fonctions de 20261216300000 (leur état d'avant).
-- Aucune donnée touchée. service_role n'a jamais perdu son droit.
-- =============================================================================
do $c20i$
declare
  f text;
begin
  foreach f in array array[
    'public.signale_v2_an()',
    'public.signale_v2_vor_einfuegen()',
    'public.signale_v2_stufe(text,timestamp with time zone,timestamp with time zone)'
  ] loop
    if to_regprocedure(f) is not null then
      execute format('grant execute on function %s to public', f);
    end if;
  end loop;
end
$c20i$;
