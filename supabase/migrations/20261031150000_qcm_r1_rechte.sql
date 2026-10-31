-- =============================================================================
-- QCM LOS-R1 (30.10.2026, K1-QCM-LOS-B) — DROITS AJOUTÉS PAR LES ENTSCHEIDE DU
-- PROPRIÉTAIRE (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md). RIEN N'EST RETIRÉ.
-- =============================================================================
--  C5 b) « Seulement attribuer des tâches » — l'Einsatzleitung reçoit
--     « Alle Aufgaben » (ansicht.todosall), sa lecture (todos.alle_lesen,
--     couplage ansicht_rechte de 20261028030700) et le droit d'assigner de la
--     table todos (todos.zuweisen, policy todos_insert_zuweisen de
--     20260718400000). Les objectifs (ansicht.ziele, schreiben.ziele) restent
--     fermés : l'option a) « les deux » n'a pas été choisie.
--  B7 b) « Les deux » — « la paie voit les jours des congés » : le Lohn reçoit
--     le menu « Urlaub » (ansicht.urlaubverw ; il porte déjà urlaub.select,
--     seed_config 20260718990000:107) et, par le couplage menu → droit de
--     r35 A4 (20261029180500 : *.daten_lesen = porteurs du menu),
--     verwaltung.daten_lesen — il lisait déjà state:verwaltung en entier par
--     schreiben.abschluss (exception nommée de r35 A4) ;
--     « l'Administration approuve » : la Verwaltung
--     reçoit sonder.antrag_urlaub (décider un Urlaubsantrag).
--     L'ÉCRITURE des comptes de congés par le Lohn n'est PAS dans ce fichier :
--     state:verwaltung ne s'écrit que par verwaltung.write
--     (app_state_beschreibbar, 20261016090000:674) ; une part « urlaubKonto »
--     demande une ligne app_state_teilrecht sur une clé qui n'en a aucune
--     (tous ses écrivains passeraient sous la garde) — paquet à part (RENDU).
--
--  Le catalogue (rechte_katalog.standard) suit la règle du code
--  (src/lib/rechteKatalog.js) ; la saat W4 (20261028030000, jouée) reste
--  byte-égale — scripts/w4/rechte-saat.mjs STANDARD_NACH_W4 nomme ce fichier.
--
-- ROLLBACK :
--   delete from public.role_permissions where (rolle, permission) in (
--     ('einsatzleiter', 'ansicht.todosall'), ('einsatzleiter', 'todos.alle_lesen'),
--     ('einsatzleiter', 'todos.zuweisen'), ('lohn', 'ansicht.urlaubverw'), ('lohn', 'verwaltung.daten_lesen'),
--     ('verwaltung', 'sonder.antrag_urlaub'));
--   update public.rechte_katalog set standard = array_remove(standard, 'einsatzleiter') where recht = 'ansicht.todosall';
--   update public.rechte_katalog set standard = array_remove(standard, 'lohn') where recht = 'ansicht.urlaubverw';
--   update public.rechte_katalog set standard = array_remove(standard, 'verwaltung') where recht = 'sonder.antrag_urlaub';
--   (chaque ligne est aussi journalisée par trg_99_audit)
-- =============================================================================

insert into public.role_permissions (rolle, permission) values
  ('einsatzleiter', 'ansicht.todosall'),
  ('einsatzleiter', 'todos.alle_lesen'),
  ('einsatzleiter', 'todos.zuweisen'),
  ('lohn',          'ansicht.urlaubverw'),
  ('lohn',          'verwaltung.daten_lesen'),   -- couplage menu → droit (r35 A4 : *.daten_lesen = porteurs du menu)
  ('verwaltung',    'sonder.antrag_urlaub')
on conflict do nothing;

update public.rechte_katalog
   set standard = standard || array['einsatzleiter']::text[]
 where recht = 'ansicht.todosall' and not ('einsatzleiter' = any (standard));
update public.rechte_katalog
   set standard = standard || array['lohn']::text[]
 where recht = 'ansicht.urlaubverw' and not ('lohn' = any (standard));
update public.rechte_katalog
   set standard = standard || array['verwaltung']::text[]
 where recht = 'sonder.antrag_urlaub' and not ('verwaltung' = any (standard));
