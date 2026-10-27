-- =============================================================================
-- R33 · STATE:MATERIAL KOMMT IN DIE SCHREIBMATRIX (27.10.2026, Koordinator :
-- Sicherheitslücke state:material, Entscheid Variante A).
-- =============================================================================
-- Befund : app_state_schreibmatrix hatte 0 Zeilen für state:material. Ursache
-- (BUGS-947 L15) : materialRepository.uebersicht war nurLesen erklärt und
-- schrieb trotzdem (Stammdaten-Semis) ; die Ableitung der Matrix aus dem Code
-- (src/__tests__/bugs947/l15/_matrix-aus-dem-code.js) ließ die Clé deshalb
-- draußen. Seit R33 schreibt uebersicht nicht mehr (der Katalog wird in norm
-- abgeleitet). Der letzte Schreiber außerhalb der Tür ist die Austritt-Kaskade
-- materialRepository.mitarbeiterEntfernt : einziger Aufrufer
-- verwaltungRepository.mitarbeiterEntfernt, unter torWache("verwaltung")
-- (KASKADE_GEDECKT, an der Quelle geprüft).
--
-- ENTSCHEID A : die Zeilen nennen GENAU die heutigen Halter, die das
-- Lücken-Urteil 3.1 (20261027110000, app_state_luecken_rechte) schon
-- verlangte : material ∪ verwaltung (Austritt) ∪ plan (Baustellen-Kaskade).
-- Kein Entzug, kein neues Recht : beide Urteile lesen hat_recht('schreiben.<b>').
-- Das Lücken-Urteil bleibt als Rückfall, wenn der Matrix-Schalter entschärft ist.
--
-- Wiederholbar : on conflict do nothing.
-- ROLLBACK :
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:material';
-- =============================================================================

insert into public.app_state_bereich_standard (bereich, drole) values
  ('material', 'master'), ('material', 'chefin'),
  ('material', 'einsatzleiter'), ('material', 'material')
on conflict do nothing;

insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:material', 'material'),
  ('state:material', 'verwaltung'),
  ('state:material', 'plan')
on conflict do nothing;
