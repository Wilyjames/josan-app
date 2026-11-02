-- =============================================================================
-- PLAN KV, LOT 4 — state:koordination → koordination_kv_eintraege
--                  (une ligne par todo, objectif, rapport, décision, ajournement)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:koordination =
-- { todos: [], ziele: [], berichte: [], entscheidungen: [],
-- entscheidungAufschuebe: [] }, v10 (koordination/repository.js, KOORD_KEY) —
-- vide aujourd'hui, chaque geste réécrit les cinq listes.
--
-- LA TABLE : une ligne par entrée, `teil` = la liste (todos, ziele, berichte,
-- entscheidungen, entscheidungAufschuebe), eintrag_id = son `id` — pour les
-- ajournements, `lfd` (« <kennung>|vertagt|<bis> ») : l'`id` y est la
-- kennung de la décision, partagée par ses ajournements successifs.
-- titel, status, besitzer lus pour être interrogeables.
--
-- POURQUOI PAS todos / ziele / berichte (20260718400000, 20260912220000) :
-- sur todos, trg_60_zuweisung (after insert) prévient le propriétaire et
-- trg_20_todo_rolle contrôle le rôle — un miroir les allumerait à chaque
-- copie (des cloches pour des tâches qui existent déjà). Les tables restent
-- celles du backend `tables` de la Koordination.
--
-- Éteint par défaut (app_config.kv_spiegel.koordination). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'koordination';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_koordination_paritaet();
--   drop function if exists public.kvs_koordination(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'koordination_kv_eintraege';
--   drop table if exists public.koordination_kv_eintraege;
-- =============================================================================

create table if not exists public.koordination_kv_eintraege (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  titel       text generated always as (coalesce(daten ->> 'titel', daten ->> 'text')) stored,
  status      text generated always as (daten ->> 'status') stored,
  besitzer    text generated always as (coalesce(daten ->> 'besitzerRolle', daten ->> 'besitzer')) stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
create index if not exists koordination_kv_eintraege_teil_idx on public.koordination_kv_eintraege (teil, status);
alter table public.koordination_kv_eintraege enable row level security;
revoke all on public.koordination_kv_eintraege from public, anon, authenticated;
grant select on public.koordination_kv_eintraege to authenticated;
drop policy if exists koordination_kv_eintraege_lesen on public.koordination_kv_eintraege;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy koordination_kv_eintraege_lesen on public.koordination_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('koordination_kv_eintraege', 'betrieb',
  'Plan KV lot 4 (27.10.2026) : la Koordination du KV (state:koordination), une ligne par todo, objectif, rapport, decision, ajournement (teil). Magasin MIXTE de la sortie d usine (todos, ziele, berichte partent ; les decisions restent) : la table suit la cle par le miroir.',
  'state:koordination')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- koordination : state:koordination → koordination_kv_eintraege
create or replace function public.kvs_koordination(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('koordination', 'koordination_kv_eintraege',
    '[{"teil":"todos","pfad":["todos"],"form":"liste"},{"teil":"ziele","pfad":["ziele"],"form":"liste"},{"teil":"berichte","pfad":["berichte"],"form":"liste"},{"teil":"entscheidungen","pfad":["entscheidungen"],"form":"liste"},{"teil":"entscheidungAufschuebe","pfad":["entscheidungAufschuebe"],"form":"liste","id":"lfd"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_koordination(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_koordination_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('koordination', 'koordination_kv_eintraege',
    '[{"teil":"todos","pfad":["todos"],"form":"liste"},{"teil":"ziele","pfad":["ziele"],"form":"liste"},{"teil":"berichte","pfad":["berichte"],"form":"liste"},{"teil":"entscheidungen","pfad":["entscheidungen"],"form":"liste"},{"teil":"entscheidungAufschuebe","pfad":["entscheidungAufschuebe"],"form":"liste","id":"lfd"}]'::jsonb,
    'state:koordination', false)
$$;
revoke all on function public.kvs_koordination_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('koordination', 'state:koordination', false, 'kvs_koordination', 'kvs_koordination_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'koordination_kv_eintraege') then
    alter publication supabase_realtime add table public.koordination_kv_eintraege;
  end if;
end $$;
