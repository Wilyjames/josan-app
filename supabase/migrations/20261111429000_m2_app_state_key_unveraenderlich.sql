-- =============================================================================
--  M2.chef-serveur-2 · AUS-01 (11.11.2026) — LA CLÉ D'APP_STATE NE SE RENOMME PAS.
-- =============================================================================
--  CONSTAT (docs/AUDIT-1111/serveur.md, AUS-01, MAJEURE) : la policy UPDATE
--  app_state_aendern juge la clé AVANT (using) et APRÈS (with check), jamais le
--  CHANGEMENT de la colonne key. Un profil Dispo qui écrit state:dokumente et une
--  clé absente fait
--    update app_state set key = 'plan:week:2099-01-05' where key = 'state:dokumente'
--  et le domaine disparaît : un DELETE déguisé (app_state n'a aucune policy
--  DELETE), sans Papierkorb ni notbremse (gardes « UPDATE OF value »). Seules la
--  session MA (20261027035900, 20261027110100, 20261030240200) et la Lohnklärung
--  (20260924070000) refusaient.
--
--  CORRECTION : trg_000_app_state_key_unveraenderlich, BEFORE UPDATE OF key, ligne.
--  Nom « trg_000_ » : en ordre C il passe avant tous les trg_* (trg_00_dispomsgs…
--  compris : '0' < '_'). Seule app_state_schreibrechte_garde_trg (préfixe « a »)
--  passe avant — elle ne juge que app:stammdaten → schreibrechte, jamais la clé.
--  Refus 42501 « app_state : la clé ne se renomme pas » quand :
--    · new.key is distinct from old.key, ET
--    · current_user = 'authenticated' (la session REST d'un navigateur), ET
--    · l'interrupteur read_from["app_state.key_unveraenderlich"] = 'ein'.
--
--  CRITÈRE DE SESSION = current_user, dans une fonction SECURITY INVOKER :
--    · PostgREST fait « set role authenticated » : current_user = authenticated ;
--    · une fonction SECURITY DEFINER (propriétaire postgres) qui écrit app_state :
--      le déclencheur INVOKER hérite de son current_user = postgres → passe ;
--    · service_role (edge, tâches) : current_user = service_role → passe ;
--    · migrations / psql : postgres → passe.
--    Le claim JWT (auth.role()) ne convient PAS : il reste « authenticated » à
--    l'intérieur d'une RPC DEFINER et casserait un renommage serveur légitime.
--    D'où INVOKER (une fonction DEFINER verrait toujours son propriétaire).
--  L'interrupteur est lu par app_state_key_unveraenderlich_ein() (DEFINER, la
--  session authenticated ne lit pas app_config), appelée seulement quand la clé
--  change ET que la session est authenticated : aucune lecture de plus sur
--  les écritures de valeur.
--
--  AUS (pas d'entrée, ou autre valeur que 'ein') : mot pour mot comme aujourd'hui.
--  Renommeurs légitimes recensés (migrations, RPC, src/, edge) : AUCUN par une
--  session authenticated (l'upsert PostgREST récrit key = excluded.key, même
--  valeur : « is distinct from » faux, passe).
--  Fiche : docs/schalter/app-state-key-unveraenderlich.md.
--  Banc : src/__tests__/m2-audit-serveur/aus-01-schluessel-umbenennen-pglite.test.js.
--  Compte des déclencheurs d'app_state : 76 → 77 (c-eventlog ⑤ le nomme).
--  Rejouable.
-- =============================================================================

create or replace function public.app_state_key_unveraenderlich_ein()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select value ->> 'app_state.key_unveraenderlich' from public.app_config where key = 'read_from') = 'ein', false)
$$;

revoke all on function public.app_state_key_unveraenderlich_ein() from public, anon;
grant execute on function public.app_state_key_unveraenderlich_ein() to authenticated, service_role;

create or replace function public.app_state_key_unveraenderlich()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if new.key is not distinct from old.key then
    return new;
  end if;
  if current_user <> 'authenticated' then
    return new;
  end if;
  if public.app_state_key_unveraenderlich_ein() then
    raise exception 'app_state : la clé ne se renomme pas'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke all on function public.app_state_key_unveraenderlich() from public, anon, authenticated;

drop trigger if exists trg_000_app_state_key_unveraenderlich on public.app_state;
create trigger trg_000_app_state_key_unveraenderlich
  before update of key on public.app_state
  for each row execute function public.app_state_key_unveraenderlich();

comment on function public.app_state_key_unveraenderlich() is
  'AUS-01 : refuse (42501) le changement de app_state.key par une session authenticated, si read_from["app_state.key_unveraenderlich"] = "ein". service_role, postgres et les fonctions DEFINER passent.';

-- Sonde : chaque garde BEFORE UPDATE d'app_state a son jumeau sur dokumente_wache_probe.
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
