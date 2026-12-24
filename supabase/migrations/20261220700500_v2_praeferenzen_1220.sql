-- =============================================================================
-- 20261220700500 · SRV2-SCHNELL (24.12.2026, compte 4) — LES PRÉFÉRENCES SAISIES (concept §7.3) : LE FICHIER QUI MANQUAIT.
-- DÉJÀ EN PRODUCTION (empreintes lues le 24.12.) : ce fichier ne sert qu'à une base neuve, pour qu'elle soit pareille. Rien à y poser.
-- CONSTAT : ce texte a été posé depuis docs/plan-1217/compte3/besoins/concept_v2_praeferenzen_1220.sql, sans jamais entrer dans supabase/migrations.
-- CE QU'IL POSE : ce texte, sans un mot changé.
--   Après lui, la classe de la table neuve (garde ①), si aucune n'est dite.
-- GARDE : là où il est déjà posé (production), rien n'est exécuté : des migrations plus récentes ont pu compléter ces fonctions.
-- INVERSE : supabase/rollback/20261220700500_v2_praeferenzen_1220_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/basis-wie-produktion.test.js
-- =============================================================================
do $einmal$
begin
  if to_regprocedure('public.v2_praeferenzen_an()') is not null then raise notice '% : schon da, nichts zu tun', 'public.v2_praeferenzen_an()'; return; end if;
  execute $srv2$
-- =============================================================================
-- BESOIN COORD2 — concept:v2_praeferenzen_1220 (compte 3, K-CONCEPT-FIN-C, lot 22, 20.12.2026) — ÉCRIT SEULEMENT, JAMAIS APPLIQUÉ.
-- Concept §7.3, colonne « Préférences » : véhicule, matériel, projet, bureau. Décision du Chef (20.12, 21:22Z) : critère de
-- départage SEULEMENT, jamais une contrainte dure ; sans saisie, aucun effet. Ce SQL ne porte que la SAISIE ; le départage
-- est fait par le client (ziel/praeferenzenSaisie1220.js).
--  ① table v2_praeferenzen : une préférence = une sorte (fahrzeug, material, projekt, buero), une ressource (id du véhicule,
--     de l'article ou de la personne), une portée facultative (un Einsatz OU une Baustelle) ; auteur et date posés par le SERVEUR.
--     RLS sans politique : seules les fonctions y touchent.
--  ② v2_praeferenzen_an() : la clé, lue au serveur (app_config.read_from).
--  ③ v2_praeferenzen_lesen() : droit ansicht.plan ; clé AUS → 55000.
--  ④ v2_praeferenz_setzen(...) / ⑤ v2_praeferenz_loeschen(id) : droit schreiben.plan ; clé AUS → 55000.
-- Aucune table existante touchée, aucune porte existante redéfinie, aucune paie lue, rien de Projekte (une préférence
-- « projekt » est une ligne de saisie, elle ne lit ni n'écrit aucun projet). Inverse : concept_v2_praeferenzen_1220.inverse.sql.
-- =============================================================================

create table if not exists public.v2_praeferenzen (
  id             bigint generated always as identity primary key,
  art            text not null check (art in ('fahrzeug', 'material', 'projekt', 'buero')),
  ressource_id   text not null check (btrim(ressource_id) <> '' and char_length(ressource_id) <= 200),
  engagement_id  text check (engagement_id is null or (btrim(engagement_id) <> '' and char_length(engagement_id) <= 200)),
  baustelle      text check (baustelle is null or (btrim(baustelle) <> '' and char_length(baustelle) <= 200)),
  erfasst_am     timestamptz not null default now(),
  erfasst_von    uuid,
  check (engagement_id is null or baustelle is null)
);
create unique index if not exists v2_praeferenzen_eindeutig
  on public.v2_praeferenzen (art, ressource_id, coalesce(engagement_id, ''), lower(coalesce(baustelle, '')));
alter table public.v2_praeferenzen enable row level security;   -- aucune politique : seules les fonctions security definer y touchent
revoke all on table public.v2_praeferenzen from public, anon, authenticated;

create or replace function public.v2_praeferenzen_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'concept:v2_praeferenzen_1220' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_praeferenzen_an() from public, anon;
grant execute on function public.v2_praeferenzen_an() to authenticated, service_role;

create or replace function public.v2_praeferenzen_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.v2_praeferenzen_an() then raise exception 'Vorlieben sind aus' using errcode = '55000'; end if;
  if not public.hat_recht('ansicht.plan') then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'art', p.art, 'ressource_id', p.ressource_id,
                                    'engagement_id', p.engagement_id, 'baustelle', p.baustelle) order by p.id)
                     from public.v2_praeferenzen p), '[]'::jsonb);
end;
$$;
revoke all on function public.v2_praeferenzen_lesen() from public, anon;
grant execute on function public.v2_praeferenzen_lesen() to authenticated, service_role;

create or replace function public.v2_praeferenz_setzen(p_art text, p_ressource_id text, p_engagement_id text default null, p_baustelle text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_id bigint;
begin
  if not public.v2_praeferenzen_an() then raise exception 'Vorlieben sind aus' using errcode = '55000'; end if;
  if not public.hat_recht('schreiben.plan') then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_art is null or p_art not in ('fahrzeug', 'material', 'projekt', 'buero') then raise exception 'Ungültige Art' using errcode = '22023'; end if;
  if btrim(coalesce(p_ressource_id, '')) = '' then raise exception 'Ressource fehlt' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p_engagement_id, '')), '') is not null and nullif(btrim(coalesce(p_baustelle, '')), '') is not null then
    raise exception 'Einsatz oder Baustelle, nicht beides' using errcode = '22023';
  end if;
  insert into public.v2_praeferenzen (art, ressource_id, engagement_id, baustelle, erfasst_von)
  values (p_art, btrim(p_ressource_id), nullif(btrim(coalesce(p_engagement_id, '')), ''), nullif(btrim(coalesce(p_baustelle, '')), ''), auth.uid())
  on conflict do nothing
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'neu', v_id is not null);
end;
$$;
revoke all on function public.v2_praeferenz_setzen(text, text, text, text) from public, anon;
grant execute on function public.v2_praeferenz_setzen(text, text, text, text) to authenticated, service_role;

create or replace function public.v2_praeferenz_loeschen(p_id bigint)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.v2_praeferenzen_an() then raise exception 'Vorlieben sind aus' using errcode = '55000'; end if;
  if not public.hat_recht('schreiben.plan') then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  delete from public.v2_praeferenzen where id = p_id;
  return found;
end;
$$;
revoke all on function public.v2_praeferenz_loeschen(bigint) from public, anon;
grant execute on function public.v2_praeferenz_loeschen(bigint) to authenticated, service_role;
$srv2$;
end
$einmal$;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('v2_praeferenzen', 'betrieb', 'V2 (20.12.2026) : im Betrieb erfasst, wird mit ihm geleert.', null, 0)
on conflict (tabelle) do nothing;
