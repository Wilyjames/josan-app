-- =============================================================================
-- DROITS-FUITES · 6 (06.11.2026, décision du propriétaire) — team_kontakte :
-- LES CONTACTS DES COLLÈGUES AVEC QUI LA MA EST PLANIFIÉE, PAS DE TOUT LE MONDE.
-- =============================================================================
-- CONSTAT (audit SQL prod, lecture seule, 06.11.) : la vue team_kontakte
-- (20260717000005, definer, security_barrier) rend à une MA le téléphone et
-- l'e-mail de tous les collègues avec qui elle a JAMAIS partagé une Schicht
-- (public.ist_kollege : zuweisungen, sans limite de temps).
-- DÉCISION (Wilfrid, 06.11.) : une MA ne voit que les contacts des collègues
-- avec qui elle est planifiée (même Schicht ou même Kasten). Les rôles de
-- bureau gardent leur lecture (mitarbeiter.select).
--
-- LA FENÊTRE : la semaine en cours ± 1 (lundi de la semaine passée → dimanche
-- de la semaine prochaine, jour de Berlin). Pourquoi : la semaine passée sert
-- encore (confirmer, signaler les heures, une question sur la Schicht d'hier
-- un lundi), la prochaine sert à se coordonner (trajet, matériel) dès que le
-- plan est envoyé. Au-delà, le contact n'a plus d'usage de travail. C'est
-- plus étroit que la part r35 de app:stammdaten (−6/+8 semaines), qui ne
-- donne que le téléphone.
-- « Même Kasten » : le même chantier (baustelle_id) dans la même semaine ISO
-- (le Kasten du plan = un chantier × une semaine). « Même Schicht » en est un
-- cas.
--
-- LE GESTE : public.team_kollege(p_mitarbeiter) — la règle ci-dessus — et la vue
-- refaite sur elle (mêmes colonnes, même barrière). public.ist_kollege n'est
-- pas touchée (d'autres règles l'appellent).
-- Aucun code de l'app ne lit cette vue (grep src/ functions/ desktop/ : seul
-- scripts/db-test.mjs) ; lecture seule pour authenticated (D03) gardée.
--
-- Banc : src/__tests__/droits-fuites/ajouts-3-6-pglite.test.js (rouge sans ce fichier).
-- ROLLBACK : rejouer la vue de 20260717000005_rls.sql (avec ist_kollege), puis
--   les revoke/grant de 20261026200000_d03_views_rechte.sql ;
--   drop function if exists public.team_kollege(uuid);
-- =============================================================================

create or replace function public.team_kollege(p_mitarbeiter uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with heute as (select (now() at time zone 'Europe/Berlin')::date as d),
       fenster as (select (date_trunc('week', h.d) - interval '7 days')::date as von,
                          (date_trunc('week', h.d) + interval '13 days')::date as bis
                     from heute h)
  select exists (
    select 1
      from fenster f
      -- TOUR 2 (relecture B1 ⑤) : une Schicht stornée ou une zuweisung refusée ne fait pas d'équipe
      join public.zuweisungen z1 on z1.mitarbeiter_id = public.eigene_mitarbeiter_id() and z1.status is distinct from 'abgelehnt'
      join public.schichten s1 on s1.id = z1.schicht_id and s1.datum between f.von and f.bis and s1.status is distinct from 'storniert'
      join public.zuweisungen z2 on z2.mitarbeiter_id = p_mitarbeiter and z2.status is distinct from 'abgelehnt'
      join public.schichten s2 on s2.id = z2.schicht_id and s2.datum between f.von and f.bis and s2.status is distinct from 'storniert'
     where z1.schicht_id = z2.schicht_id
        or (s1.baustelle_id = s2.baustelle_id and date_trunc('week', s1.datum) = date_trunc('week', s2.datum)))
$$;
revoke all on function public.team_kollege(uuid) from public, anon;
grant execute on function public.team_kollege(uuid) to authenticated, service_role;
comment on function public.team_kollege(uuid) is
  'DROITS-FUITES 06.11.2026 : le collègue partage avec le MA connecté une Schicht ou un Kasten (chantier × semaine), dans la semaine en cours ± 1 (Berlin). Tour 2 : ni Schicht storniert, ni zuweisung abgelehnt. Une MA sans mitarbeiter (eigene_mitarbeiter_id null) n''a aucun collègue.';

create or replace view public.team_kontakte
with (security_barrier = true) as
select m.id, m.name, m.tel, m.email, m.funktionen, m.aktiv
from public.mitarbeiter m
where m.deleted_at is null
  and (
    m.id = public.eigene_mitarbeiter_id()
    or public.team_kollege(m.id)
    or public.authorize('mitarbeiter.select')
  );

revoke insert, update, delete, truncate, references, trigger on public.team_kontakte from public, anon, authenticated;
revoke select on public.team_kontakte from public, anon;
grant select on public.team_kontakte to authenticated;
comment on view public.team_kontakte is
  'Projection definer voulue (D03) : filtre dans la vue, lecture seule pour authenticated. DROITS-FUITES 06.11.2026 : les collègues de même Schicht ou même Kasten, semaine en cours ± 1.';
