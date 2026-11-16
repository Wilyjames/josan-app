-- =============================================================================
-- EXT Plan F2 (29.10.2026, K3-F2-PLANUNG, #20 6492896022) — Planung/Koordination:
-- 9 app_state-Schlüssel ohne Spiegel, lesbar aus EINER Formtabelle.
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

-- ROLLBACK:
--   delete from public.kv_lese_quellen where domaene in ('ketten', 'planungsfaelle', 'steuerfaelle', 'lehren', 'finanzen', 'distanzmatrix', 'aufgabenerinnerung', 'smart_bilanz', 'aufgabenerinnerung_zurueck');
--   delete from public.kv_spiegel_quellen where domaene in ('ketten', 'planungsfaelle', 'steuerfaelle', 'lehren', 'finanzen', 'distanzmatrix', 'aufgabenerinnerung', 'smart_bilanz', 'aufgabenerinnerung_zurueck');
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_ketten_paritaet(); drop function if exists public.kvs_ketten(text, text, bigint, text);
--   drop function if exists public.kvs_planungsfaelle_paritaet(); drop function if exists public.kvs_planungsfaelle(text, text, bigint, text);
--   drop function if exists public.kvs_steuerfaelle_paritaet(); drop function if exists public.kvs_steuerfaelle(text, text, bigint, text);
--   drop function if exists public.kvs_lehren_paritaet(); drop function if exists public.kvs_lehren(text, text, bigint, text);
--   drop function if exists public.kvs_finanzen_paritaet(); drop function if exists public.kvs_finanzen(text, text, bigint, text);
--   drop function if exists public.kvs_distanzmatrix_paritaet(); drop function if exists public.kvs_distanzmatrix(text, text, bigint, text);
--   drop function if exists public.kvs_aufgabenerinnerung_paritaet(); drop function if exists public.kvs_aufgabenerinnerung(text, text, bigint, text);
--   drop function if exists public.kvs_smart_bilanz_paritaet(); drop function if exists public.kvs_smart_bilanz(text, text, bigint, text);
--   drop function if exists public.kvs_aufgabenerinnerung_zurueck_paritaet(); drop function if exists public.kvs_aufgabenerinnerung_zurueck(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'planung_kv_eintraege';
--   drop table if exists public.planung_kv_eintraege;
-- =============================================================================

-- ① die Tabelle ---------------------------------------------------------------
create table if not exists public.planung_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel
  teil        text not null default '',     -- die Sammlung im Wert ('' = Wurzel)
  eintrag_id  text not null,                -- die Identität des Eintrags in seiner Sammlung
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.planung_kv_eintraege enable row level security;
revoke all on public.planung_kv_eintraege from public, anon, authenticated;
grant select on public.planung_kv_eintraege to authenticated;
drop policy if exists planung_kv_eintraege_lesen on public.planung_kv_eintraege;
-- Lesen: die Regel der KV-Zeile (app_state_lesbar), Zeile für Zeile. Schreiben: nur der Spiegel (keine Policy).
create policy planung_kv_eintraege_lesen on public.planung_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('planung_kv_eintraege', 'referenz',
   'EXT Plan F2 (29.10.2026, K3-F2-PLANUNG) : Planung/Koordination en forme commune, une ligne par entree (state:ketten, state:planungsfaelle, state:steuerfaelle, state:lehren, state:finanzen, state:distanzmatrix, state:aufgabenerinnerung, state:smart-bilanz, state:aufgabenerinnerung-zurueck). '
   'La classe suit les cles (garde wache2) : sept des neuf survivent a la sortie d usine (state:ketten ...) ; state:planungsfaelle est videe, ses lignes partent par le miroir avec la cle. Une table betrieb serait videe en entier alors que le KV garde ces cles.',
   'state:ketten')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② je Domäne: Spiegel (kv4_spiegeln) und Parität (kv4_paritaet) ---------------
-- ketten : state:ketten → planung_kv_eintraege
--   Form: liste der Ketten/Dossiers (lib/ketten/repository.js), id
create or replace function public.kvs_ketten(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('ketten', 'planung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_ketten(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_ketten_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('ketten', 'planung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:ketten', false)
$$;
revoke all on function public.kvs_ketten_paritaet() from public, anon, authenticated;

-- planungsfaelle : state:planungsfaelle → planung_kv_eintraege
--   Form: Liste der Planungsfälle (bestaetigung/repository.js), id
create or replace function public.kvs_planungsfaelle(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('planungsfaelle', 'planung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_planungsfaelle(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_planungsfaelle_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('planungsfaelle', 'planung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:planungsfaelle', false)
$$;
revoke all on function public.kvs_planungsfaelle_paritaet() from public, anon, authenticated;

-- steuerfaelle : state:steuerfaelle → planung_kv_eintraege
--   Form: { faeden: { <fall>: [Antworten] } } (einsatzsteuerung/repository.js)
create or replace function public.kvs_steuerfaelle(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('steuerfaelle', 'planung_kv_eintraege',
    '[{"teil": "faeden", "pfad": ["faeden"], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_steuerfaelle(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_steuerfaelle_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('steuerfaelle', 'planung_kv_eintraege',
    '[{"teil": "faeden", "pfad": ["faeden"], "form": "objekt"}]'::jsonb,
    'state:steuerfaelle', false)
$$;
revoke all on function public.kvs_steuerfaelle_paritaet() from public, anon, authenticated;

-- lehren : state:lehren → planung_kv_eintraege
--   Form: Liste der Lehren (lib/erfahrung), id
create or replace function public.kvs_lehren(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('lehren', 'planung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_lehren(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lehren_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('lehren', 'planung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:lehren', false)
$$;
revoke all on function public.kvs_lehren_paritaet() from public, anon, authenticated;

-- finanzen : state:finanzen → planung_kv_eintraege
--   Form: normFin (lib/geld.js): rechnungen/ausgaben/kostenmodell (id), matpreise/reglinks/regZeit (Objekte), margeZiel im Rest
create or replace function public.kvs_finanzen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('finanzen', 'planung_kv_eintraege',
    '[{"teil": "rechnungen", "pfad": ["rechnungen"], "form": "liste"}, {"teil": "ausgaben", "pfad": ["ausgaben"], "form": "liste"}, {"teil": "kostenmodell", "pfad": ["kostenmodell"], "form": "liste"}, {"teil": "matpreise", "pfad": ["matpreise"], "form": "objekt"}, {"teil": "reglinks", "pfad": ["reglinks"], "form": "objekt"}, {"teil": "regZeit", "pfad": ["regZeit"], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_finanzen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_finanzen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('finanzen', 'planung_kv_eintraege',
    '[{"teil": "rechnungen", "pfad": ["rechnungen"], "form": "liste"}, {"teil": "ausgaben", "pfad": ["ausgaben"], "form": "liste"}, {"teil": "kostenmodell", "pfad": ["kostenmodell"], "form": "liste"}, {"teil": "matpreise", "pfad": ["matpreise"], "form": "objekt"}, {"teil": "reglinks", "pfad": ["reglinks"], "form": "objekt"}, {"teil": "regZeit", "pfad": ["regZeit"], "form": "objekt"}]'::jsonb,
    'state:finanzen', false)
$$;
revoke all on function public.kvs_finanzen_paritaet() from public, anon, authenticated;

-- distanzmatrix : state:distanzmatrix → planung_kv_eintraege
--   Form: { eintraege: { "dist:<art>:<von>:<nach>": {...} } }
create or replace function public.kvs_distanzmatrix(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('distanzmatrix', 'planung_kv_eintraege',
    '[{"teil": "eintraege", "pfad": ["eintraege"], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_distanzmatrix(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_distanzmatrix_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('distanzmatrix', 'planung_kv_eintraege',
    '[{"teil": "eintraege", "pfad": ["eintraege"], "form": "objekt"}]'::jsonb,
    'state:distanzmatrix', false)
$$;
revoke all on function public.kvs_distanzmatrix_paritaet() from public, anon, authenticated;

-- aufgabenerinnerung : state:aufgabenerinnerung → planung_kv_eintraege
--   Form: { <aufgabeId>: "<Tag ISO>" } (todo/repository.js)
create or replace function public.kvs_aufgabenerinnerung(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('aufgabenerinnerung', 'planung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_aufgabenerinnerung(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_aufgabenerinnerung_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('aufgabenerinnerung', 'planung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    'state:aufgabenerinnerung', false)
$$;
revoke all on function public.kvs_aufgabenerinnerung_paritaet() from public, anon, authenticated;

-- smart_bilanz : state:smart-bilanz → planung_kv_eintraege
--   Form: { v: 1, wochen: [{ woche, file, ... }] } (smart/bilanzRepository.js) — überlebt die Werksrückstellung wie die Planung, darum hier, Identität = woche
create or replace function public.kvs_smart_bilanz(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('smart_bilanz', 'planung_kv_eintraege',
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
  select public.kv4_paritaet('smart_bilanz', 'planung_kv_eintraege',
    '[{"teil": "wochen", "pfad": ["wochen"], "form": "liste", "id": "woche"}]'::jsonb,
    'state:smart-bilanz', false)
$$;
revoke all on function public.kvs_smart_bilanz_paritaet() from public, anon, authenticated;

-- aufgabenerinnerung_zurueck : state:aufgabenerinnerung-zurueck → planung_kv_eintraege
--   Form: { <aufgabeId>: "<Tag ISO>" } (todo/repository.js)
create or replace function public.kvs_aufgabenerinnerung_zurueck(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('aufgabenerinnerung_zurueck', 'planung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_aufgabenerinnerung_zurueck(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_aufgabenerinnerung_zurueck_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('aufgabenerinnerung_zurueck', 'planung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    'state:aufgabenerinnerung-zurueck', false)
$$;
revoke all on function public.kvs_aufgabenerinnerung_zurueck_paritaet() from public, anon, authenticated;

-- ③ das Spiegel-Register (aus, bis app_config.kv_spiegel.<d> = an) ---------------
-- je Domäne eine Anweisung (s01-quellen-register ⑦ liest die erste Zeile jeder insert-Anweisung)
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('ketten', 'state:ketten', false, 'kvs_ketten', 'kvs_ketten_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('planungsfaelle', 'state:planungsfaelle', false, 'kvs_planungsfaelle', 'kvs_planungsfaelle_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('steuerfaelle', 'state:steuerfaelle', false, 'kvs_steuerfaelle', 'kvs_steuerfaelle_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lehren', 'state:lehren', false, 'kvs_lehren', 'kvs_lehren_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('finanzen', 'state:finanzen', false, 'kvs_finanzen', 'kvs_finanzen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('distanzmatrix', 'state:distanzmatrix', false, 'kvs_distanzmatrix', 'kvs_distanzmatrix_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('aufgabenerinnerung', 'state:aufgabenerinnerung', false, 'kvs_aufgabenerinnerung', 'kvs_aufgabenerinnerung_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('smart_bilanz', 'state:smart-bilanz', false, 'kvs_smart_bilanz', 'kvs_smart_bilanz_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('aufgabenerinnerung_zurueck', 'state:aufgabenerinnerung-zurueck', false, 'kvs_aufgabenerinnerung_zurueck', 'kvs_aufgabenerinnerung_zurueck_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

-- ④ das Lese-Register (kv4; Schalter read_from["kvs:<d>"] fehlt = kv) -----------
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('ketten', 'ketten', 'state:ketten', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'planung_kv_eintraege'),
  ('planungsfaelle', 'planungsfaelle', 'state:planungsfaelle', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'planung_kv_eintraege'),
  ('steuerfaelle', 'steuerfaelle', 'state:steuerfaelle', false, '[{"teil": "faeden", "pfad": ["faeden"], "form": "objekt"}]', 'kv4', 'planung_kv_eintraege'),
  ('lehren', 'lehren', 'state:lehren', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'planung_kv_eintraege'),
  ('finanzen', 'finanzen', 'state:finanzen', false, '[{"teil": "rechnungen", "pfad": ["rechnungen"], "form": "liste"}, {"teil": "ausgaben", "pfad": ["ausgaben"], "form": "liste"}, {"teil": "kostenmodell", "pfad": ["kostenmodell"], "form": "liste"}, {"teil": "matpreise", "pfad": ["matpreise"], "form": "objekt"}, {"teil": "reglinks", "pfad": ["reglinks"], "form": "objekt"}, {"teil": "regZeit", "pfad": ["regZeit"], "form": "objekt"}]', 'kv4', 'planung_kv_eintraege'),
  ('distanzmatrix', 'distanzmatrix', 'state:distanzmatrix', false, '[{"teil": "eintraege", "pfad": ["eintraege"], "form": "objekt"}]', 'kv4', 'planung_kv_eintraege'),
  ('aufgabenerinnerung', 'aufgabenerinnerung', 'state:aufgabenerinnerung', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'planung_kv_eintraege'),
  ('smart_bilanz', 'smart_bilanz', 'state:smart-bilanz', false, '[{"teil": "wochen", "pfad": ["wochen"], "form": "liste", "id": "woche"}]', 'kv4', 'planung_kv_eintraege'),
  ('aufgabenerinnerung_zurueck', 'aufgabenerinnerung_zurueck', 'state:aufgabenerinnerung-zurueck', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'planung_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'planung_kv_eintraege') then
    alter publication supabase_realtime add table public.planung_kv_eintraege;
  end if;
end $$;
