-- =============================================================================
-- BESOIN COORD2 — concept:v2_unterkunft_storno_1220 (compte 3, K-CONCEPT-FIN-C, lot 11, 20.12.2026) — ÉCRIT SEULEMENT, JAMAIS APPLIQUÉ.
-- Concept §12.1 l. 893 « coûts résiduels identifiés ». Décision du Chef (20.12, 21:22Z) : les frais d'annulation restants d'un
-- logement s'affichent SEULEMENT s'ils ont été saisis à la main par le bureau ; sinon « Preis nicht festgelegt ». Rien n'est calculé.
--  ① table v2_unterkunft_storno_rest : UNE ligne par contrat d'Unterkunft annulé (id du contrat de state:unterkunft_vertraege),
--     montant saisi en cents (≥ 0), date et auteur posés par le SERVEUR. RLS sans politique : seules les deux fonctions y touchent.
--  ② v2_unterkunft_storno_rest_an() : la clé, lue au serveur (app_config.read_from).
--  ③ v2_unterkunft_storno_rest_lesen() : droit ansicht.unterkunft ; clé AUS → 55000.
--  ④ v2_unterkunft_storno_rest_setzen(p_vertrag_id, p_betrag_cent) : droit schreiben.unterkunft ; clé AUS → 55000 ; saisie à la main.
-- Aucune table existante touchée, aucune porte existante redéfinie, aucune paie lue. Inverse : concept_v2_unterkunft_storno_1220.inverse.sql.
-- =============================================================================

create table if not exists public.v2_unterkunft_storno_rest (
  vertrag_id   text primary key check (btrim(vertrag_id) <> '' and char_length(vertrag_id) <= 200),
  betrag_cent  integer not null check (betrag_cent >= 0 and betrag_cent <= 100000000),
  erfasst_am   date not null default ((now() at time zone 'Europe/Berlin')::date),
  erfasst_von  uuid,
  geaendert    timestamptz not null default now()
);
alter table public.v2_unterkunft_storno_rest enable row level security;   -- aucune politique : seules les fonctions security definer y touchent
revoke all on table public.v2_unterkunft_storno_rest from public, anon, authenticated;

create or replace function public.v2_unterkunft_storno_rest_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'concept:v2_unterkunft_storno_1220' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_unterkunft_storno_rest_an() from public, anon;
grant execute on function public.v2_unterkunft_storno_rest_an() to authenticated, service_role;

create or replace function public.v2_unterkunft_storno_rest_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.v2_unterkunft_storno_rest_an() then raise exception 'Restkosten sind aus' using errcode = '55000'; end if;
  if not public.hat_recht('ansicht.unterkunft') then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('vertrag_id', r.vertrag_id, 'betrag_cent', r.betrag_cent, 'erfasst_am', r.erfasst_am)
                                    order by r.vertrag_id)
                     from public.v2_unterkunft_storno_rest r), '[]'::jsonb);
end;
$$;
revoke all on function public.v2_unterkunft_storno_rest_lesen() from public, anon;
grant execute on function public.v2_unterkunft_storno_rest_lesen() to authenticated, service_role;

create or replace function public.v2_unterkunft_storno_rest_setzen(p_vertrag_id text, p_betrag_cent integer)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.v2_unterkunft_storno_rest_an() then raise exception 'Restkosten sind aus' using errcode = '55000'; end if;
  if not public.hat_recht('schreiben.unterkunft') then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if btrim(coalesce(p_vertrag_id, '')) = '' or char_length(p_vertrag_id) > 200 then raise exception 'Vertrag fehlt' using errcode = '22023'; end if;
  if p_betrag_cent is null or p_betrag_cent < 0 or p_betrag_cent > 100000000 then raise exception 'Ungültiger Betrag' using errcode = '22023'; end if;
  insert into public.v2_unterkunft_storno_rest (vertrag_id, betrag_cent, erfasst_am, erfasst_von, geaendert)
  values (btrim(p_vertrag_id), p_betrag_cent, (now() at time zone 'Europe/Berlin')::date, auth.uid(), now())
  on conflict (vertrag_id) do update set betrag_cent = excluded.betrag_cent, erfasst_am = excluded.erfasst_am,
    erfasst_von = excluded.erfasst_von, geaendert = excluded.geaendert;
  return jsonb_build_object('vertrag_id', btrim(p_vertrag_id), 'betrag_cent', p_betrag_cent);
end;
$$;
revoke all on function public.v2_unterkunft_storno_rest_setzen(text, integer) from public, anon;
grant execute on function public.v2_unterkunft_storno_rest_setzen(text, integer) to authenticated, service_role;
