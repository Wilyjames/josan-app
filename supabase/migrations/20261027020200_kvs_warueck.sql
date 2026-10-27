-- =============================================================================
-- PLAN KV, LOT 5 — state:warueck → bestaetigung_kv_rueckmeldungen (une ligne par retour WhatsApp)
-- =============================================================================
-- FORME (lue dans le code ; la mesure en Production n'a pas pu être refaite dans
-- cette session) : state:warueck = un tableau de retours à `id` { tag, name,
-- antwort, grund, quelle, status, clientRequestId?, … } (bestaetigung/
-- repository.js, RUECK_KEY ; « l'envoi porte sa propre clef »). Inventaire du
-- 27.10 : 166 écritures.
--
-- LA TABLE : une ligne par retour (eintrag_id = son id), l'entrée entière dans
-- `daten` ; woche_tag, name, status lus pour être interrogeables.
--
-- POURQUOI PAS whatsapp_rueckmeldungen (20260717100000 / 20260912140000) :
-- trg_70_eingang (after insert) appelle whatsapp_eingang_benachrichtigen —
-- une CLOCHE pour chaque retour inséré ; trg_00_entscheid_schutz garde les
-- décisions. Un miroir y sonnerait pour des retours déjà connus. La reprise
-- (uebernahme_rueckmeldungen) reste l'outil de la bascule, sous josan.intern.
--
-- Éteint par défaut (app_config.kv_spiegel.warueck). Application : INCHANGÉE.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'warueck';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_warueck_paritaet();
--   drop function if exists public.kvs_warueck(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'bestaetigung_kv_rueckmeldungen';
--   drop table if exists public.bestaetigung_kv_rueckmeldungen;
-- =============================================================================

create table if not exists public.bestaetigung_kv_rueckmeldungen (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  woche_tag   text generated always as (daten ->> 'tag') stored,
  name        text generated always as (daten ->> 'name') stored,
  status      text generated always as (daten ->> 'status') stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
create index if not exists bestaetigung_kv_rueckmeldungen_woche_idx on public.bestaetigung_kv_rueckmeldungen (woche_tag);
alter table public.bestaetigung_kv_rueckmeldungen enable row level security;
revoke all on public.bestaetigung_kv_rueckmeldungen from public, anon, authenticated;
grant select on public.bestaetigung_kv_rueckmeldungen to authenticated;
drop policy if exists bestaetigung_kv_rueckmeldungen_lesen on public.bestaetigung_kv_rueckmeldungen;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy bestaetigung_kv_rueckmeldungen_lesen on public.bestaetigung_kv_rueckmeldungen for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('bestaetigung_kv_rueckmeldungen', 'betrieb',
  'Plan KV lot 5 (27.10.2026) : les retours WhatsApp saisis du KV (state:warueck), une ligne par retour. La sortie d usine vide la cle (KOMPLETT_LEEREN), la table part avec.',
  'state:warueck')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- warueck : state:warueck → bestaetigung_kv_rueckmeldungen
create or replace function public.kvs_warueck(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('warueck', 'bestaetigung_kv_rueckmeldungen',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_warueck(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_warueck_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('warueck', 'bestaetigung_kv_rueckmeldungen',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    'state:warueck', false)
$$;
revoke all on function public.kvs_warueck_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('warueck', 'state:warueck', false, 'kvs_warueck', 'kvs_warueck_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'bestaetigung_kv_rueckmeldungen') then
    alter publication supabase_realtime add table public.bestaetigung_kv_rueckmeldungen;
  end if;
end $$;
