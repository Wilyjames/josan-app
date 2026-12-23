-- =============================================================================
-- 20261223652000_jumeau_katalog_vertragsdaten_1223 · GARDES 23.12.2026 — DELTA « dazu » après 20261216400000 (en prod, jamais réécrite ;
-- liste des deltas : scripts/adapt-jumeau-1216/deltas-1218.mjs). Écrite, NON POSÉE.
-- La dissection D2 a rangé le geste « Art des Auftrags und Vertragspriorität setzen » (projekte/components/ProjektAuftrag.jsx, porte
-- projekte/vertragsdaten.js, clé planspiel:konzept_auftrag_daten_1222) au pas 2 de l'Ablauf « Projekt aufsetzen », après « Projekt anlegen » :
-- le catalogue du code a UN pas de plus, et les pas 2 à 6 de la base y sont les pas 3 à 7.
--  · la ligne « projekte_vertragsdaten » de 20261223181000 (même geste, Ablauf à part) part.
--  · les renvois « id#nr » suivent leur pas (netz_motor_stufen, netz_schutz_klassen, signale_v2_plan) : un niveau réglé reste sur le même geste.
--  · jumeau_katalog_1216 : les pas 2 à 6 avancent d'un numéro (du dernier au premier), puis le pas 2 est ajouté, tel que le générateur le tire du code.
-- Données du catalogue seulement ; aucune fonction, aucun schéma, aucun droit, aucune clé, aucune paie. Idempotente : le pas neuf déjà là → rien.
-- Inverse : supabase/rollback/20261223652000_jumeau_katalog_vertragsdaten_1223_inverse.sql.
-- =============================================================================
do $vertragsdaten$
declare n int;
begin
  if to_regclass('public.jumeau_katalog_1216') is null or to_regclass('public.netz_motor_stufen') is null
    or to_regclass('public.netz_schutz_klassen') is null or to_regclass('public.signale_v2_plan') is null then return; end if;
  -- 20261223181000 (h97b) faisait du même geste un Ablauf à part : une seule place dans le catalogue
  delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'projekte_vertragsdaten';
  if not exists (select 1 from public.jumeau_katalog_1216 k where k.ablauf_id = 'projekte_ablauf_projekt_aufsetzen') then return; end if;
  if exists (select 1 from public.jumeau_katalog_1216 k where k.ablauf_id = 'projekte_ablauf_projekt_aufsetzen' and k.titel = 'Art des Auftrags und Vertragspriorität setzen') then return; end if;
  for n in reverse 6..2 loop
    update public.jumeau_katalog_1216 k set nr = n + 1 where k.ablauf_id = 'projekte_ablauf_projekt_aufsetzen' and k.nr = n;
    update public.netz_motor_stufen s set element = 'projekte_ablauf_projekt_aufsetzen#' || (n + 1) where s.art = 'schritt' and s.element = 'projekte_ablauf_projekt_aufsetzen#' || n;
    update public.netz_schutz_klassen s set element = 'projekte_ablauf_projekt_aufsetzen#' || (n + 1) where s.art = 'schritt' and s.element = 'projekte_ablauf_projekt_aufsetzen#' || n;
    update public.signale_v2_plan p set ablauf = 'projekte_ablauf_projekt_aufsetzen#' || (n + 1) where p.ablauf = 'projekte_ablauf_projekt_aufsetzen#' || n;
  end loop;
  insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
    ('projekte_ablauf_projekt_aufsetzen', 'Projekt aufsetzen: anlegen, Baustellen zuordnen, Soll, Preise, Machbarkeit', 2, 'Art des Auftrags und Vertragspriorität setzen', 'projektmanager', array['master', 'chefin']::text[], null);
end
$vertragsdaten$;
