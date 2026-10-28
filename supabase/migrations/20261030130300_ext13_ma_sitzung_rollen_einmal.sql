-- ============================================================
--  20261030130300 · EXT-13 (28.10.2026) — LA SESSION MITARBEITER SE DÉCIDE
--  EN UN APPEL DE aktuelle_rollen(), PAS UN PAR LIGNE DE role_permissions.
--
--  MESURÉ (PGlite, monde à la taille de la Production, train-r35 18a571a97,
--  compte Mitarbeiter) : app_state_ma_sitzung() coûte 26 ms. Son filtre
--  « rp.rolle::text = any (public.aktuelle_rollen()) » appelle la fonction
--  STABLE pour CHAQUE ligne de role_permissions (1810), car Postgres ne plie
--  que les fonctions IMMUTABLE. La porte la paie trois fois pour state:material
--  du MA (deux fois dans app_state_lesbar, une dans app_state_eigen_lesen) :
--  porte 96 ms, dont 78 ici. Mêmes trois appels pour fuelreq, fuhrpark,
--  notation et toute part du MA, en mode kv comme en tables.
--
--  CE QUI CHANGE : les rôles sont lus UNE fois dans une variable, après les
--  deux sorties précoces (sans claims, service_role), exactement là où le
--  filtre les lisait. Le résultat est le même pour tout compte : même table,
--  même comparaison, mêmes rôles (aktuelle_rollen est STABLE : une valeur par
--  instruction). Le texte d'avant (20261027035900) est repris mot pour mot,
--  hormis cette variable. create or replace : les droits restent (aucun
--  rôle d'API).
--  Banc : src/__tests__/w4/ext13-ma-teil-pglite.test.js ① (un appel au lieu
--  de 1810 ; rouge sans ce fichier) et ② (même réponse, chaque compte).
--  Rejouable. ROLLBACK : la fonction de 20261027035900 (ligne 114) rejouée.
-- ============================================================

create or replace function public.app_state_ma_sitzung()
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rollen text[];
begin
  if v_claims = '' then return false; end if;
  if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  -- EXT-13 : une fois, pas une par ligne de role_permissions
  v_rollen := public.aktuelle_rollen();
  return not exists (select 1 from public.role_permissions rp
                      where rp.rolle::text = any (v_rollen));
end $function$;
revoke all on function public.app_state_ma_sitzung() from public, anon, authenticated;
