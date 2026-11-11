-- =============================================================================
-- M2.s-komm · S-KOMM-10 bis (11.11.2026) — la garde « compte désactivé » de
-- 20261111423120 passe par une fonction d'aide.
-- =============================================================================
-- POURQUOI : 423120 lisait profiles une QUATRIÈME fois dans eigene_meldungs_kanaele
--  (sous-requête de la garde). Le banc src/__tests__/sim5-abw-notifications-rls-
--  je-zeile-pglite.test.js ⑨ fixe cette fonction (appelée par la RLS de
--  notifications, par ligne) à trois lectures de profiles. Ici : la garde
--  appelle public.komm_konto_aktiv(), qui n'est évaluée QUE si l'interrupteur
--  « komm:konto_inaktiv_zu » est AN (le « and » s'arrête avant). Interrupteur
--  AUS (défaut) : coût identique à avant 423120. Même résultat dans les deux cas.
-- QUOI : ① komm_konto_aktiv() (service_role seul, comme komm_schalter_an) ;
--  ② eigene_meldungs_kanaele() et sieht_anschlag() redéfinies avec cette garde.
-- DROITS : inchangés. Aucune table touchée, aucune donnée écrite.
-- DÉPEND de 20261111423030 et 20261111423120.
-- ROLLBACK : rejouer les deux blocs de 20261111423120 ; drop function if exists public.komm_konto_aktiv();
-- Bancs : src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js (S-KOMM-10),
--         src/__tests__/sim5-abw-notifications-rls-je-zeile-pglite.test.js ⑨
-- =============================================================================

create or replace function public.komm_konto_aktiv()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.aktiv from public.profiles p where p.id = auth.uid()), false);
$$;
comment on function public.komm_konto_aktiv() is
  'M2.s-komm (11.11.2026) : la session courante a-t-elle un profil actif ? Appelée seulement derrière l''interrupteur komm:konto_inaktiv_zu.';
revoke all on function public.komm_konto_aktiv() from public, anon, authenticated;
grant execute on function public.komm_konto_aktiv() to service_role;

CREATE OR REPLACE FUNCTION public.eigene_meldungs_kanaele()
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select coalesce(array_agg(distinct k), '{}'::text[])
  from (
    select 'konto:' || lower(p.email) as k from public.profiles p
      where p.id = auth.uid() and p.email is not null
    union all
    select 'dispo:' || d from public.profiles p,
      unnest(array[case when coalesce(p.role, '') = 'mitarbeiter' then null else p.drole end]
             || coalesce(p.droles, '{}')) as t(d)
      where p.id = auth.uid() and d is not null and d <> ''
    union all
    select 'ma:' || m.source_key from public.profiles p
      join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
      where p.id = auth.uid() and m.source_key is not null
    union all
    select 'global'
  ) s
  -- S-KOMM-10 (interrupteur komm:konto_inaktiv_zu) : un compte désactivé n'a plus de canal
  where not (public.komm_schalter_an('komm:konto_inaktiv_zu') and not public.komm_konto_aktiv())
$function$;

CREATE OR REPLACE FUNCTION public.sieht_anschlag(p_anschlag uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select exists (
    select 1
    from public.anschlaege a
    left join public.mitarbeiter m on m.id = public.eigene_mitarbeiter_id()
    where a.id = p_anschlag
      -- S-KOMM-10 (interrupteur komm:konto_inaktiv_zu) : un compte désactivé ne lit plus le Schwarzes Brett
      and not (public.komm_schalter_an('komm:konto_inaktiv_zu') and not public.komm_konto_aktiv())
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
