-- =============================================================================
-- INVERSE de 20261224017900_jumeau_katalog_einsatz_freigabe_2.sql. Le catalogue revient à l'état de 20261224017500 : un seul pas, « zurücknehmen ».
-- =============================================================================
do $einsatzfreigabe2_inv$
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;
  delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'd4_verwaltung_einsatz_freigabe' and k.nr = 2;
  update public.jumeau_katalog_1216 k set titel = 'Einsatz-Freigabe-Entscheidung zurücknehmen' where k.ablauf_id = 'd4_verwaltung_einsatz_freigabe' and k.nr = 1;
end
$einsatzfreigabe2_inv$;
