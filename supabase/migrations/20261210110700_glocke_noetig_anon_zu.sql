-- =============================================================================
-- rot-g (10.12.2026) · rouges s-secu37 ② (anon-public-42501-pglite) et C15 38-10 ④ (c15-38-10-tankbeleg-sha-anon-pglite)
-- — ANON EXÉCUTAIT TROIS FONCTIONS DE public DEPUIS LE 08.12.
-- =============================================================================
-- CE QUI MANQUAIT. 20261208030000_glocke_push_noetig.sql crée trois aides pures (language sql, immutable, sans table) :
--   · public.glocke_noetig_kategorie(text)
--   · public.glocke_ist_noetig(text, text, text, timestamptz, text)
--   · public.glocke_konto_noetig(text, text, timestamptz)
-- sans « revoke … from public » : le droit EXECUTE par défaut de PostgreSQL (PUBLIC) les ouvrait à anon. La règle de la
-- maison (s-secu37 point 1, 13.11 ; C15 38-10) : anon n'exécute QU'UNE fonction de public, konto_vor_anfrage() (le
-- db_pre_request de PostgREST). Les deux autres fonctions de la même migration (glocke_push_noetig_an, glocke_push_noetig)
-- ont, elles, leur revoke.
--
-- POURQUOI UNE MIGRATION NEUVE : une migration posée ne se réécrit jamais.
--
-- CE QUI CHANGE : seuls PUBLIC et anon perdent EXECUTE. authenticated et service_role le reçoivent EXPLICITEMENT —
-- exactement le droit qu'ils avaient hier par PUBLIC : aucun appel d'un compte connecté ne change. Les appelants réels
-- (glocke_push_noetig, push_faellige_beanspruchen) sont SECURITY DEFINER : ils appellent sous le propriétaire, intacts.
-- L'app n'appelle aucune des trois par RPC. Aucune table, aucune policy, aucune donnée ; aucune donnée de paie.
-- Gardé : une fonction absente (inverse de 030000 joué) est sautée.
--
-- ROLLBACK : supabase/rollback/20261210110700_glocke_noetig_anon_zu_inverse.sql
-- =============================================================================

do $gz$
begin
  if to_regprocedure('public.glocke_noetig_kategorie(text)') is not null then
    revoke all on function public.glocke_noetig_kategorie(text) from public, anon;
    grant execute on function public.glocke_noetig_kategorie(text) to authenticated, service_role;
  end if;
  if to_regprocedure('public.glocke_ist_noetig(text, text, text, timestamptz, text)') is not null then
    revoke all on function public.glocke_ist_noetig(text, text, text, timestamptz, text) from public, anon;
    grant execute on function public.glocke_ist_noetig(text, text, text, timestamptz, text) to authenticated, service_role;
  end if;
  if to_regprocedure('public.glocke_konto_noetig(text, text, timestamptz)') is not null then
    revoke all on function public.glocke_konto_noetig(text, text, timestamptz) from public, anon;
    grant execute on function public.glocke_konto_noetig(text, text, timestamptz) to authenticated, service_role;
  end if;
end
$gz$;
