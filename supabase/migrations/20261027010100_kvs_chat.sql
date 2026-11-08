-- =============================================================================
-- PLAN KV, LOT 4 — LE CHAT : chat:konv:*, state:msgs, state:dispomsgs → chat_kv_nachrichten
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:msgs = 270 Ko,
-- 169 messages, v98 ; 7 clés chat:konv:<fil> ({ messages: [...] }, 1 à
-- quelques messages chacune) ; state:dispomsgs = [] ; state:chatindex =
-- 7 identifiants de fils. read_from.chat = kv.
--
-- LA TABLE : une ligne par MESSAGE (quelle = la clé KV, eintrag_id = l'id du
-- message), l'entrée entière dans `daten` ; konv_id, ts, von_id, text lus de
-- l'entrée pour être interrogeables. Trois domaines de miroir, un par clé
-- (chat = le préfixe chat:konv:, msgs, dispomsgs) : le backfill
-- (kv_spiegel_angleichen) ne parcourt que la clé ou le préfixe d'un domaine.
--
-- POURQUOI PAS konversationen / nachrichten (20260718500000, 20260912120000) :
--  · ce sont les tables du backend `tables` du chat (modules/chat/repository.js
--    `tables.senden`) : en mode tables l'application insère la ligne ET recopie
--    le message au KV (« miroir KV best-effort »). Un miroir KV → nachrichten
--    insérerait une SECONDE ligne pour le même message (source_id du KV contre
--    la ligne sans source_id de l'application) : un doublon visible, la
--    collision même que le plan doit supprimer ;
--  · trg_04_nachricht_basis force autor_id := auth.uid() — le compte qui
--    ÉCRIT le KV, pas l'auteur du message — et refuse l'écriture sur un fil
--    archivé ; konversationen.typ est un enum NOT NULL que la clé KV ne dit
--    pas toujours (le fil se résout par plan:index et plan:week, konvUuid).
-- Le déversement vers ces tables reste celui de la bascule du chat (source_key),
-- décision de l'équipe ; cette table-ci n'a qu'un écrivain : le miroir.
--
-- CE QUI N'EST PAS MIROITÉ : state:chatindex — une liste d'identifiants de
-- fils, pas des entités ; elle se relit de chat_kv_nachrichten.konv_id.
--
-- Éteint par défaut (app_config.kv_spiegel.chat|msgs|dispomsgs). Lecture et
-- écriture de l'application : INCHANGÉES.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'chat';
--   delete from public.kv_spiegel_quellen where domaene = 'msgs';
--   delete from public.kv_spiegel_quellen where domaene = 'dispomsgs';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_chat_paritaet();
--   drop function if exists public.kvs_chat(text, text, bigint, text);
--   drop function if exists public.kvs_msgs_paritaet();
--   drop function if exists public.kvs_msgs(text, text, bigint, text);
--   drop function if exists public.kvs_dispomsgs_paritaet();
--   drop function if exists public.kvs_dispomsgs(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'chat_kv_nachrichten';
--   drop table if exists public.chat_kv_nachrichten;
-- =============================================================================

create table if not exists public.chat_kv_nachrichten (
  quelle      text not null,                -- la clé KV d'origine
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  konv_id     text generated always as (case when quelle like 'chat:konv:%' then substr(quelle, 11) end) stored,
  ts          text generated always as (daten ->> 'ts') stored,
  von_id      text generated always as (coalesce(daten ->> 'vonId', daten ->> 'maId')) stored,
  text        text generated always as (daten ->> 'text') stored,
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
create index if not exists chat_kv_nachrichten_konv_idx on public.chat_kv_nachrichten (konv_id, ts);
alter table public.chat_kv_nachrichten enable row level security;
revoke all on public.chat_kv_nachrichten from public, anon, authenticated;
grant select on public.chat_kv_nachrichten to authenticated;
drop policy if exists chat_kv_nachrichten_lesen on public.chat_kv_nachrichten;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy chat_kv_nachrichten_lesen on public.chat_kv_nachrichten for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('chat_kv_nachrichten', 'betrieb',
  'Plan KV lot 4 (27.10.2026) : les messages du KV, une ligne par message : chat:konv:<fil> (messages), state:msgs (fil MA-Disposition), state:dispomsgs (poste interne). La sortie d usine vide ces cles (KOMPLETT_LEEREN, chatindex), la table part avec elles.',
  'state:msgs')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- chat : chat:konv:* → chat_kv_nachrichten
create or replace function public.kvs_chat(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('chat', 'chat_kv_nachrichten',
    '[{"teil":"","pfad":["messages"],"form":"liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_chat(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_chat_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('chat', 'chat_kv_nachrichten',
    '[{"teil":"","pfad":["messages"],"form":"liste"}]'::jsonb,
    'chat:konv:', true)
$$;
revoke all on function public.kvs_chat_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('chat', 'chat:konv:', true, 'kvs_chat', 'kvs_chat_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- msgs : state:msgs → chat_kv_nachrichten
create or replace function public.kvs_msgs(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('msgs', 'chat_kv_nachrichten',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_msgs(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_msgs_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('msgs', 'chat_kv_nachrichten',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    'state:msgs', false)
$$;
revoke all on function public.kvs_msgs_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('msgs', 'state:msgs', false, 'kvs_msgs', 'kvs_msgs_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- dispomsgs : state:dispomsgs → chat_kv_nachrichten
create or replace function public.kvs_dispomsgs(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('dispomsgs', 'chat_kv_nachrichten',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_dispomsgs(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_dispomsgs_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('dispomsgs', 'chat_kv_nachrichten',
    '[{"teil":"","pfad":[],"form":"liste"}]'::jsonb,
    'state:dispomsgs', false)
$$;
revoke all on function public.kvs_dispomsgs_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('dispomsgs', 'state:dispomsgs', false, 'kvs_dispomsgs', 'kvs_dispomsgs_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- Le déclencheur : la paire unique trg_95_kv_spiegel, reconstruite depuis le registre.
select public.kv_spiegel_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chat_kv_nachrichten') then
    alter publication supabase_realtime add table public.chat_kv_nachrichten;
  end if;
end $$;
