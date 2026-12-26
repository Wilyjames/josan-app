-- =============================================================================
-- INVERSE de 20261226011200_jumeau_katalog_files_lauf_1226.sql. La ligne revient telle que 20261216400000 l'a posée ; une ligne
-- présente n'est pas touchée.
-- =============================================================================
do $files_lauf_inv$
begin
  if to_regclass('public.jumeau_katalog_1216') is not null then
    insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
      ('lib_files', 'Files', 3, 'Files: Lauf', 'verwaltung', array['teamleiter', 'einsatzleiter', 'lnb', 'kraftstoff', 'fuhrpark']::text[], null)
    on conflict do nothing;
  end if;
end
$files_lauf_inv$;
