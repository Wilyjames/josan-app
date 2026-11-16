-- =============================================================================
-- PLAN KV, LOT 5 — state:hinweise → baustellen_kv_hinweise (une ligne par Kasten)
-- =============================================================================
-- FORME (lue dans le code ; mesure Production non refaite dans cette session) :
-- state:hinweise = { "<wi>_<bloc>" : texte } (legacy/App.jsx setHinweise ;
-- notifications/logic.js hinweiseZuNotifications). Inventaire du 27.10 : 116
-- écritures.
--
-- LA TABLE : une ligne par entrée (eintrag_id = la clé telle quelle), le texte
-- dans `daten` (et en colonne `text`).
--
-- POURQUOI PAS baustellen_hinweise (20260912230000) : la table identifie le
-- Kasten par le TAG stable de la semaine (unique (woche_tag, block)) ; la clé
-- du KV le désigne par l'INDEX de la semaine dans la liste (`wi`), une position
-- qui glisse quand une semaine s'ajoute ou part. Traduire l'index en tag au
-- moment du miroir figerait une correspondance que le KV, lui, ne fige pas —
-- c'est une décision de la bascule (lire plan:index au même instant que la clé).
--
-- Éteint par défaut (app_config.kv_spiegel.hinweise). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'hinweise';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_hinweise_paritaet();
--   drop function if exists public.kvs_hinweise(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'baustellen_kv_hinweise';
--   drop table if exists public.baustellen_kv_hinweise;
-- =============================================================================

create table if not exists public.baustellen_kv_hinweise (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  text        text generated always as (daten #>> '{}') stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.baustellen_kv_hinweise enable row level security;
revoke all on public.baustellen_kv_hinweise from public, anon, authenticated;
grant select on public.baustellen_kv_hinweise to authenticated;
drop policy if exists baustellen_kv_hinweise_lesen on public.baustellen_kv_hinweise;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy baustellen_kv_hinweise_lesen on public.baustellen_kv_hinweise for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('baustellen_kv_hinweise', 'betrieb',
  'Plan KV lot 5 (27.10.2026) : les Baustellen-Hinweise du KV (state:hinweise), une ligne par Kasten. La sortie d usine vide la cle (KOMPLETT_LEEREN), la table part avec.',
  'state:hinweise')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- hinweise : state:hinweise → baustellen_kv_hinweise
create or replace function public.kvs_hinweise(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('hinweise', 'baustellen_kv_hinweise',
    '[{"teil":"","pfad":[],"form":"objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_hinweise(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_hinweise_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('hinweise', 'baustellen_kv_hinweise',
    '[{"teil":"","pfad":[],"form":"objekt"}]'::jsonb,
    'state:hinweise', false)
$$;
revoke all on function public.kvs_hinweise_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('hinweise', 'state:hinweise', false, 'kvs_hinweise', 'kvs_hinweise_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'baustellen_kv_hinweise') then
    alter publication supabase_realtime add table public.baustellen_kv_hinweise;
  end if;
end $$;
