-- =============================================================================
-- AUD-BACK-G6-012 · suite (04.11.2026, train 8) — DROITS de la fonction d'aide.
--
-- 20261104120100 a créé public.audit_b_woche_tag_aus_slug(text) avec le droit
-- EXECUTE par défaut (PUBLIC, donc anon). Banc rouge :
-- src/__tests__/rechte/c15/c15-38-10-tankbeleg-sha-anon-pglite.test.js ④
-- « aucune fonction de public n'est exécutable par anon ».
-- La fonction est pure (immutable, aucune lecture de table) ; elle ne sert
-- qu'au rattrapage de la migration 120100 et aux contrôles. On retire PUBLIC
-- et anon ; authenticated et service_role la gardent.
-- Aucun droit ôté à un écran : l'app ne l'appelle pas (aucun .rpc).
-- Rejouable. ROLLBACK : grant execute on function public.audit_b_woche_tag_aus_slug(text) to public;
-- =============================================================================
revoke execute on function public.audit_b_woche_tag_aus_slug(text) from public;
revoke execute on function public.audit_b_woche_tag_aus_slug(text) from anon;
grant execute on function public.audit_b_woche_tag_aus_slug(text) to authenticated, service_role;
