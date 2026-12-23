-- =============================================================================
-- INVERSE de 20261223652000_jumeau_katalog_vertragsdaten_1223.sql. La ligne ajoutée du catalogue part ; rien d'autre n'est touché.
-- =============================================================================
do $vertragsdaten_inv$
begin
  if to_regclass('public.jumeau_katalog_1216') is not null then
    delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'projekte_ablauf_projekt_aufsetzen' and k.nr = 7;
  end if;
end
$vertragsdaten_inv$;
