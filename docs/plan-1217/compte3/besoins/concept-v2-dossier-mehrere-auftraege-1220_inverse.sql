-- ============================================================
--  INVERSE de docs/plan-1217/compte3/besoins/concept-v2-dossier-mehrere-auftraege-1220.sql (n°105, lot 14, compte 3, 20.12.2026).
--  Retire les deux RPC, l'aide et la table des opérations (elle ne porte que ce que ce fichier a permis d'écrire). Les ordres de la
--  Vernetzung déjà partis restent dans zwilling_auftraege (jamais touchés par l'aller).
-- ============================================================

drop function if exists public.zwilling_entscheidung_operationen_lesen(text[]);
drop function if exists public.zwilling_entscheidung_operationen_melden(text, text, jsonb);
drop function if exists public.v2_dossier_mehrere_an();
drop table if exists public.zwilling_entscheidung_operationen;
