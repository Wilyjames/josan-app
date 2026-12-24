-- =============================================================================
-- 20261220700600 · SRV2-SCHNELL (24.12.2026, compte 4) — UN JA NE VAUT QUE POUR LE BROUILLON VU (concept §14.6) : LE FICHIER QUI MANQUAIT.
-- DÉJÀ EN PRODUCTION (empreintes lues le 24.12.) : ce fichier ne sert qu'à une base neuve, pour qu'elle soit pareille. Rien à y poser.
-- CONSTAT : ce texte a été posé depuis docs/plan-1217/compte3/besoins/fix-v2-ja-veraltet-1220.sql, sans jamais entrer dans supabase/migrations.
-- CE QU'IL POSE : ce texte, sans un mot changé.
-- GARDE : là où il est déjà posé (production), rien n'est exécuté : des migrations plus récentes ont pu compléter ces fonctions.
-- INVERSE : supabase/rollback/20261220700600_v2_ja_veraltet_1220_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/basis-wie-produktion.test.js
-- =============================================================================
do $einmal$
begin
  if to_regprocedure('public.v2_ja_veraltet_an()') is not null then raise notice '% : schon da, nichts zu tun', 'public.v2_ja_veraltet_an()'; return; end if;
  execute $srv2$
-- ============================================================
--  BESOIN COORD2 · fix:v2_ja_veraltet_1220 (n°105, lot 15, compte 3, 20.12.2026) — concept §14.6 l. 1074 (niveau 3) : un « Ja »
--  n'est valable que pour la version du brouillon et le périmètre que la personne a vus.
--  ÉCRIT SEULEMENT : jamais posé par le lot (aucun fichier dans supabase/). Inverse : fix-v2-ja-veraltet-1220_inverse.sql.
--  Banc PGlite : src/lib/vernetzung/__tests__/ja-veraltet-1220-pglite.test.js.
--  ① zwilling_auftraege gagne une colonne NULLABLE ja_ungueltig_am : le Ja en attente est tombé (brouillon changé). Rien d'autre.
--  ② zwilling_auftrag_ja_entwerten(p_id, p_entwurf) : un ordre « wartet_ja » dont le brouillon stocké diffère de p_entwurf →
--    ja_ungueltig_am = now() (une fois ; rien d'autre ne change : ni statut, ni brouillon).
--  ③ zwilling_auftrag_ja_version(p_id, p_entwurf) : le Ja de la version vue ; refus PT409 si le brouillon stocké ≠ p_entwurf ou si
--    le Ja est tombé ; sinon exactement zwilling_auftrag_ja (wartet_ja → faellig).
--  ④ zwilling_auftrag_ja(p_id) (le Ja d'hier) : clé « an » → refuse aussi (PT409) un ordre dont le Ja est tombé ; clé AUS → corps
--    d'avant, mot pour mot dans son effet (même appel de vernetzung_auftrag_schritt).
--  Clé fix:v2_ja_veraltet_1220 « an » dans app_config.read_from pour ②③ (sinon 55000). Aucun DELETE, aucun DROP, aucune paie.
-- ============================================================

alter table public.zwilling_auftraege add column if not exists ja_ungueltig_am timestamptz;
comment on column public.zwilling_auftraege.ja_ungueltig_am is '§14.6 (1220) : le Ja en attente est tombé (brouillon changé) ; null = valable.';

create or replace function public.v2_ja_veraltet_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'fix:v2_ja_veraltet_1220' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_ja_veraltet_an() from public, anon, authenticated;
grant execute on function public.v2_ja_veraltet_an() to service_role;

create or replace function public.zwilling_auftrag_ja_entwerten(p_id uuid, p_entwurf jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  a public.zwilling_auftraege;
begin
  if not public.vernetzung_ausfuehrer_an() or not public.v2_ja_veraltet_an() then raise exception 'Ja-Prüfung ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into a from public.zwilling_auftraege where id = p_id for update;
  if not found then raise exception 'Unbekannter Auftrag' using errcode = '22023'; end if;
  if a.status = 'wartet_ja' and a.ja_ungueltig_am is null and a.entwurf is distinct from coalesce(p_entwurf, '{}'::jsonb) then
    update public.zwilling_auftraege set ja_ungueltig_am = now() where id = p_id returning * into a;
  end if;
  return public.vernetzung_auftrag_zeile(a) || jsonb_build_object('ja_ungueltig', a.ja_ungueltig_am is not null);
end;
$$;
revoke all on function public.zwilling_auftrag_ja_entwerten(uuid, jsonb) from public, anon;
grant execute on function public.zwilling_auftrag_ja_entwerten(uuid, jsonb) to authenticated, service_role;

create or replace function public.zwilling_auftrag_ja_version(p_id uuid, p_entwurf jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  a public.zwilling_auftraege;
begin
  if not public.vernetzung_ausfuehrer_an() or not public.v2_ja_veraltet_an() then raise exception 'Ja-Prüfung ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  select * into a from public.zwilling_auftraege where id = p_id;
  if found and (a.ja_ungueltig_am is not null or a.entwurf is distinct from coalesce(p_entwurf, '{}'::jsonb)) then
    raise exception 'Entwurf geändert: dieses Ja gilt nicht mehr' using errcode = 'PT409';
  end if;
  return public.vernetzung_auftrag_schritt(p_id, array['wartet_ja'], 'faellig', null, null);
end;
$$;
revoke all on function public.zwilling_auftrag_ja_version(uuid, jsonb) from public, anon;
grant execute on function public.zwilling_auftrag_ja_version(uuid, jsonb) to authenticated, service_role;

create or replace function public.zwilling_auftrag_ja(p_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if public.v2_ja_veraltet_an() and exists (select 1 from public.zwilling_auftraege a where a.id = p_id and a.ja_ungueltig_am is not null) then
    raise exception 'Entwurf geändert: dieses Ja gilt nicht mehr' using errcode = 'PT409';
  end if;
  return public.vernetzung_auftrag_schritt(p_id, array['wartet_ja'], 'faellig', null, null);
end;
$$;
revoke all on function public.zwilling_auftrag_ja(uuid) from public, anon;
grant execute on function public.zwilling_auftrag_ja(uuid) to authenticated, service_role;
$srv2$;
end
$einmal$;
