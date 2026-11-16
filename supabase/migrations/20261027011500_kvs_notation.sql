-- =============================================================================
-- PLAN KV, LOT 4 — state:notation → notation_kv_eintraege
--                  (une ligne par événement, prise de position, proposition de note)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:notation = 1,9 Ko,
-- v5, { regeln: null, stellungnahmen: [], notenVorschlaege: [4 à `id`],
-- bewertungEreignisse: [] } (notation/repository.js, NOTATION_KEY).
-- read_from.notation = kv.
--
-- LA TABLE : une ligne par entrée, `teil` = la liste (bewertungEreignisse,
-- stellungnahmen, notenVorschlaege), eintrag_id = son `id` ; les règles
-- propres (`regeln`, un objet ou null) en UNE ligne (teil = 'regeln',
-- eintrag_id = '') quand elles existent. mitarbeiter_id et status lus pour
-- être interrogeables.
--
-- POURQUOI PAS stellungnahmen / notation_regeln / bewertung_* : ce sont les
-- tables du backend `tables` de la Notation ; sur stellungnahmen,
-- trg_60_stell_aktiv pose baustellen.stellungnahme_aktiv et, pour un
-- verursacher, un ma_bewertung_ereignis qui ABAISSE la note de l'homme
-- (§2.6) — une règle métier qu'un miroir n'a pas à déclencher.
--
-- Éteint par défaut (app_config.kv_spiegel.notation). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'notation';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_notation_paritaet();
--   drop function if exists public.kvs_notation(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'notation_kv_eintraege';
--   drop table if exists public.notation_kv_eintraege;
-- =============================================================================

create table if not exists public.notation_kv_eintraege (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  mitarbeiter_id text generated always as (daten ->> 'mitarbeiterId') stored,
  status      text generated always as (daten ->> 'status') stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
create index if not exists notation_kv_eintraege_ma_idx on public.notation_kv_eintraege (mitarbeiter_id);
alter table public.notation_kv_eintraege enable row level security;
revoke all on public.notation_kv_eintraege from public, anon, authenticated;
grant select on public.notation_kv_eintraege to authenticated;
drop policy if exists notation_kv_eintraege_lesen on public.notation_kv_eintraege;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy notation_kv_eintraege_lesen on public.notation_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('notation_kv_eintraege', 'betrieb',
  'Plan KV lot 4 (27.10.2026) : la Notation du KV (state:notation), une ligne par evenement, prise de position, proposition de note ; les regles en une ligne. La sortie d usine vide state:notation (KOMPLETT_LEEREN), la table part avec.',
  'state:notation')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- notation : state:notation → notation_kv_eintraege
create or replace function public.kvs_notation(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('notation', 'notation_kv_eintraege',
    '[{"teil":"bewertungEreignisse","pfad":["bewertungEreignisse"],"form":"liste"},{"teil":"stellungnahmen","pfad":["stellungnahmen"],"form":"liste"},{"teil":"notenVorschlaege","pfad":["notenVorschlaege"],"form":"liste"},{"teil":"regeln","pfad":["regeln"],"form":"wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_notation(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_notation_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('notation', 'notation_kv_eintraege',
    '[{"teil":"bewertungEreignisse","pfad":["bewertungEreignisse"],"form":"liste"},{"teil":"stellungnahmen","pfad":["stellungnahmen"],"form":"liste"},{"teil":"notenVorschlaege","pfad":["notenVorschlaege"],"form":"liste"},{"teil":"regeln","pfad":["regeln"],"form":"wert"}]'::jsonb,
    'state:notation', false)
$$;
revoke all on function public.kvs_notation_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('notation', 'state:notation', false, 'kvs_notation', 'kvs_notation_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notation_kv_eintraege') then
    alter publication supabase_realtime add table public.notation_kv_eintraege;
  end if;
end $$;
