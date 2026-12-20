-- =============================================================================
-- INVERSE de 20261220060000_jumeau_katalog_lernen_d6.sql (ROUGES 1220). La ligne ajoutée du catalogue part ; rien d'autre n'est touché.
-- =============================================================================
do $lernen_d6_inv$
begin
  if to_regclass('public.jumeau_katalog_1216') is not null then
    delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'd6_v2_lernen_lektion_entscheiden' and k.nr = 1;
  end if;
end
$lernen_d6_inv$;
