-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — ARMEMENT des montants par personne
-- =============================================================================
-- Après 20261027040400 ET après la sortie du client qui lit state:zeitbefunde
-- et state:monatsabschluss par app_state_eigen_lesen (src/lib/kvEigen.js).
-- Sans ce client, un écran non-paie verrait ces clés « absentes ».
--   state:monatsabschluss, state:zeitbefunde : la ligne entière pour
--   lohn.betraege_lesen ; les autres reçoivent la valeur sans montants ;
--   #lohndateien : les Lohnabrechnungen et le Lohnbuch archivé pour
--   lohn.betraege_lesen ; sa propre Lohnabrechnung pour le Mitarbeiter.
-- ROLLBACK : update public.app_state_lesematrix set scharf = false
--   where grundschluessel in ('state:monatsabschluss', 'state:zeitbefunde', '#lohndateien');
-- =============================================================================
update public.app_state_lesematrix set scharf = true
 where grundschluessel in ('state:monatsabschluss', 'state:zeitbefunde', '#lohndateien');
