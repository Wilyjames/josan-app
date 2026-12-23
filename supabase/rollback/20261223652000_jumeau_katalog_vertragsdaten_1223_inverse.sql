-- =============================================================================
-- INVERSE de 20261223652000_jumeau_katalog_vertragsdaten_1223.sql. Le pas 2 ajouté part, les pas 3 à 7 reprennent les numéros 2 à 6 ; rien d'autre n'est touché.
-- =============================================================================
do $vertragsdaten_inv$
declare n int;
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;
  -- un niveau posé sur le pas 2 lui-même part avec lui
  delete from public.netz_motor_stufen s where s.art = 'schritt' and s.element = 'projekte_ablauf_projekt_aufsetzen#2'
    and exists (select 1 from public.jumeau_katalog_1216 k where k.ablauf_id = 'projekte_ablauf_projekt_aufsetzen' and k.nr = 2 and k.titel = 'Art des Auftrags und Vertragspriorität setzen');
  delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'projekte_ablauf_projekt_aufsetzen' and k.nr = 2 and k.titel = 'Art des Auftrags und Vertragspriorität setzen';
  if not found then return; end if;
  for n in 3..7 loop
    update public.jumeau_katalog_1216 k set nr = n - 1 where k.ablauf_id = 'projekte_ablauf_projekt_aufsetzen' and k.nr = n;
    update public.netz_motor_stufen s set element = 'projekte_ablauf_projekt_aufsetzen#' || (n - 1) where s.art = 'schritt' and s.element = 'projekte_ablauf_projekt_aufsetzen#' || n;
    update public.netz_schutz_klassen s set element = 'projekte_ablauf_projekt_aufsetzen#' || (n - 1) where s.art = 'schritt' and s.element = 'projekte_ablauf_projekt_aufsetzen#' || n;
    update public.signale_v2_plan p set ablauf = 'projekte_ablauf_projekt_aufsetzen#' || (n - 1) where p.ablauf = 'projekte_ablauf_projekt_aufsetzen#' || n;
  end loop;
  -- la ligne de 20261223181000 revient
  insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
    ('projekte_vertragsdaten', 'Vertragsdaten', 1, 'Vertragsdaten: Vertragsdaten Speichern', 'projektmanager', array['statistiker']::text[], null)
  on conflict do nothing;
end
$vertragsdaten_inv$;
