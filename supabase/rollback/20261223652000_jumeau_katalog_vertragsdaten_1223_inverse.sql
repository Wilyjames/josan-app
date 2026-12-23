-- =============================================================================
-- INVERSE de 20261223652000_jumeau_katalog_vertragsdaten_1223.sql. La ligne ajoutée du catalogue part, celle de 20261223181000 revient ; rien d'autre n'est touché.
-- =============================================================================
do $vertragsdaten_inv$
begin
  if to_regclass('public.jumeau_katalog_1216') is not null then
    delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'projekte_ablauf_projekt_aufsetzen' and k.nr = 7;
    insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
      ('projekte_vertragsdaten', 'Vertragsdaten', 1, 'Vertragsdaten: Vertragsdaten Speichern', 'projektmanager', array['statistiker']::text[], null)
    on conflict do nothing;
  end if;
end
$vertragsdaten_inv$;
