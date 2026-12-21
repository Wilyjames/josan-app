-- ============================================================
--  INVERSE de docs/plan-1217/compte3/besoins/concept-v2-dossier-phasen-1220.sql (n°105, lot 13, compte 3, 20.12.2026).
--  Retire les deux RPC, les deux aides et le journal (il ne porte que ce que ce fichier a permis d'écrire). La table des dossiers
--  n'a pas été touchée par l'aller : rien à rendre.
-- ============================================================

drop function if exists public.zwilling_entscheidung_phasen_lesen(text[]);
drop function if exists public.zwilling_entscheidung_phase_notieren(text, text, text);
drop function if exists public.v2_dossier_phasen_pfeil(text, text);
drop function if exists public.v2_dossier_phasen_an();
drop table if exists public.zwilling_entscheidung_phasen;
