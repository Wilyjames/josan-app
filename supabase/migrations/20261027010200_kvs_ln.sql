-- =============================================================================
-- PLAN KV, LOT 4 — state:ln → ln_kv_nachweise (une ligne par Kasten)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:ln = 1,5 Ko, v66,
-- un objet indexé par « <semaine>|<bloc>|<jour> » → { st, ts, anr, von, bis,
-- wer, tage, fname, fileId, quelle, zeitraum, baustelle }, 7 entrées.
-- read_from.ln = kv.
--
-- LA TABLE : une ligne par entrée (eintrag_id = la clé du Kasten), l'entrée
-- entière dans `daten` ; st, anr, baustelle, file_id lus pour être
-- interrogeables.
--
-- POURQUOI PAS leistungsnachweise (20260717300000, 20260912160000) : c'est
-- la table du backend `tables` du module LN (modules/ln/repository.js lit et
-- écrit leistungsnachweise quand read_from.ln = tables) — un miroir y serait
-- un second écrivain de la même ligne. Et la reprise existante
-- (uebernahme_ln_kv) éclate l'entrée en quatre tables (boxen, dateien,
-- entscheidungen) en `on conflict do nothing` : elle n'efface ni ne met à
-- jour, sa parité ne peut pas revenir à 0. Elle reste l'outil de la bascule
-- du module ; cette table-ci n'a qu'un écrivain : le miroir.
--
-- Éteint par défaut (app_config.kv_spiegel.ln). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'ln';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_ln_paritaet();
--   drop function if exists public.kvs_ln(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'ln_kv_nachweise';
--   drop table if exists public.ln_kv_nachweise;
-- =============================================================================

create table if not exists public.ln_kv_nachweise (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  st          text generated always as (daten ->> 'st') stored,
  anr         text generated always as (daten ->> 'anr') stored,
  baustelle   text generated always as (daten ->> 'baustelle') stored,
  file_id     text generated always as (daten ->> 'fileId') stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.ln_kv_nachweise enable row level security;
revoke all on public.ln_kv_nachweise from public, anon, authenticated;
grant select on public.ln_kv_nachweise to authenticated;
drop policy if exists ln_kv_nachweise_lesen on public.ln_kv_nachweise;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy ln_kv_nachweise_lesen on public.ln_kv_nachweise for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('ln_kv_nachweise', 'betrieb',
  'Plan KV lot 4 (27.10.2026) : les Leistungsnachweise du KV (state:ln), une ligne par Kasten. La sortie d usine vide state:ln (KOMPLETT_LEEREN), la table part avec.',
  'state:ln')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ln : state:ln → ln_kv_nachweise
create or replace function public.kvs_ln(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('ln', 'ln_kv_nachweise',
    '[{"teil":"","pfad":[],"form":"objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_ln(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_ln_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('ln', 'ln_kv_nachweise',
    '[{"teil":"","pfad":[],"form":"objekt"}]'::jsonb,
    'state:ln', false)
$$;
revoke all on function public.kvs_ln_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('ln', 'state:ln', false, 'kvs_ln', 'kvs_ln_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ln_kv_nachweise') then
    alter publication supabase_realtime add table public.ln_kv_nachweise;
  end if;
end $$;
