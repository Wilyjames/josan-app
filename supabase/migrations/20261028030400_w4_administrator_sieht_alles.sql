-- =============================================================================
-- W4 « DER ADMINISTRATOR SIEHT ALLES » (27.10.2026) — INHABER-ENTSCHEID.
-- =============================================================================
-- INHABER (via coordination) : « Administrator: es darf ihm NICHTS verweigert
-- werden – alle Rechte, sieht alles, weiß alles … Jede Ansicht/RPC/RLS, die
-- master/administrator ablehnt, ist ein Fehler. »
--
-- MESURÉ (banc w4-rechte-alle-rollen ⑦ : chaque table publique lue en
-- administrator contre la lecture sans RLS) — deux refus, tous deux aussi
-- présents sur Staging (pg_policies, lecture seule) :
--  ① `profiles` : seule la policy « self read » — l'Administrator ne lisait
--     que SA ligne en direct (la liste des comptes passait par l'Edge
--     admin-accounts). Policy de lecture par `sonder.vollzugriff`.
--  ② `interne_post` ↔ `interne_post_empfaenger` : les deux policies de lecture
--     se lisaient l'une l'autre → « infinite recursion detected in policy »
--     pour TOUT compte qui lisait ces tables en direct (le client passe par le
--     KV, d'où le silence). Les deux EXISTS passent par des fonctions
--     SECURITY DEFINER (sans RLS, donc sans boucle), même règle qu'avant ;
--     et l'Administrator lit tout (`sonder.vollzugriff`).
-- Les tables techniques (RLS sans policy, lues par fonctions) ne sont lues en
-- direct par personne : ce n'est pas un refus, le banc les nomme.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
drop policy if exists profiles_administrator_lesen on public.profiles;
create policy profiles_administrator_lesen on public.profiles
  for select to authenticated using ((select public.hat_recht('sonder.vollzugriff')));

-- ② ---------------------------------------------------------------------------
create or replace function public.interne_post_ist_empfaenger(p_post uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (select 1 from public.interne_post_empfaenger e
                  where e.post_id = p_post
                    and ('konto:' || e.empfaenger) = any (public.eigene_meldungs_kanaele()));
$$;
create or replace function public.interne_post_ist_absender(p_post uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (select 1 from public.interne_post p
                  where p.id = p_post
                    and ('konto:' || coalesce(p.von_email, '')) = any (public.eigene_meldungs_kanaele()));
$$;
revoke all on function public.interne_post_ist_empfaenger(uuid) from public, anon;
revoke all on function public.interne_post_ist_absender(uuid) from public, anon;
grant execute on function public.interne_post_ist_empfaenger(uuid) to authenticated, service_role;
grant execute on function public.interne_post_ist_absender(uuid) to authenticated, service_role;

drop policy if exists interne_post_select on public.interne_post;
create policy interne_post_select on public.interne_post
  for select to authenticated
  using (
    ('konto:' || coalesce(von_email, '')) = any (public.eigene_meldungs_kanaele())
    or public.interne_post_ist_empfaenger(id)
    or (select public.hat_recht('sonder.vollzugriff'))
  );

drop policy if exists interne_post_empfaenger_select on public.interne_post_empfaenger;
create policy interne_post_empfaenger_select on public.interne_post_empfaenger
  for select to authenticated
  using (
    ('konto:' || empfaenger) = any (public.eigene_meldungs_kanaele())
    or public.interne_post_ist_absender(post_id)
    or (select public.hat_recht('sonder.vollzugriff'))
  );
