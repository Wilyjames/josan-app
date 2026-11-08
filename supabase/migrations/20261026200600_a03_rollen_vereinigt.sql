-- =============================================================================
-- A03 (Audit Welle 2, 26.10.2026) — le serveur additionne les rôles d'un compte
-- =============================================================================
-- DÉCISION DU INHABER (26.10, transmise par la coordination) : « Additionner les
-- rôles ». Le serveur accorde les droits du rôle principal ET des rôles
-- secondaires (profiles.drole / profiles.droles), comme l'écran les montre déjà.
--
-- CE QUI SE PASSAIT. authorize() ne regardait que le claim JWT user_role (un
-- seul rôle, profiles.rolle) — la version restaurée par 20260724250000 (P9p)
-- après l'essai multi-rôles du 24.07 (P9g). Mesuré en Production (lecture) :
-- 9 comptes portent plusieurs profils ; leurs écrans proposaient des actions que
-- le serveur refusait.
--
-- CE QUI CHANGE.
--  ① aktuelle_rollen() : les rôles v2 du compte, LUS DANS profiles AU MOMENT DE
--     LA VÉRIFICATION — pas dans le jeton. Rôle retiré = refusé tout de suite,
--     même avec un ancien jeton ; compte inactif (A02) = aucun rôle ; salarié =
--     {mitarbeiter}. Sans ligne profiles (contexte serveur, bancs anciens) : le
--     claim user_role, comme avant.
--  ② authorize(p) : vrai si UN des rôles porte la permission. Les droits de paie
--     (lohn.select, lohnsatz.select, personalkosten.select…) restent des lignes
--     de role_permissions PAR RÔLE : l'union n'accorde jamais une permission
--     qu'aucun des rôles ne porte seul — pas de fuite par combinaison.
--  ③ policies qui comparaient une colonne de rôle à jwt_rolle() (todos, ziele,
--     berichte et leurs tables filles) : « = ANY(aktuelle_rollen()) ».
--  ④ droits par colonne (spalte_erlaubt, appelée par pruefe_spalten_rechte avec
--     le rôle du jeton) : un des rôles actuels suffit.
--  ⑤ sieht_anschlag : un affichage ciblé sur un rôle atteint ses rôles secondaires.
--  ⑥ le hook JWT émet aussi user_roles (même dérivation) ; user_role reste
--     profiles.rolle. Toute erreur dans la dérivation rend le jeton d'avant
--     (le hook ne doit jamais empêcher une connexion — la leçon du 24.07).
--
-- ROLLBACK : rejouer, dans cet ordre, les définitions de
--   20260724250000_p9p_rollback_funktionen.sql (authorize, spalte_erlaubt,
--   custom_access_token_hook), 20261008* (sieht_anschlag : `a.zielgruppen @>
--   array[public.jwt_rolle()]`), et pour les policies :
--   remplacer la forme que pg_policies rend pour « = ANY ((select aktuelle_rollen())::text[]) » par
--   « = ( SELECT jwt_rolle() AS jwt_rolle) » (le bloc ③ ci-dessous, inversé) ;
--   puis drop function public.aktuelle_rollen().
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.aktuelle_rollen()
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid    uuid := auth.uid();
  v_role   text;
  v_rolle  text;
  v_drole  text;
  v_droles text[];
  v_aktiv  boolean;
  v_out    text[];
begin
  if v_uid is not null then
    select p.role, p.rolle::text, p.drole, coalesce(p.droles, '{}'), coalesce(p.aktiv, true)
      into v_role, v_rolle, v_drole, v_droles, v_aktiv
      from public.profiles p where p.id = v_uid;
    if found then
      if not v_aktiv then return '{}'; end if;
      if v_role = 'mitarbeiter' then return array['mitarbeiter']; end if;
      select coalesce(array_agg(distinct r order by r), '{}') into v_out
        from (
          select v_rolle as r
          union
          select public.rolle_aus_drole(v_role, d)::text
            from unnest(array[v_drole] || v_droles) as t(d)
        ) x
       where r is not null;
      return v_out;
    end if;
  end if;
  return coalesce(array_remove(array[public.jwt_rolle()], null), '{}');
end;
$$;
revoke all on function public.aktuelle_rollen() from public, anon;
grant execute on function public.aktuelle_rollen() to authenticated, service_role;
comment on function public.aktuelle_rollen() is
  'A03 : rôles v2 actuels du compte (profiles : rolle + drole + droles), lus à la vérification.';

-- ② ---------------------------------------------------------------------------
create or replace function public.authorize(p_permission text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.role_permissions rp
    where rp.permission = p_permission
      and rp.rolle::text = any (public.aktuelle_rollen())
  );
$$;
grant execute on function public.authorize(text) to authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
do $$
declare
  p record;
  v_alt constant text := '= ( SELECT jwt_rolle() AS jwt_rolle)';
  -- `= ANY ((select …))` lirait une sous-requête (une ligne = un élément) : le
  -- cast en text[] en fait une expression scalaire, évaluée une fois (InitPlan).
  v_neu constant text := '= ANY ((( SELECT aktuelle_rollen() AS aktuelle_rollen))::text[])';
  v_sql text;
begin
  for p in
    select schemaname, tablename, policyname, cmd, qual, with_check
      from pg_policies
     where schemaname = 'public'
       and (position(v_alt in coalesce(qual, '')) > 0 or position(v_alt in coalesce(with_check, '')) > 0)
  loop
    v_sql := format('alter policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
    if p.qual is not null and p.cmd <> 'INSERT' then
      v_sql := v_sql || ' using (' || replace(p.qual, v_alt, v_neu) || ')';
    end if;
    if p.with_check is not null then
      v_sql := v_sql || ' with check (' || replace(p.with_check, v_alt, v_neu) || ')';
    end if;
    execute v_sql;
  end loop;
end $$;

-- ④ ---------------------------------------------------------------------------
create or replace function public.spalte_erlaubt(p_rolle text, p_spalte text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.plan_spalten_rechte r
    where r.spalte = p_spalte
      and r.darf_schreiben
      and r.rolle::text = any (
        case when auth.uid() is not null and p_rolle is not distinct from public.jwt_rolle()
             then public.aktuelle_rollen()
             else array[p_rolle] end)
  )
$$;
revoke execute on function public.spalte_erlaubt(text, text) from public, anon, authenticated;
grant execute on function public.spalte_erlaubt(text, text) to service_role;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.sieht_anschlag(p_anschlag uuid)
returns boolean
language sql
stable security definer
set search_path to 'public', 'pg_temp'
as $function$
  select exists (
    select 1
    from public.anschlaege a
    left join public.mitarbeiter m on m.id = public.eigene_mitarbeiter_id()
    where a.id = p_anschlag
      and (
        a.zielgruppen is null
        or a.zielgruppen @> array['alle']
        or (m.id is not null and a.zielgruppen @> array['mitarbeiter'])
        or (m.id is not null and a.zielgruppen @> array['sakra'] and m.funktionen @> array['SAKRA'])
        or (m.id is null and a.zielgruppen @> array['dispo'])
        or a.zielgruppen && public.aktuelle_rollen()
      )
  )
$function$;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
declare
  claims   jsonb;
  v_rolle  text;
  v_role   text;
  v_drole  text;
  v_droles text[];
  v_rollen text[];
begin
  select rolle::text, role, drole, coalesce(droles, '{}')
    into v_rolle, v_role, v_drole, v_droles
    from public.profiles
   where id = (event ->> 'user_id')::uuid;

  claims := coalesce(event -> 'claims', '{}'::jsonb);
  if v_rolle is not null then
    claims := jsonb_set(claims, '{user_role}', to_jsonb(v_rolle));
  end if;

  begin
    if v_role = 'mitarbeiter' then
      v_rollen := array['mitarbeiter'];
    else
      select coalesce(array_agg(distinct r order by r), '{}') into v_rollen
        from (select v_rolle as r
              union
              select public.rolle_aus_drole(v_role, d)::text from unnest(array[v_drole] || v_droles) as t(d)) x
       where r is not null;
    end if;
    if v_rollen is not null and cardinality(v_rollen) > 0 then
      claims := jsonb_set(claims, '{user_roles}', to_jsonb(v_rollen));
    end if;
  exception when others then
    null; -- le jeton d'avant (user_role seul) : jamais de connexion refusée par ce bloc
  end;

  return jsonb_set(event, '{claims}', claims);
end;
$$;
do $$
begin
  grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
  grant execute on function public.rolle_aus_drole(text, text) to supabase_auth_admin;
exception when undefined_object then null;
end $$;
revoke execute on function public.custom_access_token_hook(jsonb) from authenticated, anon, public;
