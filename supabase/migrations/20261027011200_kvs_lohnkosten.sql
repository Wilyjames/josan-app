-- =============================================================================
-- PLAN KV, LOT 4 — state:lohnkosten → lohnkosten_kv_perioden (une ligne par période)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:lohnkosten = 0,6 Ko,
-- v5 ; la forme que lit statistik/lohnkosten.js (normLohnkosten) : un objet
-- « <période> » → { <chantier> : centimes, _ts }.
--
-- LA TABLE : une ligne par période (eintrag_id = la période), la feuille
-- entière dans `daten` (les chantiers et leur `_ts`). Une période est ce que
-- l'écran saisit et réécrit d'un geste : c'est l'entité.
-- Aucune table de processus n'existait pour cette clé (l'inventaire du 27.10
-- la range avec lohn_konfig, qui porte autre chose).
--
-- Éteint par défaut (app_config.kv_spiegel.lohnkosten). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'lohnkosten';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_lohnkosten_paritaet();
--   drop function if exists public.kvs_lohnkosten(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'lohnkosten_kv_perioden';
--   drop table if exists public.lohnkosten_kv_perioden;
-- =============================================================================

create table if not exists public.lohnkosten_kv_perioden (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  periode     text generated always as (eintrag_id) stored,
  stand       text generated always as (daten ->> '_ts') stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.lohnkosten_kv_perioden enable row level security;
revoke all on public.lohnkosten_kv_perioden from public, anon, authenticated;
grant select on public.lohnkosten_kv_perioden to authenticated;
drop policy if exists lohnkosten_kv_perioden_lesen on public.lohnkosten_kv_perioden;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy lohnkosten_kv_perioden_lesen on public.lohnkosten_kv_perioden for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('lohnkosten_kv_perioden', 'betrieb',
  'Plan KV lot 4 (27.10.2026) : les couts salariaux par chantier du KV (state:lohnkosten), une ligne par periode. La sortie d usine vide la cle (KOMPLETT_LEEREN), la table part avec.',
  'state:lohnkosten')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- lohnkosten : state:lohnkosten → lohnkosten_kv_perioden
create or replace function public.kvs_lohnkosten(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('lohnkosten', 'lohnkosten_kv_perioden',
    '[{"teil":"","pfad":[],"form":"objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_lohnkosten(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lohnkosten_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('lohnkosten', 'lohnkosten_kv_perioden',
    '[{"teil":"","pfad":[],"form":"objekt"}]'::jsonb,
    'state:lohnkosten', false)
$$;
revoke all on function public.kvs_lohnkosten_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lohnkosten', 'state:lohnkosten', false, 'kvs_lohnkosten', 'kvs_lohnkosten_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'lohnkosten_kv_perioden') then
    alter publication supabase_realtime add table public.lohnkosten_kv_perioden;
  end if;
end $$;
