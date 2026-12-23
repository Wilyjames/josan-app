-- =============================================================================
-- INVERSE de 20261223181000_jumeau_katalog_vertragsdaten.sql. La ligne ajoutée du catalogue part ; rien d'autre n'est touché.
-- =============================================================================
do $vertragsdaten_inv$
begin
  if to_regclass('public.jumeau_katalog_1216') is not null then
    delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'projekte_vertragsdaten' and k.nr = 1;
  end if;
end
$vertragsdaten_inv$;
