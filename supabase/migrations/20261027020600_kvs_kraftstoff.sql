-- =============================================================================
-- PLAN KV, LOT 5 — LE CARBURANT : state:fuelreq, state:tankbelegzuordnung
--                  → kraftstoff_kv_eintraege (une ligne par fait)
-- =============================================================================
-- FORME (lue dans le code ; mesure Production non refaite dans cette session) :
--  · state:fuelreq = { anfragen[], transaktionen[], belege[], bewegungen[],
--    konten{}, chats[], rueckzahlungen[], lohnabzuege[], belegverluste[],
--    verbrauchRegeln{} } (kraftstoff/repository.js, FUELREQ_KEY, LEER) ;
--  · state:tankbelegzuordnung = { <beleg> : { … , ziele[]? } } (partagée
--    avec le LN-Management). Inventaire du 27.10 : 23 écritures (avec fuelwk).
--
-- LA TABLE : une ligne par entrée, `teil` = la collection, eintrag_id = son
-- `id` (konten : la clé du compte ; verbrauchRegeln : une ligne, teil
-- 'verbrauchRegeln') ; une ligne par Beleg rattaché (tankbelegzuordnung, la
-- clé du Beleg). status et mitarbeiter_id lus pour être interrogeables.
--
-- POURQUOI PAS kraftstoff_anfragen / tankbelege / tankbeleg_zuordnungen
-- (20260717200001, 20260912180000) : kraftstoff_anfragen est la table du
-- backend `tables` du module (kraftstoff/repository.js l'écrit) et porte
-- trg_20_verbuchung et trg_25_kosten_baustelle — la comptabilité du compte
-- carburant et le coût du chantier, recalculés à chaque écriture ; un miroir
-- les compterait une seconde fois. tankbeleg_zuordnungen éclate UN
-- rattachement en autant de lignes que de chantiers (reprise du 12.09) : la
-- correspondance se tranche à la bascule, avec la table des Belege.
--
-- Éteint par défaut (app_config.kv_spiegel.fuelreq|tankbelegzuordnung).
-- Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'fuelreq';
--   delete from public.kv_spiegel_quellen where domaene = 'tankbelegzuordnung';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_fuelreq_paritaet();
--   drop function if exists public.kvs_fuelreq(text, text, bigint, text);
--   drop function if exists public.kvs_tankbelegzuordnung_paritaet();
--   drop function if exists public.kvs_tankbelegzuordnung(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'kraftstoff_kv_eintraege';
--   drop table if exists public.kraftstoff_kv_eintraege;
-- =============================================================================

create table if not exists public.kraftstoff_kv_eintraege (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  status      text generated always as (daten ->> 'status') stored,
  mitarbeiter_id text generated always as (coalesce(daten ->> 'mitarbeiterId', daten ->> 'maId')) stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
create index if not exists kraftstoff_kv_eintraege_teil_idx on public.kraftstoff_kv_eintraege (teil, status);
alter table public.kraftstoff_kv_eintraege enable row level security;
revoke all on public.kraftstoff_kv_eintraege from public, anon, authenticated;
grant select on public.kraftstoff_kv_eintraege to authenticated;
drop policy if exists kraftstoff_kv_eintraege_lesen on public.kraftstoff_kv_eintraege;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy kraftstoff_kv_eintraege_lesen on public.kraftstoff_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('kraftstoff_kv_eintraege', 'betrieb',
  'Plan KV lot 5 (27.10.2026) : le carburant du KV, une ligne par demande, transaction, Beleg, mouvement, compte, fil, remboursement, retenue, perte (state:fuelreq, teil) et par rattachement de Tankbeleg (state:tankbelegzuordnung). La sortie d usine vide ces saisies, la table suit la cle par le miroir.',
  'state:fuelreq')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- fuelreq : state:fuelreq → kraftstoff_kv_eintraege
create or replace function public.kvs_fuelreq(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('fuelreq', 'kraftstoff_kv_eintraege',
    '[{"teil":"anfragen","pfad":["anfragen"],"form":"liste"},{"teil":"transaktionen","pfad":["transaktionen"],"form":"liste"},{"teil":"belege","pfad":["belege"],"form":"liste"},{"teil":"bewegungen","pfad":["bewegungen"],"form":"liste"},{"teil":"konten","pfad":["konten"],"form":"objekt"},{"teil":"chats","pfad":["chats"],"form":"liste"},{"teil":"rueckzahlungen","pfad":["rueckzahlungen"],"form":"liste"},{"teil":"lohnabzuege","pfad":["lohnabzuege"],"form":"liste"},{"teil":"belegverluste","pfad":["belegverluste"],"form":"liste"},{"teil":"verbrauchRegeln","pfad":["verbrauchRegeln"],"form":"wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_fuelreq(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fuelreq_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('fuelreq', 'kraftstoff_kv_eintraege',
    '[{"teil":"anfragen","pfad":["anfragen"],"form":"liste"},{"teil":"transaktionen","pfad":["transaktionen"],"form":"liste"},{"teil":"belege","pfad":["belege"],"form":"liste"},{"teil":"bewegungen","pfad":["bewegungen"],"form":"liste"},{"teil":"konten","pfad":["konten"],"form":"objekt"},{"teil":"chats","pfad":["chats"],"form":"liste"},{"teil":"rueckzahlungen","pfad":["rueckzahlungen"],"form":"liste"},{"teil":"lohnabzuege","pfad":["lohnabzuege"],"form":"liste"},{"teil":"belegverluste","pfad":["belegverluste"],"form":"liste"},{"teil":"verbrauchRegeln","pfad":["verbrauchRegeln"],"form":"wert"}]'::jsonb,
    'state:fuelreq', false)
$$;
revoke all on function public.kvs_fuelreq_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('fuelreq', 'state:fuelreq', false, 'kvs_fuelreq', 'kvs_fuelreq_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- tankbelegzuordnung : state:tankbelegzuordnung → kraftstoff_kv_eintraege
create or replace function public.kvs_tankbelegzuordnung(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('tankbelegzuordnung', 'kraftstoff_kv_eintraege',
    '[{"teil":"","pfad":[],"form":"objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_tankbelegzuordnung(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_tankbelegzuordnung_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('tankbelegzuordnung', 'kraftstoff_kv_eintraege',
    '[{"teil":"","pfad":[],"form":"objekt"}]'::jsonb,
    'state:tankbelegzuordnung', false)
$$;
revoke all on function public.kvs_tankbelegzuordnung_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('tankbelegzuordnung', 'state:tankbelegzuordnung', false, 'kvs_tankbelegzuordnung', 'kvs_tankbelegzuordnung_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'kraftstoff_kv_eintraege') then
    alter publication supabase_realtime add table public.kraftstoff_kv_eintraege;
  end if;
end $$;
