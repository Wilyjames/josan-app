-- 20261224012000 · state:lohnpfaendung entre dans la matrice d'écriture (24.12.2026, Z4 ; clé lohn:pfaendung_1224).
-- La clé est neuve (src/modules/lohn/pfaendung.js). Elle tombe déjà sous app_state_ist_lohn (state:lohn%) : lue avec
-- lohn.select, écrite avec lohn.write. Cette ligne lui donne le même domaine que les autres clés de la paie.
-- Aucun droit nouveau, aucune fonction, aucun GRANT. Rejouable. Inverse : supabase/rollback.
insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:lohnpfaendung', 'lohn')
on conflict do nothing;
