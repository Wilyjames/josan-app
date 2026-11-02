-- =============================================================================
-- 20260718991000_auth_hook_user_role.sql
-- Custom Access Token Hook : copie profiles.rolle dans le claim JWT "user_role"
-- (source de vérité des RLS via authorize()/jwt_rolle()). À ACTIVER ensuite dans
-- le dashboard : Authentication → Hooks → Customize Access Token (JWT) Claims →
-- sélectionner public.custom_access_token_hook.
-- Idempotent + inoffensif sur PGlite (les GRANT à supabase_auth_admin y sont
-- capturés car ce rôle n'existe que sur le vrai Supabase).
-- =============================================================================

create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
declare
  claims  jsonb;
  v_rolle text;
begin
  -- rôle applicatif de l'utilisateur (profiles.rolle)
  select rolle::text into v_rolle
    from public.profiles
   where id = (event ->> 'user_id')::uuid;

  claims := coalesce(event -> 'claims', '{}'::jsonb);
  if v_rolle is not null then
    claims := jsonb_set(claims, '{user_role}', to_jsonb(v_rolle));
  end if;

  return jsonb_set(event, '{claims}', claims);
end;
$$;

-- Droits : seul le rôle interne d'Auth peut exécuter le hook et lire profiles.
-- (Sur PGlite, supabase_auth_admin n'existe pas → on capture l'erreur.)
do $$
begin
  grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
  grant select on table public.profiles to supabase_auth_admin;
exception when undefined_object then null;
end $$;

do $$
begin
  revoke execute on function public.custom_access_token_hook(jsonb) from authenticated, anon, public;
exception when others then null;
end $$;
