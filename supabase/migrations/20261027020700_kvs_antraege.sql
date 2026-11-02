-- =============================================================================
-- PLAN KV, LOT 5 — LES DEMANDES : state:antraege, state:sonstige_antraege
--                  → antraege_kv_eintraege (une ligne par demande)
-- =============================================================================
-- FORME (lue dans le code ; mesure Production non refaite dans cette session) :
--  · state:antraege = un tableau de demandes à `id` { typ (urlaub, krank,
--    gespraech, sonstige…), name, maId|mitarbeiterId, von, bis, status, … }
--    (verwaltung/repository.js ANTRAEGE_KEY, zeitbefund/repository.js) ;
--  · state:sonstige_antraege = { antraege: [tausch, vorschuss…], checkins: [] }
--    (antraege/repository.js, SONSTIGE_KEY). Inventaire du 27.10 : 22 écritures.
--
-- LA TABLE : une ligne par demande (eintrag_id = son id ; teil '' pour
-- state:antraege, 'antraege' / 'checkins' pour state:sonstige_antraege) ;
-- typ, status, mitarbeiter_id lus pour être interrogeables.
--
-- POURQUOI PAS presence / sonstige_antraege / checkins / urlaub_* : la
-- reprise du 12.09 range les congés et maladies dans presence, dont
-- trg_60_presence_konflikt cherche les conflits avec le plan à chaque
-- insertion (une règle métier) ; elle ne sait placer que les demandes dont
-- l'homme est reconnu et laisse « gespraech/sonstige » à une migration
-- suivante ; sonstige_antraege ne prend que tausch/vorschuss. Un miroir
-- partiel serait une parité fausse : la correspondance se tranche à la
-- bascule de la Verwaltung.
--
-- Éteint par défaut (app_config.kv_spiegel.antraege|sonstige_antraege).
-- Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'antraege';
--   delete from public.kv_spiegel_quellen where domaene = 'sonstige_antraege';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_antraege_paritaet();
--   drop function if exists public.kvs_antraege(text, text, bigint, text);
--   drop function if exists public.kvs_sonstige_antraege_paritaet();
--   drop function if exists public.kvs_sonstige_antraege(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'antraege_kv_eintraege';
--   drop table if exists public.antraege_kv_eintraege;
-- =============================================================================

create table if not exists public.antraege_kv_eintraege (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  typ         text generated always as (daten ->> 'typ') stored,
  status      text generated always as (daten ->> 'status') stored,
  mitarbeiter_id text generated always as (coalesce(daten ->> 'mitarbeiterId', daten ->> 'maId')) stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
create index if not exists antraege_kv_eintraege_ma_idx on public.antraege_kv_eintraege (mitarbeiter_id);
alter table public.antraege_kv_eintraege enable row level security;
revoke all on public.antraege_kv_eintraege from public, anon, authenticated;
grant select on public.antraege_kv_eintraege to authenticated;
drop policy if exists antraege_kv_eintraege_lesen on public.antraege_kv_eintraege;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy antraege_kv_eintraege_lesen on public.antraege_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('antraege_kv_eintraege', 'betrieb',
  'Plan KV lot 5 (27.10.2026) : les demandes du KV, une ligne par demande de conge ou d absence (state:antraege) et par demande diverse ou check-in (state:sonstige_antraege, teil). La sortie d usine vide les deux cles (KOMPLETT_LEEREN), la table part avec.',
  'state:antraege')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- antraege : state:antraege → antraege_kv_eintraege
create or replace function public.kvs_antraege(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('antraege', 'antraege_kv_eintraege',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_antraege(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_antraege_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('antraege', 'antraege_kv_eintraege',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    'state:antraege', false)
$$;
revoke all on function public.kvs_antraege_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('antraege', 'state:antraege', false, 'kvs_antraege', 'kvs_antraege_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- sonstige_antraege : state:sonstige_antraege → antraege_kv_eintraege
create or replace function public.kvs_sonstige_antraege(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('sonstige_antraege', 'antraege_kv_eintraege',
    '[{"teil":"antraege","pfad":["antraege"],"form":"liste"},{"teil":"checkins","pfad":["checkins"],"form":"liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_sonstige_antraege(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_sonstige_antraege_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('sonstige_antraege', 'antraege_kv_eintraege',
    '[{"teil":"antraege","pfad":["antraege"],"form":"liste"},{"teil":"checkins","pfad":["checkins"],"form":"liste"}]'::jsonb,
    'state:sonstige_antraege', false)
$$;
revoke all on function public.kvs_sonstige_antraege_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('sonstige_antraege', 'state:sonstige_antraege', false, 'kvs_sonstige_antraege', 'kvs_sonstige_antraege_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'antraege_kv_eintraege') then
    alter publication supabase_realtime add table public.antraege_kv_eintraege;
  end if;
end $$;
