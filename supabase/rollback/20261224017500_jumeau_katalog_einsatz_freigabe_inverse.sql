-- =============================================================================
-- INVERSE de 20261224017500_jumeau_katalog_einsatz_freigabe.sql. La ligne ajoutée du catalogue part ; rien d'autre n'est touché.
-- =============================================================================
do $einsatzfreigabe_inv$
begin
  if to_regclass('public.jumeau_katalog_1216') is not null then
    delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'd4_verwaltung_einsatz_freigabe' and k.nr = 1;
  end if;
end
$einsatzfreigabe_inv$;
