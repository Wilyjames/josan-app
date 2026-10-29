-- =============================================================================
-- EXT Plan F2 (29.10.2026, K3-F2-PLANUNG, #20 6492896022) — Kanäle:
-- 4 app_state-Schlüssel ohne Spiegel, lesbar aus EINER Formtabelle.
-- =============================================================================
-- MUSTER (docs/EXT-DOMAENEN-EF.md §3, F2; wie hinweise 20261027020300 und
-- material 20261027080000): eine Tabelle in Formgemeinschaft (quelle, teil,
-- eintrag_id, daten) für den ganzen Fachbereich; je Schlüssel eine Domäne mit
-- kvs_<d> = kv4_spiegeln (Spezifikation des GANZEN Werts, der Rest hält die
-- Form trg_96), kvs_<d>_paritaet = kv4_paritaet, Spiegel-Register, Lesequelle
-- kv4. Spezifikation aus dem Code gelesen (je Domäne unten).
--
-- SCHALTER. Nichts geschaltet: der Spiegel ist aus, bis app_config.kv_spiegel
-- .<d> = an (Deploy-Agent, je Schritt Inhaber-OK); read_from["kvs:<d>"] fehlt
-- = kv, die Anwendung liest wie in 3.5.5. Beim Einschalten füllt
-- kv_spiegel_angleichen(<d>, true) die Tabelle aus dem aktuellen KV-Wert.
--
-- RECHTE. Lesen der Tabelle: die Regel der KV-Zeile (app_state_lesbar(quelle)).
-- Schreiben: nur der Spiegel (keine Policy). role_permissions: nicht berührt.
-- Additiv: kein drop, kein alter an bestehenden Tabellen.
--
-- NICHT IN DIESER MIGRATION: `ln:*` und `ln:sakra:*` aus der F2-Liste sind KEINE
-- app_state-Schlüssel. `ln:<Kasten>` ist die Dokument-ID im Datencenter
-- (datencenter/logic.js, baustelleCascade.js), `ln:sakra:<Name>` das Kennwort
-- der Eingabesperre (SakraLnBereich.jsx, eingabeBeginnt). Kein sGet/sSet.
--

-- ROLLBACK:
--   delete from public.kv_lese_quellen where domaene in ('chatindex', 'sakrakanal', 'lnklaerung', 'smart_bilanz');
--   delete from public.kv_spiegel_quellen where domaene in ('chatindex', 'sakrakanal', 'lnklaerung', 'smart_bilanz');
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_chatindex_paritaet(); drop function if exists public.kvs_chatindex(text, text, bigint, text);
--   drop function if exists public.kvs_sakrakanal_paritaet(); drop function if exists public.kvs_sakrakanal(text, text, bigint, text);
--   drop function if exists public.kvs_lnklaerung_paritaet(); drop function if exists public.kvs_lnklaerung(text, text, bigint, text);
--   drop function if exists public.kvs_smart_bilanz_paritaet(); drop function if exists public.kvs_smart_bilanz(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'kanal_kv_eintraege';
--   drop table if exists public.kanal_kv_eintraege;
-- =============================================================================

-- ① die Tabelle ---------------------------------------------------------------
create table if not exists public.kanal_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel
  teil        text not null default '',     -- die Sammlung im Wert ('' = Wurzel)
  eintrag_id  text not null,                -- die Identität des Eintrags in seiner Sammlung
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.kanal_kv_eintraege enable row level security;
revoke all on public.kanal_kv_eintraege from public, anon, authenticated;
grant select on public.kanal_kv_eintraege to authenticated;
drop policy if exists kanal_kv_eintraege_lesen on public.kanal_kv_eintraege;
-- Lesen: die Regel der KV-Zeile (app_state_lesbar), Zeile für Zeile. Schreiben: nur der Spiegel (keine Policy).
create policy kanal_kv_eintraege_lesen on public.kanal_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('kanal_kv_eintraege', 'betrieb',
   'EXT Plan F2 (29.10.2026, K3-F2-PLANUNG) : Kanäle en forme commune, une ligne par entree (state:chatindex, state:sakrakanal, state:lnklaerung, state:smart-bilanz). '
   'La table suit les cles par le miroir (kv4_spiegeln) ; le KV reste l ecrivain et la source.',
   'state:chatindex')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② je Domäne: Spiegel (kv4_spiegeln) und Parität (kv4_paritaet) ---------------
-- chatindex : state:chatindex → kanal_kv_eintraege
--   Form: Liste von Faden-IDs (Zeichenketten, keine Objekte) → ein Wert
create or replace function public.kvs_chatindex(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('chatindex', 'kanal_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_chatindex(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_chatindex_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('chatindex', 'kanal_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    'state:chatindex', false)
$$;
revoke all on function public.kvs_chatindex_paritaet() from public, anon, authenticated;

-- sakrakanal : state:sakrakanal → kanal_kv_eintraege
--   Form: { messages: [...] } (ln/kanalRepository.js), id
create or replace function public.kvs_sakrakanal(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('sakrakanal', 'kanal_kv_eintraege',
    '[{"teil": "messages", "pfad": ["messages"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_sakrakanal(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_sakrakanal_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('sakrakanal', 'kanal_kv_eintraege',
    '[{"teil": "messages", "pfad": ["messages"], "form": "liste"}]'::jsonb,
    'state:sakrakanal', false)
$$;
revoke all on function public.kvs_sakrakanal_paritaet() from public, anon, authenticated;

-- lnklaerung : state:lnklaerung → kanal_kv_eintraege
--   Form: Liste der Klärungen (ln/klaerung.js), id = rid()
create or replace function public.kvs_lnklaerung(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('lnklaerung', 'kanal_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_lnklaerung(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lnklaerung_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('lnklaerung', 'kanal_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:lnklaerung', false)
$$;
revoke all on function public.kvs_lnklaerung_paritaet() from public, anon, authenticated;

-- smart_bilanz : state:smart-bilanz → kanal_kv_eintraege
--   Form: { v: 1, wochen: [{ woche, file, ... }] } (smart/bilanzRepository.js), Identität = woche
create or replace function public.kvs_smart_bilanz(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('smart_bilanz', 'kanal_kv_eintraege',
    '[{"teil": "wochen", "pfad": ["wochen"], "form": "liste", "id": "woche"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_smart_bilanz(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_smart_bilanz_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('smart_bilanz', 'kanal_kv_eintraege',
    '[{"teil": "wochen", "pfad": ["wochen"], "form": "liste", "id": "woche"}]'::jsonb,
    'state:smart-bilanz', false)
$$;
revoke all on function public.kvs_smart_bilanz_paritaet() from public, anon, authenticated;

-- ③ das Spiegel-Register (aus, bis app_config.kv_spiegel.<d> = an) ---------------
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet) values
  ('chatindex', 'state:chatindex', false, 'kvs_chatindex', 'kvs_chatindex_paritaet'),
  ('sakrakanal', 'state:sakrakanal', false, 'kvs_sakrakanal', 'kvs_sakrakanal_paritaet'),
  ('lnklaerung', 'state:lnklaerung', false, 'kvs_lnklaerung', 'kvs_lnklaerung_paritaet'),
  ('smart_bilanz', 'state:smart-bilanz', false, 'kvs_smart_bilanz', 'kvs_smart_bilanz_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

-- ④ das Lese-Register (kv4; Schalter read_from["kvs:<d>"] fehlt = kv) -----------
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('chatindex', 'chatindex', 'state:chatindex', false, '[{"teil": "", "pfad": [], "form": "wert"}]', 'kv4', 'kanal_kv_eintraege'),
  ('sakrakanal', 'sakrakanal', 'state:sakrakanal', false, '[{"teil": "messages", "pfad": ["messages"], "form": "liste"}]', 'kv4', 'kanal_kv_eintraege'),
  ('lnklaerung', 'lnklaerung', 'state:lnklaerung', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'kanal_kv_eintraege'),
  ('smart_bilanz', 'smart_bilanz', 'state:smart-bilanz', false, '[{"teil": "wochen", "pfad": ["wochen"], "form": "liste", "id": "woche"}]', 'kv4', 'kanal_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'kanal_kv_eintraege') then
    alter publication supabase_realtime add table public.kanal_kv_eintraege;
  end if;
end $$;
