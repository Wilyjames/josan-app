-- =============================================================================
-- QCM C3 b (30.10.2026, K1-QCM-R1B) — L'EINSATZLEITUNG VOIT LES HEURES ET LES
-- TOTAUX, PAS LE SALAIRE DE CHAQUE PERSONNE. UNE PROJECTION, PAS UN ENTZUG.
-- =============================================================================
-- Inhaber (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md, C3) : « b) L'EL voit
-- heures et totaux par chantier, pas le salaire de chaque personne
-- (⚠ retrait) ».
--
-- INVENTAIRE (PGlite, chaîne complète ; voir le RENDU) :
--  · lohn.select = administrator, geschaeftsfuehrung, lohn, einsatzleiter ;
--    lohn.betraege_lesen = administrator, geschaeftsfuehrung, lohn. La seule
--    lectrice des clés de paie SANS le droit des montants est l'EL.
--  · Déjà fermés pour l'EL : state:lohnsaetze et lohn_stundensaetze
--    (lohnsatz.select), state:lohnkonditionen (lohn.saetze_lesen),
--    state:monatsabschluss, state:zeitbefunde, state:fuelreq,
--    state:sonstige_antraege (« ohne » lohn.betraege_lesen), les fichiers de
--    paie (#lohndateien).
--  · OUVERTS jusqu'ici, avec un euro PAR PERSONNE :
--      state:buerokonfig      {maId: {fixgehalt, …}}           (le salaire fixe)
--      state:bueroabschluss   {monat: {schnappschuss.lohn.jeMitarbeiter[]
--                              .{betrag, brutto}}}               (la photo du mois)
--      table buero_konditionen.fixgehalt, table buero_monatsabschluss
--      .schnappschuss (mêmes données, en lignes), table
--      kraftstoff_lohnabzuege.betrag (branche lohn.select de la policy).
--  · Sans euro par personne (restent tels quels) : state:lohn (fichiers),
--    state:lohnfreigabe, state:lohnabschluss, state:lohnexporte,
--    state:lohnsonderfall, state:lohnklaerung (l'EL y répond), state:nachweis,
--    state:azkkorrektur, state:buero (les HEURES), state:lohnkonfig ;
--    state:lohnkosten (la SOMME par chantier) et la vue
--    stats_rentabilitaet_baustelle.
--
-- LE GESTE :
--  1) les deux clés se lisent ENTIÈRES par lohn.betraege_lesen
--     (app_state_lesematrix, armée) ; qui porte lohn.select sans ce droit lit
--     sa part par app_state_eigen_lesen (lesen_mit lohn.select) : la même
--     valeur moins fixgehalt / jeMitarbeiter[].betrag|brutto. Les heures,
--     les Soll-Stunden, le modus, le total du mois restent ;
--  2) client : src/lib/kvEigen.js EIGEN_SCHLUESSEL nomme les deux clés ;
--  3) les trois tables : la branche lohn.select exige aussi
--     lohn.betraege_lesen (aucun écran ne les lit — read_from reste kv) ; pour
--     kraftstoff_lohnabzuege aussi la policy ALL (elle ouvrait la lecture).
--  AUCUNE ligne de role_permissions ne change : l'EL garde lohn.select
--  (state:lohnkosten, state:buero, state:nachweis, state:lohnklaerung…). Le
--  rückweg 27.10 (fix/rechte-zurueck-27-10) n'a donc rien à retourner ici.
--  Le droit nommé reste réglable : donner lohn.betraege_lesen à l'EL dans
--  « ALLE RECHTE » rouvre les montants.
--
-- Rejouable : on conflict do update, drop/create policy.
-- ROLLBACK :
--   delete from public.app_state_lesematrix where grundschluessel in ('state:buerokonfig', 'state:bueroabschluss');
--   delete from public.app_state_eigen_spec where grundschluessel in ('state:buerokonfig', 'state:bueroabschluss');
--   les trois policies d'avant (buero_konditionen_select, buero_monatsabschluss_select :
--   (select authorize('lohn.select')) ; kraftstoff_lohnabzuege_select : kraftstoff.select
--   or lohn.select or mitarbeiter_id = eigene_mitarbeiter_id() ; kraftstoff_lohnabzuege_schreiben
--   (for all) : kraftstoff.bearbeiten or lohn.select) ; le client : retirer les
--   deux clés de EIGEN_SCHLUESSEL.
-- =============================================================================

insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:buerokonfig', '{"lesen_mit": "lohn.select", "ohne": [{"pfade": [["*", "fixgehalt"]], "recht": "lohn.betraege_lesen"}], "schreiben": "nein"}',
   'QCM C3 b 30.10.2026 : sans lohn.betraege_lesen, le Fixgehalt de chacun manque ; Modus et Soll-Stunden restent.'),
  ('state:bueroabschluss', '{"lesen_mit": "lohn.select", "ohne": [{"pfade": [["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "betrag"], ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "brutto"]], "recht": "lohn.betraege_lesen"}], "schreiben": "nein"}',
   'QCM C3 b 30.10.2026 : sans lohn.betraege_lesen, la photo du mois Büro sans euro par personne ; heures et total restent.')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:buerokonfig', 'lohn.betraege_lesen', true,
   'QCM C3 b 30.10.2026 : la ligne entière (Fixgehalt par personne) ; lohn.select sans ce droit lit par app_state_eigen_lesen.'),
  ('state:bueroabschluss', 'lohn.betraege_lesen', true,
   'QCM C3 b 30.10.2026 : la ligne entière (photo par personne) ; lohn.select sans ce droit lit par app_state_eigen_lesen.')
on conflict (grundschluessel) do update set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;

drop policy if exists buero_konditionen_select on public.buero_konditionen;
create policy buero_konditionen_select on public.buero_konditionen for select to authenticated
  using ((select public.authorize('lohn.select')) and (select public.authorize('lohn.betraege_lesen')));

drop policy if exists buero_monatsabschluss_select on public.buero_monatsabschluss;
create policy buero_monatsabschluss_select on public.buero_monatsabschluss for select to authenticated
  using ((select public.authorize('lohn.select')) and (select public.authorize('lohn.betraege_lesen')));

drop policy if exists kraftstoff_lohnabzuege_select on public.kraftstoff_lohnabzuege;
create policy kraftstoff_lohnabzuege_select on public.kraftstoff_lohnabzuege for select to authenticated
  using ((select public.authorize('kraftstoff.select'))
         or ((select public.authorize('lohn.select')) and (select public.authorize('lohn.betraege_lesen')))
         or (mitarbeiter_id = (select public.eigene_mitarbeiter_id())));

-- La policy « ALL » de la même table OUVRAIT AUSSI LA LECTURE (une policy ALL
-- vaut pour SELECT) par lohn.select : même borne. Effet de bord nommé : l'EL,
-- seule porteuse de lohn.select sans lohn.betraege_lesen, n'écrit plus non
-- plus cette table (aucun écran ne l'écrit pour elle ; kraftstoff.bearbeiten
-- et la paie gardent tout).
drop policy if exists kraftstoff_lohnabzuege_schreiben on public.kraftstoff_lohnabzuege;
create policy kraftstoff_lohnabzuege_schreiben on public.kraftstoff_lohnabzuege for all to authenticated
  using ((select public.authorize('kraftstoff.bearbeiten'))
         or ((select public.authorize('lohn.select')) and (select public.authorize('lohn.betraege_lesen'))))
  with check ((select public.authorize('kraftstoff.bearbeiten'))
              or ((select public.authorize('lohn.select')) and (select public.authorize('lohn.betraege_lesen'))));

