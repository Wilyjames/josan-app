-- =============================================================================
-- INVERSE de 20261218100000_c24_alt_weg_tor_rechte.sql : EXECUTE rendu à PUBLIC sur alt_ablauf_weg_tor() (l'état de
-- 20261217201900).
-- =============================================================================

do $c24i$
begin
  if to_regprocedure('public.alt_ablauf_weg_tor()') is not null then
    grant execute on function public.alt_ablauf_weg_tor() to public;
  end if;
end
$c24i$;
