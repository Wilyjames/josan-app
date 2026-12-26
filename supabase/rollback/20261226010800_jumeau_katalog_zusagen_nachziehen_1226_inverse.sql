-- =============================================================================
-- INVERSE de 20261226010800_jumeau_katalog_zusagen_nachziehen_1226.sql. La ligne ajoutée du catalogue part ; rien d'autre n'est touché.
-- =============================================================================
do $zusagen_d6_inv$
begin
  if to_regclass('public.jumeau_katalog_1216') is not null then
    delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'd6_bestaetigung_zusagen_nachziehen' and k.nr = 1;
  end if;
end
$zusagen_d6_inv$;
