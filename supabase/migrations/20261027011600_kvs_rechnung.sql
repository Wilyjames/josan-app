-- =============================================================================
-- PLAN KV, LOT 4 — LES FACTURES : state:rechnreg, state:rechnungzuordnung
--                  → rechnung_kv_eintraege
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:rechnreg =
-- { zaehler, eintraege } à la forme d'avant (v1, 22 octets) — l'écran
-- (legacy/App.jsx, setRechnreg) écrit { stand, rows: [factures à `nr`] } à
-- chaque import du registre ; state:rechnungzuordnung = {} (v2) —
-- « <semaine>|<bloc> » → { nr, betrag, bestaetigt, manuell, von, ts… }
-- (ln/rechnungRepository.js).
--
-- LA TABLE : une ligne par facture du registre (teil 'rows', eintrag_id =
-- `nr`) et la date du registre (teil 'stand', une ligne) ; une ligne par
-- rattachement (eintrag_id = la clé du Kasten). Deux domaines de miroir, un
-- par clé. nr et bestaetigt lus pour être interrogeables.
--
-- POURQUOI PAS rechnung_zuordnungen / rechnung_register_* : sur
-- rechnung_zuordnungen, trg_45_erloes recalcule le chiffre d'affaires à
-- chaque insertion, mise à jour ou effacement — une règle métier ; la reprise
-- du registre (uebernahme_rechnreg_kv) pose un import par `stand` en `on
-- conflict do nothing` : elle ne suit pas un registre qui change.
--
-- Éteint par défaut (app_config.kv_spiegel.rechnreg|rechnungzuordnung).
-- Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'rechnreg';
--   delete from public.kv_spiegel_quellen where domaene = 'rechnungzuordnung';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_rechnreg_paritaet();
--   drop function if exists public.kvs_rechnreg(text, text, bigint, text);
--   drop function if exists public.kvs_rechnungzuordnung_paritaet();
--   drop function if exists public.kvs_rechnungzuordnung(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'rechnung_kv_eintraege';
--   drop table if exists public.rechnung_kv_eintraege;
-- =============================================================================

create table if not exists public.rechnung_kv_eintraege (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  nr          text generated always as (daten ->> 'nr') stored,
  bestaetigt  boolean generated always as (case when jsonb_typeof(daten -> 'bestaetigt') = 'boolean' then (daten ->> 'bestaetigt')::boolean end) stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
create index if not exists rechnung_kv_eintraege_nr_idx on public.rechnung_kv_eintraege (nr);
alter table public.rechnung_kv_eintraege enable row level security;
revoke all on public.rechnung_kv_eintraege from public, anon, authenticated;
grant select on public.rechnung_kv_eintraege to authenticated;
drop policy if exists rechnung_kv_eintraege_lesen on public.rechnung_kv_eintraege;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy rechnung_kv_eintraege_lesen on public.rechnung_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('rechnung_kv_eintraege', 'betrieb',
  'Plan KV lot 4 (27.10.2026) : le registre des factures (state:rechnreg, une ligne par facture) et leurs rattachements aux Kasten (state:rechnungzuordnung, une ligne par Kasten). La sortie d usine vide les deux cles (KOMPLETT_LEEREN), la table part avec.',
  'state:rechnreg')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- rechnreg : state:rechnreg → rechnung_kv_eintraege
create or replace function public.kvs_rechnreg(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('rechnreg', 'rechnung_kv_eintraege',
    '[{"teil":"rows","pfad":["rows"],"form":"liste","id":"nr"},{"teil":"stand","pfad":["stand"],"form":"wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_rechnreg(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_rechnreg_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('rechnreg', 'rechnung_kv_eintraege',
    '[{"teil":"rows","pfad":["rows"],"form":"liste","id":"nr"},{"teil":"stand","pfad":["stand"],"form":"wert"}]'::jsonb,
    'state:rechnreg', false)
$$;
revoke all on function public.kvs_rechnreg_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('rechnreg', 'state:rechnreg', false, 'kvs_rechnreg', 'kvs_rechnreg_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- rechnungzuordnung : state:rechnungzuordnung → rechnung_kv_eintraege
create or replace function public.kvs_rechnungzuordnung(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('rechnungzuordnung', 'rechnung_kv_eintraege',
    '[{"teil":"","pfad":[],"form":"objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_rechnungzuordnung(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_rechnungzuordnung_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('rechnungzuordnung', 'rechnung_kv_eintraege',
    '[{"teil":"","pfad":[],"form":"objekt"}]'::jsonb,
    'state:rechnungzuordnung', false)
$$;
revoke all on function public.kvs_rechnungzuordnung_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('rechnungzuordnung', 'state:rechnungzuordnung', false, 'kvs_rechnungzuordnung', 'kvs_rechnungzuordnung_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'rechnung_kv_eintraege') then
    alter publication supabase_realtime add table public.rechnung_kv_eintraege;
  end if;
end $$;
