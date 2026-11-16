-- =============================================================================
-- LAUF 4 · lohn-droits · L-D1 (audit paie 06.11.2026, volet droits D1, Bloquant)
-- La photo du mois (abschluss/logic.js#schnappschuss) porte depuis LN-ABGLEICH
-- (04.11) des € par personne que la projection de state:monatsabschluss ne
-- retirait pas :
--   · schnappschuss.lohn.jeMitarbeiter[].azkEinbehalten et .ausgleich ;
--   · schnappschuss.bereitsAusgezahlt.jeMitarbeiter[] (brutto, ausgleich,
--     azkEinbehalten de chacun, hérités à la re-clôture).
-- Ils passent sous lohn.betraege_lesen (master, chefin, lohn) ; le total
-- bereitsAusgezahlt.brutto passe sous abschluss.summen_lesen, comme lohn.brutto.
-- Le statut du mois reste lisible par tous. Rien d'autre ne change.
-- ROLLBACK : rejouer le bloc ⑦ de 20261027040400 (insert … on conflict).
-- =============================================================================
insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:monatsabschluss', '{"schreiben": "nein", "ohne": [
     {"recht": "lohn.betraege_lesen", "pfade": [
       ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "brutto"],
       ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "abzuege"],
       ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "auszahlung"],
       ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "azkEinbehalten"],
       ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "ausgleich"],
       ["*", "schnappschuss", "bereitsAusgezahlt", "jeMitarbeiter"]]},
     {"recht": "abschluss.summen_lesen", "pfade": [
       ["*", "schnappschuss", "lohn", "grund"], ["*", "schnappschuss", "lohn", "zuschlaege"],
       ["*", "schnappschuss", "lohn", "brutto"], ["*", "schnappschuss", "lohn", "abzuege"],
       ["*", "schnappschuss", "lohn", "auszahlung"], ["*", "schnappschuss", "rentabilitaet"],
       ["*", "schnappschuss", "bereitsAusgezahlt", "brutto"]]}]}',
   'W4 27.10.2026 + LAUF4 lohn-droits L-D1 07.11.2026 : statut du mois pour tous ; les EUR par personne (dont azkEinbehalten, ausgleich, bereitsAusgezahlt.jeMitarbeiter) pour lohn.betraege_lesen, les totaux pour abschluss.summen_lesen.')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;
