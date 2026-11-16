-- =============================================================================
-- PLAN KV, LOT 4 — state:qualis → ma_kv_qualis (une ligne par qualification)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:qualis = un tableau
-- de 5 qualifications à `id` { maId, name, fname, ablauf, fileId }, v63.
--
-- LA TABLE : une ligne par qualification (eintrag_id = son id), l'entrée
-- entière dans `daten` ; ma_id, name, ablauf, file_id lus pour être
-- interrogeables. Classe referenz : state:qualis survit à la sortie d'usine
-- (« ce qui se paramètre reste », global.js).
--
-- POURQUOI PAS ma_nachweise (20260912210000) : la table reçoit DEUX reprises
-- — uebernahme_qualis (state:qualis, source_key 'qualis:<id>') et celle de la
-- Personalakte (state:personalakte, lot du premier agent KV) — en `on
-- conflict do nothing`. Un miroir d'une seule des deux sources dans une
-- table que l'autre remplit aussi ferait de la parité un mensonge (les
-- lignes de l'autre source y seraient « en trop ») et deux écrivains d'une
-- même ligne. La correspondance des deux sources est une décision de la
-- Personalakte ; cette table-ci n'a qu'un écrivain : le miroir.
--
-- Éteint par défaut (app_config.kv_spiegel.qualis). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'qualis';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_qualis_paritaet();
--   drop function if exists public.kvs_qualis(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'ma_kv_qualis';
--   drop table if exists public.ma_kv_qualis;
-- =============================================================================

create table if not exists public.ma_kv_qualis (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  ma_id       text generated always as (daten ->> 'maId') stored,
  name        text generated always as (daten ->> 'name') stored,
  ablauf      text generated always as (daten ->> 'ablauf') stored,
  file_id     text generated always as (daten ->> 'fileId') stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
create index if not exists ma_kv_qualis_ma_idx on public.ma_kv_qualis (ma_id);
alter table public.ma_kv_qualis enable row level security;
revoke all on public.ma_kv_qualis from public, anon, authenticated;
grant select on public.ma_kv_qualis to authenticated;
drop policy if exists ma_kv_qualis_lesen on public.ma_kv_qualis;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy ma_kv_qualis_lesen on public.ma_kv_qualis for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('ma_kv_qualis', 'referenz',
  'Plan KV lot 4 (27.10.2026) : les qualifications des Mitarbeiter du KV (state:qualis), une ligne par qualification. state:qualis se parametre et survit a la sortie d usine (regle 41bis, global.js) : la table garde ce que la cle garde.',
  'state:qualis')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- qualis : state:qualis → ma_kv_qualis
create or replace function public.kvs_qualis(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('qualis', 'ma_kv_qualis',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_qualis(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_qualis_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('qualis', 'ma_kv_qualis',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    'state:qualis', false)
$$;
revoke all on function public.kvs_qualis_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('qualis', 'state:qualis', false, 'kvs_qualis', 'kvs_qualis_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ma_kv_qualis') then
    alter publication supabase_realtime add table public.ma_kv_qualis;
  end if;
end $$;
