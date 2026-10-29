-- =============================================================================
-- EXT F2 (29.10.2026, K3-F2-UNTERKUNFT, #20 6492896022) — FAHRGEMEINSCHAFT (6 Schlüssel)
-- LESBAR AUS EINER FORMTABELLE (kv4), NACH DEM MUSTER VON PLAN E.
-- =============================================================================
-- WARUM. Die Schlüssel des Moduls Fahrgemeinschaft hatten weder Spiegel noch
-- Lesequelle (docs/EXT-DOMAENEN-EF.md §1.2, §3 F2). Jede Geste liest und
-- schreibt den ganzen Blob.
--
-- WAS GEMACHT WIRD (Muster 20261027020300 hinweise, 20261031070000 E) :
--   · eine Tabelle in Formgemeinschaft public.fahrgemeinschaft_kv_eintraege
--     (quelle = der KV-Schlüssel, teil, eintrag_id, daten), geteilt von den
--     6 Schlüsseln des Bereichs (kv4_paritaet liest nur die Zeilen
--     SEINES Schlüssels) ;
--   · je Schlüssel ein Spiegel kvs_<d> (kv4_spiegeln) und seine Parität
--     kvs_<d>_paritaet, eingetragen im Spiegel-Register kv_spiegel_quellen ;
--     AUS per Standard (app_config.kv_spiegel.<d> fehlt = aus), der KV bleibt
--     Schreibweg und Quelle, ein Spiegelfehler hält die Schreibung nie auf ;
--   · je Schlüssel die Lesequelle <d> (kv4) in kv_lese_quellen. Schalter
--     read_from["kvs:<d>"] fehlt = kv : die Anwendung liest wie in 3.5.5.
--     (read_from.fahrgemeinschaft — der alte v2-Zweig — ist ein anderer Schalter und
--     bleibt unberührt.)
--
-- FORM DER WERTE (aus dem Code, src/modules/fahrgemeinschaft/) :
--   fahrgemeinschaft                 state:fahrgemeinschaft
--     { fahrten: [ { id, datum, baustelle, fahrer, mitfahrer … } ] } (repository.js FAHRG_KEY)
--   fahrgemeinschaft_papierkorb      state:fahrgemeinschaft_papierkorb
--     [ { id, …, geloescht, deletedAt, geloeschtVon, geloeschtGrund } ] (Liste an der Wurzel)
--   fahrgemeinschaft_probleme        state:fahrgemeinschaft_probleme
--     { probleme: [ { id, status, geklaertAm … } ] } (FAHRG_PROBLEM_KEY)
--   fahrgemeinschaft_regeln          state:fahrgemeinschaft_regeln
--     Einstellungen, ein Wert (fgRegelnMitStandard)
--   fahrgemeinschaft_vorschlaege     state:fahrgemeinschaft_vorschlaege
--     { vorschlaege: [ { id: fgv:<datum>:<baustelle>:<fahrer> … } ], stand } (FAHRG_VORSCHLAG_KEY)
--   fahrgemeinschaften               state:fahrgemeinschaften
--     { fahrgemeinschaften: [ { id, fahrer, mitglieder … } ] } (FAHRGN_KEY)
--   Alles außerhalb der Spezifikation hält die Lese-Form (trg_96, Rest).
--
-- RECHTE. Lesen der Tabelle : die Regel der KV-Zeile (app_state_lesbar(quelle)),
-- Zeile für Zeile. Schreiben : nur der Spiegel (keine Policy).
-- role_permissions, rechte_katalog, bestehende Tabellen und Policies : nicht berührt.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene in ('fahrgemeinschaft', 'fahrgemeinschaft_papierkorb', 'fahrgemeinschaft_probleme', 'fahrgemeinschaft_regeln', 'fahrgemeinschaft_vorschlaege', 'fahrgemeinschaften');
--   delete from public.kv_lese_form where domaene in ('fahrgemeinschaft', 'fahrgemeinschaft_papierkorb', 'fahrgemeinschaft_probleme', 'fahrgemeinschaft_regeln', 'fahrgemeinschaft_vorschlaege', 'fahrgemeinschaften');
--   delete from public.kv_spiegel_quellen where domaene in ('fahrgemeinschaft', 'fahrgemeinschaft_papierkorb', 'fahrgemeinschaft_probleme', 'fahrgemeinschaft_regeln', 'fahrgemeinschaft_vorschlaege', 'fahrgemeinschaften');
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_fahrgemeinschaft_paritaet(); drop function if exists public.kvs_fahrgemeinschaft(text, text, bigint, text);
--   drop function if exists public.kvs_fahrgemeinschaft_papierkorb_paritaet(); drop function if exists public.kvs_fahrgemeinschaft_papierkorb(text, text, bigint, text);
--   drop function if exists public.kvs_fahrgemeinschaft_probleme_paritaet(); drop function if exists public.kvs_fahrgemeinschaft_probleme(text, text, bigint, text);
--   drop function if exists public.kvs_fahrgemeinschaft_regeln_paritaet(); drop function if exists public.kvs_fahrgemeinschaft_regeln(text, text, bigint, text);
--   drop function if exists public.kvs_fahrgemeinschaft_vorschlaege_paritaet(); drop function if exists public.kvs_fahrgemeinschaft_vorschlaege(text, text, bigint, text);
--   drop function if exists public.kvs_fahrgemeinschaften_paritaet(); drop function if exists public.kvs_fahrgemeinschaften(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'fahrgemeinschaft_kv_eintraege';
--   drop table if exists public.fahrgemeinschaft_kv_eintraege;
-- =============================================================================

-- ① die Tabelle ---------------------------------------------------------------
create table if not exists public.fahrgemeinschaft_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel (state:fahrgemeinschaft, state:fahrgemeinschaft_papierkorb …)
  teil        text not null default '',     -- die Sammlung im Wert ('' = die einzige)
  eintrag_id  text not null,                -- die Identität des Eintrags in seiner Sammlung ('' = ein Wert)
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.fahrgemeinschaft_kv_eintraege enable row level security;
revoke all on public.fahrgemeinschaft_kv_eintraege from public, anon, authenticated;
grant select on public.fahrgemeinschaft_kv_eintraege to authenticated;
drop policy if exists fahrgemeinschaft_kv_eintraege_lesen on public.fahrgemeinschaft_kv_eintraege;
create policy fahrgemeinschaft_kv_eintraege_lesen on public.fahrgemeinschaft_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('fahrgemeinschaft_kv_eintraege', 'betrieb',
   'EXT F2 Fahrgemeinschaft (29.10.2026) : les six cles du module Fahrgemeinschaft en forme commune (trajets, corbeille, incidents, regles, propositions, covoiturages). Saisies d exploitation : la sortie d usine les vide, la table suit la cle par le miroir.',
   'state:fahrgemeinschaft')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- fahrgemeinschaft : state:fahrgemeinschaft → fahrgemeinschaft_kv_eintraege
create or replace function public.kvs_fahrgemeinschaft(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('fahrgemeinschaft', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "", "pfad": ["fahrten"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_fahrgemeinschaft(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fahrgemeinschaft_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('fahrgemeinschaft', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "", "pfad": ["fahrten"], "form": "liste"}]'::jsonb,
    'state:fahrgemeinschaft', false)
$$;
revoke all on function public.kvs_fahrgemeinschaft_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('fahrgemeinschaft', 'state:fahrgemeinschaft', false, 'kvs_fahrgemeinschaft', 'kvs_fahrgemeinschaft_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- fahrgemeinschaft_papierkorb : state:fahrgemeinschaft_papierkorb → fahrgemeinschaft_kv_eintraege
create or replace function public.kvs_fahrgemeinschaft_papierkorb(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('fahrgemeinschaft_papierkorb', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_fahrgemeinschaft_papierkorb(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fahrgemeinschaft_papierkorb_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('fahrgemeinschaft_papierkorb', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:fahrgemeinschaft_papierkorb', false)
$$;
revoke all on function public.kvs_fahrgemeinschaft_papierkorb_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('fahrgemeinschaft_papierkorb', 'state:fahrgemeinschaft_papierkorb', false, 'kvs_fahrgemeinschaft_papierkorb', 'kvs_fahrgemeinschaft_papierkorb_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- fahrgemeinschaft_probleme : state:fahrgemeinschaft_probleme → fahrgemeinschaft_kv_eintraege
create or replace function public.kvs_fahrgemeinschaft_probleme(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('fahrgemeinschaft_probleme', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "", "pfad": ["probleme"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_fahrgemeinschaft_probleme(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fahrgemeinschaft_probleme_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('fahrgemeinschaft_probleme', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "", "pfad": ["probleme"], "form": "liste"}]'::jsonb,
    'state:fahrgemeinschaft_probleme', false)
$$;
revoke all on function public.kvs_fahrgemeinschaft_probleme_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('fahrgemeinschaft_probleme', 'state:fahrgemeinschaft_probleme', false, 'kvs_fahrgemeinschaft_probleme', 'kvs_fahrgemeinschaft_probleme_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- fahrgemeinschaft_regeln : state:fahrgemeinschaft_regeln → fahrgemeinschaft_kv_eintraege
create or replace function public.kvs_fahrgemeinschaft_regeln(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('fahrgemeinschaft_regeln', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_fahrgemeinschaft_regeln(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fahrgemeinschaft_regeln_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('fahrgemeinschaft_regeln', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    'state:fahrgemeinschaft_regeln', false)
$$;
revoke all on function public.kvs_fahrgemeinschaft_regeln_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('fahrgemeinschaft_regeln', 'state:fahrgemeinschaft_regeln', false, 'kvs_fahrgemeinschaft_regeln', 'kvs_fahrgemeinschaft_regeln_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- fahrgemeinschaft_vorschlaege : state:fahrgemeinschaft_vorschlaege → fahrgemeinschaft_kv_eintraege
create or replace function public.kvs_fahrgemeinschaft_vorschlaege(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('fahrgemeinschaft_vorschlaege', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "vorschlaege", "pfad": ["vorschlaege"], "form": "liste"},{"teil": "stand", "pfad": ["stand"], "form": "wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_fahrgemeinschaft_vorschlaege(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fahrgemeinschaft_vorschlaege_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('fahrgemeinschaft_vorschlaege', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "vorschlaege", "pfad": ["vorschlaege"], "form": "liste"},{"teil": "stand", "pfad": ["stand"], "form": "wert"}]'::jsonb,
    'state:fahrgemeinschaft_vorschlaege', false)
$$;
revoke all on function public.kvs_fahrgemeinschaft_vorschlaege_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('fahrgemeinschaft_vorschlaege', 'state:fahrgemeinschaft_vorschlaege', false, 'kvs_fahrgemeinschaft_vorschlaege', 'kvs_fahrgemeinschaft_vorschlaege_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- fahrgemeinschaften : state:fahrgemeinschaften → fahrgemeinschaft_kv_eintraege
create or replace function public.kvs_fahrgemeinschaften(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('fahrgemeinschaften', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "", "pfad": ["fahrgemeinschaften"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_fahrgemeinschaften(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fahrgemeinschaften_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('fahrgemeinschaften', 'fahrgemeinschaft_kv_eintraege',
    '[{"teil": "", "pfad": ["fahrgemeinschaften"], "form": "liste"}]'::jsonb,
    'state:fahrgemeinschaften', false)
$$;
revoke all on function public.kvs_fahrgemeinschaften_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('fahrgemeinschaften', 'state:fahrgemeinschaften', false, 'kvs_fahrgemeinschaften', 'kvs_fahrgemeinschaften_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

-- ② der Auslöser : das Paar trg_95_kv_spiegel, neu gebaut aus dem Register --
select public.kv_spiegel_ausloeser_bauen();

-- ③ das Lese-Register (Schalter fehlt = kv) ----------------------------------
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('fahrgemeinschaft', 'fahrgemeinschaft', 'state:fahrgemeinschaft', false, '[{"teil": "", "pfad": ["fahrten"], "form": "liste"}]', 'kv4', 'fahrgemeinschaft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('fahrgemeinschaft_papierkorb', 'fahrgemeinschaft_papierkorb', 'state:fahrgemeinschaft_papierkorb', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'fahrgemeinschaft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('fahrgemeinschaft_probleme', 'fahrgemeinschaft_probleme', 'state:fahrgemeinschaft_probleme', false, '[{"teil": "", "pfad": ["probleme"], "form": "liste"}]', 'kv4', 'fahrgemeinschaft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('fahrgemeinschaft_regeln', 'fahrgemeinschaft_regeln', 'state:fahrgemeinschaft_regeln', false, '[{"teil": "", "pfad": [], "form": "wert"}]', 'kv4', 'fahrgemeinschaft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('fahrgemeinschaft_vorschlaege', 'fahrgemeinschaft_vorschlaege', 'state:fahrgemeinschaft_vorschlaege', false, '[{"teil": "vorschlaege", "pfad": ["vorschlaege"], "form": "liste"},{"teil": "stand", "pfad": ["stand"], "form": "wert"}]', 'kv4', 'fahrgemeinschaft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('fahrgemeinschaften', 'fahrgemeinschaften', 'state:fahrgemeinschaften', false, '[{"teil": "", "pfad": ["fahrgemeinschaften"], "form": "liste"}]', 'kv4', 'fahrgemeinschaft_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'fahrgemeinschaft_kv_eintraege') then
    alter publication supabase_realtime add table public.fahrgemeinschaft_kv_eintraege;
  end if;
end $$;
