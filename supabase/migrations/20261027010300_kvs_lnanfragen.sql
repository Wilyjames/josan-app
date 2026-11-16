-- =============================================================================
-- PLAN KV, LOT 4 — state:lnanfragen → ln_kv_anfragen (une ligne par réclamation)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:lnanfragen = un
-- tableau de 2 réclamations à `id` (key, tag, bi, titel, anr, von, bis,
-- empfaenger[], ganzesTeam, status, mahnungen, letzteMahnung, letzterRuf…),
-- v3. Écrivain : modules/ln/anfrageRepository.js (anfordern, erledigen).
--
-- LA TABLE : une ligne par réclamation (eintrag_id = son id), l'entrée
-- entière dans `daten` (les destinataires compris) ; kasten_key, status, anr,
-- mahnungen lus pour être interrogeables.
--
-- POURQUOI PAS ln_anfragen (20260912160000) : la reprise existante
-- (uebernahme_lnanfragen_kv) écrit ln_anfragen + ln_anfrage_empfaenger +
-- ln_anfrage_mahnungen en `on conflict do nothing` et invente une ligne de
-- relance par compte ; elle ne met rien à jour (une réclamation « erledigt »
-- resterait « offen »). Une table reprise par deux règles divergerait ; la
-- reprise reste l'outil de la bascule du module LN.
--
-- Éteint par défaut (app_config.kv_spiegel.lnanfragen). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'lnanfragen';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_lnanfragen_paritaet();
--   drop function if exists public.kvs_lnanfragen(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'ln_kv_anfragen';
--   drop table if exists public.ln_kv_anfragen;
-- =============================================================================

create table if not exists public.ln_kv_anfragen (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  kasten_key  text generated always as (daten ->> 'key') stored,
  status      text generated always as (daten ->> 'status') stored,
  anr         text generated always as (daten ->> 'anr') stored,
  mahnungen   integer generated always as (case when jsonb_typeof(daten -> 'mahnungen') = 'number' then (daten ->> 'mahnungen')::numeric::int end) stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
create index if not exists ln_kv_anfragen_kasten_idx on public.ln_kv_anfragen (kasten_key);
alter table public.ln_kv_anfragen enable row level security;
revoke all on public.ln_kv_anfragen from public, anon, authenticated;
grant select on public.ln_kv_anfragen to authenticated;
drop policy if exists ln_kv_anfragen_lesen on public.ln_kv_anfragen;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy ln_kv_anfragen_lesen on public.ln_kv_anfragen for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('ln_kv_anfragen', 'betrieb',
  'Plan KV lot 4 (27.10.2026) : les reclamations de Leistungsnachweis du KV (state:lnanfragen), une ligne par reclamation. La sortie d usine vide la cle (KOMPLETT_LEEREN), la table la suit.',
  'state:lnanfragen')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- lnanfragen : state:lnanfragen → ln_kv_anfragen
create or replace function public.kvs_lnanfragen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('lnanfragen', 'ln_kv_anfragen',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_lnanfragen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lnanfragen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('lnanfragen', 'ln_kv_anfragen',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    'state:lnanfragen', false)
$$;
revoke all on function public.kvs_lnanfragen_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lnanfragen', 'state:lnanfragen', false, 'kvs_lnanfragen', 'kvs_lnanfragen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ln_kv_anfragen') then
    alter publication supabase_realtime add table public.ln_kv_anfragen;
  end if;
end $$;
