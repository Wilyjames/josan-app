-- =============================================================================
-- 20260724120000_p9c_profiles_rolle_v1_v2.sql — P9c : rôles v2 sur les comptes
-- existants (bascule 24.07).
-- Les comptes créés avant P1 n'ont pas profiles.rolle : le hook
-- custom_access_token ne pose alors AUCUN claim user_role, jwt_rolle() est
-- null, authorize() est faux — et toute lecture « tables » soumise à un rôle
-- renverrait des listes VIDES (planung, kraftstoff…).
-- Diagnostic réel du 24.07 : 11 comptes, 9 sans rôle v2.
--
-- Correspondance = les rôles DÉJÀ portés par l'app (role/drole), simplement
-- traduits dans le vocabulaire v2. N'AFFECTE PAS l'application (qui lit
-- role/drole/droles) : uniquement les droits serveur (RLS).
-- Multi-profils : le JWT ne porte qu'UN rôle → `drole` (le principal) prime.
-- Idempotent : n'écrit que là où la valeur diffère.
-- =============================================================================

update public.profiles p
set rolle = v.ziel
from (
  select id,
    case
      when role = 'mitarbeiter' then 'mitarbeiter'::public.rolle
      when drole = 'master'       then 'administrator'::public.rolle
      when drole = 'chefin'       then 'geschaeftsfuehrung'::public.rolle
      when drole = 'teamleiter'   then 'teamleiter'::public.rolle
      when drole = 'einsatzleiter' then 'einsatzleiter'::public.rolle
      when drole = 'statistiker'  then 'statistiker'::public.rolle
      when drole = 'kraftstoff'   then 'kraftstoff'::public.rolle
      when drole = 'fuhrpark'     then 'fuhrpark'::public.rolle
      when drole = 'verwaltung'   then 'verwaltung'::public.rolle
      when drole = 'lohn'         then 'lohn'::public.rolle
      when drole = 'material'     then 'materialwirtschaft'::public.rolle
      when drole = 'lnb'          then 'ln_manager'::public.rolle
      else null
    end as ziel
  from public.profiles
) v
where v.id = p.id
  and v.ziel is not null
  and p.rolle is distinct from v.ziel;
