-- ============================================================
--  INVERSE de docs/plan-1217/compte3/besoins/concept-v2-sicht-audit-1220.sql (n°105, lot 17, compte 3, 20.12.2026).
--  Retire les deux RPC et la table du journal (elle ne porte que ce que ce fichier a permis d'écrire ; rien d'autre ne la lit).
--  À garder AVANT l'inverse si le journal doit être conservé : une copie de public.v2_sicht_audit (identifiants de profil seulement).
-- ============================================================

drop function if exists public.v2_sicht_audit_lesen(integer);
drop function if exists public.v2_sicht_audit_schreiben(jsonb);
drop table if exists public.v2_sicht_audit;
