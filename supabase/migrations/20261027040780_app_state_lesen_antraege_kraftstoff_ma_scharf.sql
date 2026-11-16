-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — ARMEMENT de 20261027040770, APRÈS le client
-- (kvEigen.js : state:antraege, state:sonstige_antraege, state:dispoprofiles
-- passent par app_state_eigen_lesen / _schreiben quand la ligne est cachée).
-- ROLLBACK : update public.app_state_lesematrix set scharf = false where
--   grundschluessel in ('state:antraege', 'state:sonstige_antraege',
--   'state:dispoprofiles', 'state:finanzen', 'state:projekte',
--   'state:kundenkataloge', 'state:unterkunft_zahlungen') ;
--   update public.app_state_lesematrix set permission = 'kraftstoff.daten_lesen'
--    where grundschluessel = 'state:fuelreq';
-- =============================================================================
update public.app_state_lesematrix set scharf = true
 where grundschluessel in ('state:antraege', 'state:sonstige_antraege', 'state:dispoprofiles',
                           'state:finanzen', 'state:projekte', 'state:kundenkataloge',
                           'state:unterkunft_zahlungen');

-- state:fuelreq : la ligne entière pour le Leitstand et la paie ; la Dispo lit
-- par app_state_eigen_lesen (ganz_mit kraftstoff.daten_lesen), sans les € des autres.
update public.app_state_lesematrix
   set permission = 'kraftstoff.bearbeiten|lohn.betraege_lesen',
       notiz = 'W4 27.10.2026 : ligne entiere pour le Leitstand (kraftstoff.bearbeiten) et la paie (lohn.betraege_lesen) ; la Dispo par app_state_eigen_lesen sans les € des autres ; le MA sa part. Voir 20261027040770.'
 where grundschluessel = 'state:fuelreq';
