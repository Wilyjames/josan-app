-- =============================================================================
-- 20261220700300 · SRV2-SCHNELL (24.12.2026, compte 4) — LES RÉFÉRENCES ENTRE DÉCISION, QUANTITÉ ET PREUVE (concept §16.2) : LE FICHIER QUI MANQUAIT.
-- DÉJÀ EN PRODUCTION (empreintes lues le 24.12.) : ce fichier ne sert qu'à une base neuve, pour qu'elle soit pareille. Rien à y poser.
-- CONSTAT : ce texte a été posé depuis docs/plan-1217/compte3/besoins/concept-v2-dossier-statistik-1220.sql, sans jamais entrer dans supabase/migrations.
-- CE QU'IL POSE : ce texte, sans un mot changé.
--   Après lui, la classe de la table neuve (garde ①), si aucune n'est dite.
-- GARDE : là où il est déjà posé (production), rien n'est exécuté : des migrations plus récentes ont pu compléter ces fonctions.
-- INVERSE : supabase/rollback/20261220700300_v2_dossier_statistik_1220_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/basis-wie-produktion.test.js
-- =============================================================================
do $einmal$
begin
  if to_regprocedure('public.v2_dossier_statistik_an()') is not null then raise notice '% : schon da, nichts zu tun', 'public.v2_dossier_statistik_an()'; return; end if;
  execute $srv2$
-- =============================================================================
-- BESOIN COORD2 · concept:v2_dossier_statistik_1220 (lot 12, compte 3, 20.12.2026) — concept §16.2, dernière ligne :
-- « Références entre décision, opération réalisée, quantité et preuve économique » (Verlauf, Entscheidungscenter, Statistik, LN).
-- ÉCRIT SEULEMENT, JAMAIS POSÉ PAR LE LOT. Nom proposé : supabase/migrations/2026122100xxxx_v2_dossier_statistik.sql
-- Le lien n'existe nulle part : un dossier V2 (zwilling_entscheidungen) ne connaît ni la ligne Statistik
-- (statistik_entscheidungen) ni le Leistungsnachweis (leistungsnachweise). Ce fichier ajoute :
--   ① une table de références (append-only : jamais d'UPDATE ni de DELETE par les fonctions) ;
--   ② zwilling_entscheidung_bezug_setzen (écrire une référence) et zwilling_entscheidung_bezuege_lesen (lire, avec l'état de la
--      ligne Statistik et du LN rejoints — JAMAIS un montant : seulement « Ergebnis erfasst » oui/non ; bereich lohn écarté).
-- Porte : read_from 'concept:v2_dossier_statistik_1220' = 'an', sinon 55000 avant toute lecture ; garde du bureau
-- (zwilling_regler_garde : 42501 hors bureau). Aucune porte de droits redéfinie, aucune fonction existante redéfinie.
-- Inverse : en bas de ce fichier (à poser en supabase/rollback/<même nom>_inverse.sql).
-- =============================================================================

create or replace function public.v2_dossier_statistik_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'concept:v2_dossier_statistik_1220' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_dossier_statistik_an() from public, anon, authenticated;

-- ① la table ------------------------------------------------------------------------------------------------------------------
create table if not exists public.zwilling_entscheidung_bezuege (
  id               uuid primary key default gen_random_uuid(),
  entscheidung_id  text not null references public.zwilling_entscheidungen (id),
  art              text not null check (art in ('menge', 'statistik', 'ln')),
  menge            numeric(14,3) check (menge is null or menge >= 0),
  einheit          text check (einheit is null or char_length(einheit) between 1 and 40),
  statistik_id     uuid references public.statistik_entscheidungen (id) on delete set null,
  ln_id            uuid references public.leistungsnachweise (id) on delete set null,
  erstellt_von     uuid,
  erstellt_am      timestamptz not null default now(),
  check ((art = 'menge' and menge is not null and einheit is not null and statistik_id is null and ln_id is null)
      or (art = 'statistik' and statistik_id is not null and menge is null and ln_id is null)
      or (art = 'ln' and ln_id is not null and menge is null and statistik_id is null))
);
comment on table public.zwilling_entscheidung_bezuege is 'V2 §16.2 (20.12.2026) : Bezüge Entscheidung → Menge, Statistik-Zeile, Leistungsnachweis. Nur anfügen, nie löschen.';
alter table public.zwilling_entscheidung_bezuege enable row level security;   -- aucune politique : seules les fonctions security definer y touchent
revoke all on table public.zwilling_entscheidung_bezuege from public, anon, authenticated;
create index if not exists zwilling_entscheidung_bezuege_e_idx on public.zwilling_entscheidung_bezuege (entscheidung_id);

-- ② écrire une référence ---------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_entscheidung_bezug_setzen(p_id text, p_art text, p_menge numeric default null,
  p_einheit text default null, p_statistik_id uuid default null, p_ln_id uuid default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  b public.zwilling_entscheidung_bezuege;
begin
  if not public.v2_dossier_statistik_an() then raise exception 'Bezug Entscheidung–Statistik ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if not exists (select 1 from public.zwilling_entscheidungen e where e.id = p_id and e.phase = 'entschieden') then
    raise exception 'Nur entschiedene Dossiers' using errcode = '22023';
  end if;
  if p_art = 'statistik' and exists (select 1 from public.statistik_entscheidungen s where s.id = p_statistik_id and lower(s.bereich) = 'lohn') then
    raise exception 'Lohn ist tabu' using errcode = '22023';
  end if;
  insert into public.zwilling_entscheidung_bezuege (entscheidung_id, art, menge, einheit, statistik_id, ln_id, erstellt_von)
  values (p_id, p_art, p_menge, nullif(btrim(coalesce(p_einheit, '')), ''), p_statistik_id, p_ln_id, ich)
  returning * into b;
  return jsonb_build_object('id', b.id, 'entscheidung_id', b.entscheidung_id, 'art', b.art);
end;
$$;
revoke all on function public.zwilling_entscheidung_bezug_setzen(text, text, numeric, text, uuid, uuid) from public, anon;
grant execute on function public.zwilling_entscheidung_bezug_setzen(text, text, numeric, text, uuid, uuid) to authenticated;

-- ③ lire (sans montant) ----------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_entscheidung_bezuege_lesen(p_ids text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.v2_dossier_statistik_an() then raise exception 'Bezug Entscheidung–Statistik ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  return coalesce((select jsonb_agg(jsonb_build_object(
      'entscheidung_id', b.entscheidung_id, 'art', b.art, 'menge', b.menge, 'einheit', b.einheit, 'erstellt_am', b.erstellt_am,
      'statistik_status', s.status, 'statistik_ergebnis', (s.id is not null and s.erreicht is not null),
      'ln_status', l.status::text) order by b.erstellt_am, b.id)
    from public.zwilling_entscheidung_bezuege b
    left join public.statistik_entscheidungen s on s.id = b.statistik_id
    left join public.leistungsnachweise l on l.id = b.ln_id
    where b.entscheidung_id = any (coalesce(p_ids, '{}'::text[]))
      and (b.art <> 'statistik' or s.id is null or lower(s.bereich) <> 'lohn')), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_entscheidung_bezuege_lesen(text[]) from public, anon;
grant execute on function public.zwilling_entscheidung_bezuege_lesen(text[]) to authenticated;

-- =============================================================================
-- INVERSE (supabase/rollback/<même nom>_inverse.sql) — retire les fonctions ; la table reste (nie löschen), vide de tout accès.
-- drop function if exists public.zwilling_entscheidung_bezuege_lesen(text[]);
-- drop function if exists public.zwilling_entscheidung_bezug_setzen(text, text, numeric, text, uuid, uuid);
-- drop function if exists public.v2_dossier_statistik_an();
-- =============================================================================
$srv2$;
end
$einmal$;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('zwilling_entscheidung_bezuege', 'betrieb', 'V2 (20.12.2026) : im Betrieb erfasst, wird mit ihm geleert.', null, 0)
on conflict (tabelle) do nothing;
