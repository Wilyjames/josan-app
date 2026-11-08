-- =============================================================================
-- EXT F2 (29.10.2026, K3-F2-UNTERKUNFT, #20 6492896022) — UNTERKUNFT (7 Schlüssel)
-- LESBAR AUS EINER FORMTABELLE (kv4), NACH DEM MUSTER VON PLAN E.
-- =============================================================================
-- WARUM. Die Schlüssel des Moduls Unterkunft hatten weder Spiegel noch
-- Lesequelle (docs/EXT-DOMAENEN-EF.md §1.2, §3 F2). Jede Geste liest und
-- schreibt den ganzen Blob.
--
-- WAS GEMACHT WIRD (Muster 20261027020300 hinweise, 20261031070000 E) :
--   · eine Tabelle in Formgemeinschaft public.unterkunft_kv_eintraege
--     (quelle = der KV-Schlüssel, teil, eintrag_id, daten), geteilt von den
--     7 Schlüsseln des Bereichs (kv4_paritaet liest nur die Zeilen
--     SEINES Schlüssels) ;
--   · je Schlüssel ein Spiegel kvs_<d> (kv4_spiegeln) und seine Parität
--     kvs_<d>_paritaet, eingetragen im Spiegel-Register kv_spiegel_quellen ;
--     AUS per Standard (app_config.kv_spiegel.<d> fehlt = aus), der KV bleibt
--     Schreibweg und Quelle, ein Spiegelfehler hält die Schreibung nie auf ;
--   · je Schlüssel die Lesequelle <d> (kv4) in kv_lese_quellen. Schalter
--     read_from["kvs:<d>"] fehlt = kv : die Anwendung liest wie in 3.5.5.
--     (read_from.unterkunft — der alte v2-Zweig — ist ein anderer Schalter und
--     bleibt unberührt.)
--
-- FORM DER WERTE (aus dem Code, src/modules/unterkunft/) :
--   unterkunft                       state:unterkunft
--     { unterkuenfte: [ { id, name, adresse, belegungen, zahlungen … } ] } (repository.js _roh)
--   unterkunft_regeln                state:unterkunft_regeln
--     { bedarfAbStufe, warnAuslastung, vertragWarnTage … } — Einstellungen, ein Wert (_regeln)
--   unterkunft_entscheidung_regeln   state:unterkunft_entscheidung_regeln
--     Parameter des Vergleichs Unterkunft/Pendeln, ein Wert (_entscheidungRegeln)
--   unterkunft_vertraege             state:unterkunft_vertraege
--     { vertraege: [ { id, unterkunftId, von, bis … } ] } (_vertraege, nie gelöscht)
--   unterkunft_zahlungen             state:unterkunft_zahlungen
--     { zahlungen: [ { id, monat, soll, ist, status … } ] } (_zahlungenNeu)
--   unterkunft_zuordnungen           state:unterkunft_zuordnungen
--     { zuordnungen: [ { id, baustelle, unterkunftId, von, bis … } ] } (_zuordnungen)
--   unterkunft_elmarke               state:unterkunft:elmarke
--     { marken: [ { id (Kennung Person|Baustelle), baustelle, mitarbeiterId … } ] } (elMarke.js)
--   Alles außerhalb der Spezifikation hält die Lese-Form (trg_96, Rest).
--
-- RECHTE. Lesen der Tabelle : die Regel der KV-Zeile (app_state_lesbar(quelle)),
-- Zeile für Zeile. Schreiben : nur der Spiegel (keine Policy).
-- role_permissions, rechte_katalog, bestehende Tabellen und Policies : nicht berührt.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene in ('unterkunft', 'unterkunft_regeln', 'unterkunft_entscheidung_regeln', 'unterkunft_vertraege', 'unterkunft_zahlungen', 'unterkunft_zuordnungen', 'unterkunft_elmarke');
--   delete from public.kv_lese_form where domaene in ('unterkunft', 'unterkunft_regeln', 'unterkunft_entscheidung_regeln', 'unterkunft_vertraege', 'unterkunft_zahlungen', 'unterkunft_zuordnungen', 'unterkunft_elmarke');
--   delete from public.kv_spiegel_quellen where domaene in ('unterkunft', 'unterkunft_regeln', 'unterkunft_entscheidung_regeln', 'unterkunft_vertraege', 'unterkunft_zahlungen', 'unterkunft_zuordnungen', 'unterkunft_elmarke');
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_unterkunft_paritaet(); drop function if exists public.kvs_unterkunft(text, text, bigint, text);
--   drop function if exists public.kvs_unterkunft_regeln_paritaet(); drop function if exists public.kvs_unterkunft_regeln(text, text, bigint, text);
--   drop function if exists public.kvs_unterkunft_entscheidung_regeln_paritaet(); drop function if exists public.kvs_unterkunft_entscheidung_regeln(text, text, bigint, text);
--   drop function if exists public.kvs_unterkunft_vertraege_paritaet(); drop function if exists public.kvs_unterkunft_vertraege(text, text, bigint, text);
--   drop function if exists public.kvs_unterkunft_zahlungen_paritaet(); drop function if exists public.kvs_unterkunft_zahlungen(text, text, bigint, text);
--   drop function if exists public.kvs_unterkunft_zuordnungen_paritaet(); drop function if exists public.kvs_unterkunft_zuordnungen(text, text, bigint, text);
--   drop function if exists public.kvs_unterkunft_elmarke_paritaet(); drop function if exists public.kvs_unterkunft_elmarke(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'unterkunft_kv_eintraege';
--   drop table if exists public.unterkunft_kv_eintraege;
-- =============================================================================

-- ① die Tabelle ---------------------------------------------------------------
create table if not exists public.unterkunft_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel (state:unterkunft, state:unterkunft_regeln …)
  teil        text not null default '',     -- die Sammlung im Wert ('' = die einzige)
  eintrag_id  text not null,                -- die Identität des Eintrags in seiner Sammlung ('' = ein Wert)
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.unterkunft_kv_eintraege enable row level security;
revoke all on public.unterkunft_kv_eintraege from public, anon, authenticated;
grant select on public.unterkunft_kv_eintraege to authenticated;
drop policy if exists unterkunft_kv_eintraege_lesen on public.unterkunft_kv_eintraege;
create policy unterkunft_kv_eintraege_lesen on public.unterkunft_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('unterkunft_kv_eintraege', 'referenz',
   'EXT F2 Unterkunft (29.10.2026) : les sept cles du module Unterkunft en forme commune (maisons, contrats, echeances, rattachements, regles, marques). Meme classe que unterkunft_entscheidungen : les donnees survivent a la sortie d usine avec leur cle, la table suit la cle par le miroir.',
   'state:unterkunft')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- unterkunft : state:unterkunft → unterkunft_kv_eintraege
create or replace function public.kvs_unterkunft(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('unterkunft', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": ["unterkuenfte"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_unterkunft(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_unterkunft_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('unterkunft', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": ["unterkuenfte"], "form": "liste"}]'::jsonb,
    'state:unterkunft', false)
$$;
revoke all on function public.kvs_unterkunft_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('unterkunft', 'state:unterkunft', false, 'kvs_unterkunft', 'kvs_unterkunft_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- unterkunft_regeln : state:unterkunft_regeln → unterkunft_kv_eintraege
create or replace function public.kvs_unterkunft_regeln(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('unterkunft_regeln', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_unterkunft_regeln(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_unterkunft_regeln_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('unterkunft_regeln', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    'state:unterkunft_regeln', false)
$$;
revoke all on function public.kvs_unterkunft_regeln_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('unterkunft_regeln', 'state:unterkunft_regeln', false, 'kvs_unterkunft_regeln', 'kvs_unterkunft_regeln_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- unterkunft_entscheidung_regeln : state:unterkunft_entscheidung_regeln → unterkunft_kv_eintraege
create or replace function public.kvs_unterkunft_entscheidung_regeln(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('unterkunft_entscheidung_regeln', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_unterkunft_entscheidung_regeln(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_unterkunft_entscheidung_regeln_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('unterkunft_entscheidung_regeln', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    'state:unterkunft_entscheidung_regeln', false)
$$;
revoke all on function public.kvs_unterkunft_entscheidung_regeln_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('unterkunft_entscheidung_regeln', 'state:unterkunft_entscheidung_regeln', false, 'kvs_unterkunft_entscheidung_regeln', 'kvs_unterkunft_entscheidung_regeln_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- unterkunft_vertraege : state:unterkunft_vertraege → unterkunft_kv_eintraege
create or replace function public.kvs_unterkunft_vertraege(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('unterkunft_vertraege', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": ["vertraege"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_unterkunft_vertraege(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_unterkunft_vertraege_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('unterkunft_vertraege', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": ["vertraege"], "form": "liste"}]'::jsonb,
    'state:unterkunft_vertraege', false)
$$;
revoke all on function public.kvs_unterkunft_vertraege_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('unterkunft_vertraege', 'state:unterkunft_vertraege', false, 'kvs_unterkunft_vertraege', 'kvs_unterkunft_vertraege_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- unterkunft_zahlungen : state:unterkunft_zahlungen → unterkunft_kv_eintraege
create or replace function public.kvs_unterkunft_zahlungen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('unterkunft_zahlungen', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": ["zahlungen"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_unterkunft_zahlungen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_unterkunft_zahlungen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('unterkunft_zahlungen', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": ["zahlungen"], "form": "liste"}]'::jsonb,
    'state:unterkunft_zahlungen', false)
$$;
revoke all on function public.kvs_unterkunft_zahlungen_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('unterkunft_zahlungen', 'state:unterkunft_zahlungen', false, 'kvs_unterkunft_zahlungen', 'kvs_unterkunft_zahlungen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- unterkunft_zuordnungen : state:unterkunft_zuordnungen → unterkunft_kv_eintraege
create or replace function public.kvs_unterkunft_zuordnungen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('unterkunft_zuordnungen', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": ["zuordnungen"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_unterkunft_zuordnungen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_unterkunft_zuordnungen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('unterkunft_zuordnungen', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": ["zuordnungen"], "form": "liste"}]'::jsonb,
    'state:unterkunft_zuordnungen', false)
$$;
revoke all on function public.kvs_unterkunft_zuordnungen_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('unterkunft_zuordnungen', 'state:unterkunft_zuordnungen', false, 'kvs_unterkunft_zuordnungen', 'kvs_unterkunft_zuordnungen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- unterkunft_elmarke : state:unterkunft:elmarke → unterkunft_kv_eintraege
create or replace function public.kvs_unterkunft_elmarke(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('unterkunft_elmarke', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": ["marken"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_unterkunft_elmarke(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_unterkunft_elmarke_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('unterkunft_elmarke', 'unterkunft_kv_eintraege',
    '[{"teil": "", "pfad": ["marken"], "form": "liste"}]'::jsonb,
    'state:unterkunft:elmarke', false)
$$;
revoke all on function public.kvs_unterkunft_elmarke_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('unterkunft_elmarke', 'state:unterkunft:elmarke', false, 'kvs_unterkunft_elmarke', 'kvs_unterkunft_elmarke_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- ② der Auslöser : das Paar trg_95_kv_spiegel, neu gebaut aus dem Register --
select public.kv_spiegel_ausloeser_bauen();

-- ③ das Lese-Register (Schalter fehlt = kv) ----------------------------------
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('unterkunft', 'unterkunft', 'state:unterkunft', false, '[{"teil": "", "pfad": ["unterkuenfte"], "form": "liste"}]', 'kv4', 'unterkunft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('unterkunft_regeln', 'unterkunft_regeln', 'state:unterkunft_regeln', false, '[{"teil": "", "pfad": [], "form": "wert"}]', 'kv4', 'unterkunft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('unterkunft_entscheidung_regeln', 'unterkunft_entscheidung_regeln', 'state:unterkunft_entscheidung_regeln', false, '[{"teil": "", "pfad": [], "form": "wert"}]', 'kv4', 'unterkunft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('unterkunft_vertraege', 'unterkunft_vertraege', 'state:unterkunft_vertraege', false, '[{"teil": "", "pfad": ["vertraege"], "form": "liste"}]', 'kv4', 'unterkunft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('unterkunft_zahlungen', 'unterkunft_zahlungen', 'state:unterkunft_zahlungen', false, '[{"teil": "", "pfad": ["zahlungen"], "form": "liste"}]', 'kv4', 'unterkunft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('unterkunft_zuordnungen', 'unterkunft_zuordnungen', 'state:unterkunft_zuordnungen', false, '[{"teil": "", "pfad": ["zuordnungen"], "form": "liste"}]', 'kv4', 'unterkunft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('unterkunft_elmarke', 'unterkunft_elmarke', 'state:unterkunft:elmarke', false, '[{"teil": "", "pfad": ["marken"], "form": "liste"}]', 'kv4', 'unterkunft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'unterkunft_kv_eintraege') then
    alter publication supabase_realtime add table public.unterkunft_kv_eintraege;
  end if;
end $$;
