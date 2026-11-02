-- =============================================================================
-- EXT-06 · 28.10.2026 — LES DEUX LISTES « MEDIZINISCH » NE SE LISENT PLUS PAR RPC
-- =============================================================================
-- Koordinator (PR #20, 28.10 09:50Z), RETEST DB-Prüfung 3.5 B1 (PR #19,
-- a61ed2ae9) : app_state_verwaltung_medizinisch(text) (20261029180500) et
-- app_state_akte_medizinisch(text) (20261027040820) étaient exécutables par
-- `authenticated`. Elles rendent les ids des documents MÉDICAUX d'une clé —
-- appelées en direct (/rest/v1/rpc), elles disaient à n'importe quel compte
-- quels documents d'un collègue sont médicaux. Leur seul appelant,
-- app_state_eigen_ohne, est SECURITY DEFINER (propriétaire) : il les appelle
-- sans ce droit, et projette exactement comme avant.
--
-- Rejouable (un revoke déjà fait ne change rien). ROLLBACK :
--   grant execute on function public.app_state_verwaltung_medizinisch(text) to authenticated;
--   grant execute on function public.app_state_akte_medizinisch(text) to authenticated;
-- =============================================================================

do $ext06$
begin
  if to_regprocedure('public.app_state_verwaltung_medizinisch(text)') is not null then
    revoke execute on function public.app_state_verwaltung_medizinisch(text) from authenticated;
  end if;
  if to_regprocedure('public.app_state_akte_medizinisch(text)') is not null then
    revoke execute on function public.app_state_akte_medizinisch(text) from authenticated;
  end if;
end
$ext06$;
