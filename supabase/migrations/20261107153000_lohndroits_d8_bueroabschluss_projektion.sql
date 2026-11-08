-- =============================================================================
-- LAUF 4 · lohn-droits · L-D8 (audit paie 06.11.2026, volet reste R1, Bloquant)
-- Même règle que L-D1 (20261107152500) pour la photo du mois Büro :
-- buero.js#bueroSchnappschuss écrit depuis LN-ABGLEICH (04/05.11)
-- jeMitarbeiter[].ausgleich (EUR par personne, Lohnart 1014), que la spec QCM C3
-- (20261031138200:62) ne retirait pas. L'Einsatzleiter (lohn.select sans
-- lohn.betraege_lesen) le lisait. Retirés sous lohn.betraege_lesen : betrag,
-- brutto, ausgleich. Restent : heures (stunden, abwesenheitStunden), fix, nom,
-- et le total du mois (QCM C3 b : « heures et total restent »).
-- ROLLBACK : rejouer la ligne state:bueroabschluss de 20261031138200.
-- =============================================================================
insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:bueroabschluss', '{"lesen_mit": "lohn.select", "ohne": [{"pfade": [
     ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "betrag"],
     ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "brutto"],
     ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "ausgleich"]], "recht": "lohn.betraege_lesen"}], "schreiben": "nein"}',
   'QCM C3 b 30.10.2026 + LAUF4 lohn-droits L-D8 07.11.2026 : sans lohn.betraege_lesen, la photo du mois Büro sans euro par personne (betrag, brutto, ausgleich) ; heures et total restent.')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;
