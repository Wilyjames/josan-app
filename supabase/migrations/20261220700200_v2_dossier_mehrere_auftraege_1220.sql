-- =============================================================================
-- 20261220700200 · SRV2-SCHNELL (24.12.2026, compte 4) — PLUSIEURS ORDRES DANS UN DOSSIER (concept §14.1) : LE FICHIER QUI MANQUAIT.
-- DÉJÀ EN PRODUCTION (empreintes lues le 24.12.) : ce fichier ne sert qu'à une base neuve, pour qu'elle soit pareille. Rien à y poser.
-- CONSTAT : ce texte a été posé depuis docs/plan-1217/compte3/besoins/concept-v2-dossier-mehrere-auftraege-1220.sql, sans jamais entrer dans supabase/migrations.
-- CE QU'IL POSE : ce texte, sans un mot changé.
--   Après lui, la classe de la table neuve (garde ①), si aucune n'est dite.
-- GARDE : là où il est déjà posé (production), rien n'est exécuté : des migrations plus récentes ont pu compléter ces fonctions.
-- INVERSE : supabase/rollback/20261220700200_v2_dossier_mehrere_auftraege_1220_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/basis-wie-produktion.test.js
-- =============================================================================
do $einmal$
begin
  if to_regprocedure('public.v2_dossier_mehrere_an()') is not null then raise notice '% : schon da, nichts zu tun', 'public.v2_dossier_mehrere_an()'; return; end if;
  execute $srv2$
-- ============================================================
--  BESOIN COORD2 · concept:v2_dossier_mehrere_auftraege_1220 (n°105, lot 14, compte 3, 20.12.2026) — concept §14.1 (Exécution :
--  liste des opérations, dépendances, identité de requête), §14.4, §14.6, §17.1 : PLUSIEURS ordres dans un dossier.
--  ÉCRIT SEULEMENT : jamais posé par le lot (aucun fichier dans supabase/). Inverse : concept-v2-dossier-mehrere-auftraege-1220_inverse.sql.
--  Banc PGlite : src/modules/v2/dossier/__tests__/mehrere-auftraege-1220-pglite.test.js.
--  ① public.zwilling_entscheidung_operationen : une ligne par opération d'un dossier décidé (entscheidung_id, option, op, status,
--    auftrag_id → l'ordre de la Vernetzung, wer, am). Le statut vient de l'exécuteur unique ; aucun texte libre, aucune paie.
--    La table des dossiers (zwilling_entscheidungen) n'est PAS modifiée : la décision « un ordre » d'hier reste intacte.
--  ② zwilling_entscheidung_operationen_melden(p_id, p_option, p_operationen) : clés concept:v2_dossier_1218 ET
--    concept:v2_dossier_mehrere_auftraege_1220 « an » (sinon 55000) ; Büro ; au plus 12 opérations ; un ordre cité doit EXISTER
--    et porter la clé « v2dossier:<id>:<option>:<op> » (aucun second chemin d'écriture) ; une opération déjà notée n'est pas réécrite.
--  ③ zwilling_entscheidung_operationen_lesen(p_ids text[]) : { id: [{ op, option, status, auftrag_status }] } — l'état de l'ordre
--    lu par jointure, jamais une copie.
--  Aucun DELETE, aucun DROP.
-- ============================================================

create table if not exists public.zwilling_entscheidung_operationen (
  entscheidung_id text not null references public.zwilling_entscheidungen (id),
  option          text not null check (char_length(option) between 1 and 120),
  op              text not null check (op ~ '^[A-Za-z0-9_.-]{1,80}$'),
  status          text not null check (status in ('gesendet', 'abgelehnt', 'ausgesetzt')),
  auftrag_id      uuid references public.zwilling_auftraege (id),
  wer             uuid not null,
  am              timestamptz not null default now(),
  primary key (entscheidung_id, option, op),
  check ((status = 'gesendet') or auftrag_id is null)
);
comment on table public.zwilling_entscheidung_operationen is '§14.1 (1220) : les opérations d''un dossier, chacune son ordre de la Vernetzung. Nur über RPC.';
alter table public.zwilling_entscheidung_operationen enable row level security;
revoke all on table public.zwilling_entscheidung_operationen from public, anon, authenticated;

create or replace function public.v2_dossier_mehrere_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.v2_dossier_an()
     and coalesce((select value ->> 'concept:v2_dossier_mehrere_auftraege_1220' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_dossier_mehrere_an() from public, anon, authenticated;
grant execute on function public.v2_dossier_mehrere_an() to service_role;

create or replace function public.zwilling_entscheidung_operationen_melden(p_id text, p_option text, p_operationen jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  x jsonb;
  n int := 0;
begin
  if not public.v2_dossier_mehrere_an() then raise exception 'Mehrere Aufträge sind aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if not exists (select 1 from public.zwilling_entscheidungen e where e.id = p_id) then raise exception 'Entscheidung unbekannt' using errcode = '22023'; end if;
  if jsonb_typeof(p_operationen) is distinct from 'array' or jsonb_array_length(p_operationen) > 12 then
    raise exception 'Höchstens 12 Operationen' using errcode = '22023';
  end if;
  for x in select * from jsonb_array_elements(p_operationen) loop
    if coalesce(x ->> 'status', '') not in ('gesendet', 'abgelehnt', 'ausgesetzt') or coalesce(x ->> 'op', '') !~ '^[A-Za-z0-9_.-]{1,80}$' then
      raise exception 'Operation ungültig' using errcode = '22023';
    end if;
    if x ->> 'auftrag_id' is not null and not exists (select 1 from public.zwilling_auftraege a where a.id = (x ->> 'auftrag_id')::uuid
         and a.schluessel = 'v2dossier:' || p_id || ':' || p_option || ':' || (x ->> 'op')) then
      raise exception 'Auftrag passt nicht zur Operation' using errcode = '22023';
    end if;
    insert into public.zwilling_entscheidung_operationen (entscheidung_id, option, op, status, auftrag_id, wer)
    values (p_id, p_option, x ->> 'op', x ->> 'status', case when x ->> 'status' = 'gesendet' then (x ->> 'auftrag_id')::uuid end, ich)
    on conflict (entscheidung_id, option, op) do nothing;
    if found then n := n + 1; end if;
  end loop;
  return jsonb_build_object('id', p_id, 'option', p_option, 'neu', n);
end;
$$;
revoke all on function public.zwilling_entscheidung_operationen_melden(text, text, jsonb) from public, anon;
grant execute on function public.zwilling_entscheidung_operationen_melden(text, text, jsonb) to authenticated, service_role;

create or replace function public.zwilling_entscheidung_operationen_lesen(p_ids text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.v2_dossier_mehrere_an() then raise exception 'Mehrere Aufträge sind aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if p_ids is null or cardinality(p_ids) > 200 then raise exception 'Höchstens 200 Dossiers' using errcode = '22023'; end if;
  return coalesce((select jsonb_object_agg(y.entscheidung_id, y.liste) from (
    select o.entscheidung_id, jsonb_agg(jsonb_build_object('op', o.op, 'option', o.option, 'status', o.status, 'auftrag_status', a.status) order by o.am, o.op) liste
      from public.zwilling_entscheidung_operationen o left join public.zwilling_auftraege a on a.id = o.auftrag_id
     where o.entscheidung_id = any (p_ids) group by o.entscheidung_id) y), '{}'::jsonb);
end;
$$;
revoke all on function public.zwilling_entscheidung_operationen_lesen(text[]) from public, anon;
grant execute on function public.zwilling_entscheidung_operationen_lesen(text[]) to authenticated, service_role;
$srv2$;
end
$einmal$;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('zwilling_entscheidung_operationen', 'betrieb', 'V2 (20.12.2026) : im Betrieb erfasst, wird mit ihm geleert.', null, 0)
on conflict (tabelle) do nothing;
