-- =============================================================================
-- EXT Domänen F2 (29.10.2026, K3-F2-STATISTIK, #20 6492896022) — STATISTIK/
-- PROJEKTE (7) UND QM (4) LESBAR AUS JE EINER FORMTABELLE.
-- =============================================================================
-- WARUM. Die elf Schlüssel hatten weder Spiegel noch Lesequelle
-- (docs/EXT-DOMAENEN-EF.md §3, Welle F2) : die Anwendung liest nur den Blob.
-- Die Tabellen der Übernahme vom 12.09 (20260912220000 : projekte,
-- nachtraege, kunden_katalog_preise, statistik_* …) sind eine einmalige
-- Reprise ohne Spiegel und ohne Leseweg ; sie bleiben, wie sie sind.
--
-- WAS GEMACHT WIRD (Muster W4 §5, 20261027080000 material, 20261027010500 qualis) :
--   · je Fachbereich eine Tabelle in Formgemeinschaft (quelle, teil,
--     eintrag_id, daten) : statistik_kv_eintraege (statistik, _befunde,
--     _entscheidungen, _wirtschaftregeln, projekte, nachtraege, kundenkataloge),
--     qm_kv_eintraege (nichtkonformitaeten, qm_freigaben, auditmappen, nachfassen) ;
--   · je Schlüssel ein Spiegel kvs_<d> (kv4_spiegeln, Spezifikation des
--     GANZEN Werts, Form aus dem Code) und seine Parität kvs_<d>_paritaet ;
--     Spiegel-Register kv_spiegel_quellen. Der Spiegel ist AUS, bis
--     app_config.kv_spiegel.<d> = "an" (Deploy-Agent, Inhaber-OK) ; dann füllt
--     kv_spiegel_angleichen(<d>, true) die Tabelle ;
--   · je Schlüssel die Lesequelle kv4 (kv_lese_quellen). Schalter
--     read_from["kvs:<d>"] fehlt = kv : die Anwendung liest wie in 3.5.5.
--
-- RECHTE. Lesen der Tabellen : die Regel der KV-Zeile (app_state_lesbar(quelle)).
-- Schreiben : nur der Spiegel (keine Policy). role_permissions : nicht berührt.
-- Additiv : kein drop, kein alter an bestehenden Tabellen, keine Policy an
-- bestehenden Tabellen, keine KV-Schreibung.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene in ('statistik', 'statistik_befunde', 'statistik_entscheidungen', 'statistik_wirtschaftregeln', 'projekte', 'nachtraege', 'kundenkataloge', 'nichtkonformitaeten', 'qm_freigaben', 'auditmappen', 'nachfassen');
--   delete from public.kv_lese_form where domaene in ('statistik', 'statistik_befunde', 'statistik_entscheidungen', 'statistik_wirtschaftregeln', 'projekte', 'nachtraege', 'kundenkataloge', 'nichtkonformitaeten', 'qm_freigaben', 'auditmappen', 'nachfassen');
--   delete from public.kv_spiegel_quellen where domaene in ('statistik', 'statistik_befunde', 'statistik_entscheidungen', 'statistik_wirtschaftregeln', 'projekte', 'nachtraege', 'kundenkataloge', 'nichtkonformitaeten', 'qm_freigaben', 'auditmappen', 'nachfassen');
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_<d>(text, text, bigint, text), public.kvs_<d>_paritaet();   -- je <d> oben
--   delete from public.tabellen_klassen where tabelle in ('statistik_kv_eintraege', 'qm_kv_eintraege');
--   drop table if exists public.statistik_kv_eintraege;
--   drop table if exists public.qm_kv_eintraege;
-- =============================================================================

-- ① die Tabellen --------------------------------------------------------------
create table if not exists public.statistik_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel
  teil        text not null default '',     -- die Sammlung im Wert ('' = der Wert selbst)
  eintrag_id  text not null,                -- die Identität der Entität in ihrer Sammlung
  daten       jsonb not null,               -- die Entität, wie der KV sie trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.statistik_kv_eintraege enable row level security;
revoke all on public.statistik_kv_eintraege from public, anon, authenticated;
grant select on public.statistik_kv_eintraege to authenticated;
drop policy if exists statistik_kv_eintraege_lesen on public.statistik_kv_eintraege;
create policy statistik_kv_eintraege_lesen on public.statistik_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

create table if not exists public.qm_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel
  teil        text not null default '',     -- die Sammlung im Wert ('' = der Wert selbst)
  eintrag_id  text not null,                -- die Identität der Entität in ihrer Sammlung
  daten       jsonb not null,               -- die Entität, wie der KV sie trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.qm_kv_eintraege enable row level security;
revoke all on public.qm_kv_eintraege from public, anon, authenticated;
grant select on public.qm_kv_eintraege to authenticated;
drop policy if exists qm_kv_eintraege_lesen on public.qm_kv_eintraege;
create policy qm_kv_eintraege_lesen on public.qm_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('statistik_kv_eintraege', 'referenz',
   'EXT Domaenen F2 (29.10.2026) : Statistik/Projekte en forme commune (state:statistik, _befunde, _entscheidungen, _wirtschaftregeln, '
   'projekte, nachtraege, kundenkataloge). Meme classe que material_kv_eintraege : la table ne decide rien, elle suit chaque cle par le miroir.',
   'state:statistik'),
  ('qm_kv_eintraege', 'referenz',
   'EXT Domaenen F2 (29.10.2026) : QM en forme commune (state:nichtkonformitaeten, qm_freigaben, auditmappen, nachfassen). '
   'La classe suit la cle (garde wache2 : state:nichtkonformitaeten survit a la sortie d usine) ; la table suit la cle par le miroir.',
   'state:nichtkonformitaeten')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② ③ je Schlüssel : Spiegel und Parität ----------------------------------------

-- statistik : state:statistik → statistik_kv_eintraege
create or replace function public.kvs_statistik(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('statistik', 'statistik_kv_eintraege',
    '[{"teil": "zuordnungen", "pfad": ["zuordnungen"], "form": "objekt"}, {"teil": "eigeneKosten", "pfad": ["eigeneKosten"], "form": "liste"}, {"teil": "papierkorb", "pfad": ["papierkorb"], "form": "liste"}, {"teil": "einstellungen", "pfad": ["einstellungen"], "form": "wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_statistik(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_statistik_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('statistik', 'statistik_kv_eintraege',
    '[{"teil": "zuordnungen", "pfad": ["zuordnungen"], "form": "objekt"}, {"teil": "eigeneKosten", "pfad": ["eigeneKosten"], "form": "liste"}, {"teil": "papierkorb", "pfad": ["papierkorb"], "form": "liste"}, {"teil": "einstellungen", "pfad": ["einstellungen"], "form": "wert"}]'::jsonb,
    'state:statistik', false)
$$;
revoke all on function public.kvs_statistik_paritaet() from public, anon, authenticated;

-- statistik_befunde : state:statistik_befunde → statistik_kv_eintraege
create or replace function public.kvs_statistik_befunde(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('statistik_befunde', 'statistik_kv_eintraege',
    '[{"teil": "befunde", "pfad": ["befunde"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_statistik_befunde(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_statistik_befunde_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('statistik_befunde', 'statistik_kv_eintraege',
    '[{"teil": "befunde", "pfad": ["befunde"], "form": "liste"}]'::jsonb,
    'state:statistik_befunde', false)
$$;
revoke all on function public.kvs_statistik_befunde_paritaet() from public, anon, authenticated;

-- statistik_entscheidungen : state:statistik_entscheidungen → statistik_kv_eintraege
create or replace function public.kvs_statistik_entscheidungen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('statistik_entscheidungen', 'statistik_kv_eintraege',
    '[{"teil": "entscheidungen", "pfad": ["entscheidungen"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_statistik_entscheidungen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_statistik_entscheidungen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('statistik_entscheidungen', 'statistik_kv_eintraege',
    '[{"teil": "entscheidungen", "pfad": ["entscheidungen"], "form": "liste"}]'::jsonb,
    'state:statistik_entscheidungen', false)
$$;
revoke all on function public.kvs_statistik_entscheidungen_paritaet() from public, anon, authenticated;

-- statistik_wirtschaftregeln : state:statistik_wirtschaftregeln → statistik_kv_eintraege
create or replace function public.kvs_statistik_wirtschaftregeln(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('statistik_wirtschaftregeln', 'statistik_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_statistik_wirtschaftregeln(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_statistik_wirtschaftregeln_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('statistik_wirtschaftregeln', 'statistik_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    'state:statistik_wirtschaftregeln', false)
$$;
revoke all on function public.kvs_statistik_wirtschaftregeln_paritaet() from public, anon, authenticated;

-- projekte : state:projekte → statistik_kv_eintraege
create or replace function public.kvs_projekte(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('projekte', 'statistik_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_projekte(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_projekte_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('projekte', 'statistik_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:projekte', false)
$$;
revoke all on function public.kvs_projekte_paritaet() from public, anon, authenticated;

-- nachtraege : state:nachtraege → statistik_kv_eintraege
create or replace function public.kvs_nachtraege(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('nachtraege', 'statistik_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_nachtraege(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_nachtraege_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('nachtraege', 'statistik_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:nachtraege', false)
$$;
revoke all on function public.kvs_nachtraege_paritaet() from public, anon, authenticated;

-- kundenkataloge : state:kundenkataloge → statistik_kv_eintraege
create or replace function public.kvs_kundenkataloge(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('kundenkataloge', 'statistik_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_kundenkataloge(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_kundenkataloge_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('kundenkataloge', 'statistik_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    'state:kundenkataloge', false)
$$;
revoke all on function public.kvs_kundenkataloge_paritaet() from public, anon, authenticated;

-- nichtkonformitaeten : state:nichtkonformitaeten → qm_kv_eintraege
create or replace function public.kvs_nichtkonformitaeten(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('nichtkonformitaeten', 'qm_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_nichtkonformitaeten(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_nichtkonformitaeten_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('nichtkonformitaeten', 'qm_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:nichtkonformitaeten', false)
$$;
revoke all on function public.kvs_nichtkonformitaeten_paritaet() from public, anon, authenticated;

-- qm_freigaben : state:qm_freigaben → qm_kv_eintraege
create or replace function public.kvs_qm_freigaben(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('qm_freigaben', 'qm_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_qm_freigaben(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_qm_freigaben_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('qm_freigaben', 'qm_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    'state:qm_freigaben', false)
$$;
revoke all on function public.kvs_qm_freigaben_paritaet() from public, anon, authenticated;

-- auditmappen : state:auditmappen → qm_kv_eintraege
create or replace function public.kvs_auditmappen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('auditmappen', 'qm_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_auditmappen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_auditmappen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('auditmappen', 'qm_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:auditmappen', false)
$$;
revoke all on function public.kvs_auditmappen_paritaet() from public, anon, authenticated;

-- nachfassen : state:nachfassen → qm_kv_eintraege
create or replace function public.kvs_nachfassen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('nachfassen', 'qm_kv_eintraege',
    '[{"teil": "eintraege", "pfad": ["eintraege"], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_nachfassen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_nachfassen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('nachfassen', 'qm_kv_eintraege',
    '[{"teil": "eintraege", "pfad": ["eintraege"], "form": "objekt"}]'::jsonb,
    'state:nachfassen', false)
$$;
revoke all on function public.kvs_nachfassen_paritaet() from public, anon, authenticated;

-- ④ das Spiegel-Register (Spiegel aus, solange app_config.kv_spiegel.<d> nicht "an" ist) ------
-- je Domäne eine Anweisung (s01-quellen-register ⑦ liest die erste Zeile jeder insert-Anweisung)
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('statistik', 'state:statistik', false, 'kvs_statistik', 'kvs_statistik_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('statistik_befunde', 'state:statistik_befunde', false, 'kvs_statistik_befunde', 'kvs_statistik_befunde_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('statistik_entscheidungen', 'state:statistik_entscheidungen', false, 'kvs_statistik_entscheidungen', 'kvs_statistik_entscheidungen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('statistik_wirtschaftregeln', 'state:statistik_wirtschaftregeln', false, 'kvs_statistik_wirtschaftregeln', 'kvs_statistik_wirtschaftregeln_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('projekte', 'state:projekte', false, 'kvs_projekte', 'kvs_projekte_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('nachtraege', 'state:nachtraege', false, 'kvs_nachtraege', 'kvs_nachtraege_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('kundenkataloge', 'state:kundenkataloge', false, 'kvs_kundenkataloge', 'kvs_kundenkataloge_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('nichtkonformitaeten', 'state:nichtkonformitaeten', false, 'kvs_nichtkonformitaeten', 'kvs_nichtkonformitaeten_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('qm_freigaben', 'state:qm_freigaben', false, 'kvs_qm_freigaben', 'kvs_qm_freigaben_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('auditmappen', 'state:auditmappen', false, 'kvs_auditmappen', 'kvs_auditmappen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('nachfassen', 'state:nachfassen', false, 'kvs_nachfassen', 'kvs_nachfassen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

-- ⑤ das Lese-Register (Schalter read_from["kvs:<d>"] fehlt = kv) ----------------------
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('statistik', 'statistik', 'state:statistik', false, '[{"teil": "zuordnungen", "pfad": ["zuordnungen"], "form": "objekt"}, {"teil": "eigeneKosten", "pfad": ["eigeneKosten"], "form": "liste"}, {"teil": "papierkorb", "pfad": ["papierkorb"], "form": "liste"}, {"teil": "einstellungen", "pfad": ["einstellungen"], "form": "wert"}]', 'kv4', 'statistik_kv_eintraege'),
  ('statistik_befunde', 'statistik_befunde', 'state:statistik_befunde', false, '[{"teil": "befunde", "pfad": ["befunde"], "form": "liste"}]', 'kv4', 'statistik_kv_eintraege'),
  ('statistik_entscheidungen', 'statistik_entscheidungen', 'state:statistik_entscheidungen', false, '[{"teil": "entscheidungen", "pfad": ["entscheidungen"], "form": "liste"}]', 'kv4', 'statistik_kv_eintraege'),
  ('statistik_wirtschaftregeln', 'statistik_wirtschaftregeln', 'state:statistik_wirtschaftregeln', false, '[{"teil": "", "pfad": [], "form": "wert"}]', 'kv4', 'statistik_kv_eintraege'),
  ('projekte', 'projekte', 'state:projekte', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'statistik_kv_eintraege'),
  ('nachtraege', 'nachtraege', 'state:nachtraege', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'statistik_kv_eintraege'),
  ('kundenkataloge', 'kundenkataloge', 'state:kundenkataloge', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'statistik_kv_eintraege'),
  ('nichtkonformitaeten', 'nichtkonformitaeten', 'state:nichtkonformitaeten', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'qm_kv_eintraege'),
  ('qm_freigaben', 'qm_freigaben', 'state:qm_freigaben', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'qm_kv_eintraege'),
  ('auditmappen', 'auditmappen', 'state:auditmappen', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'qm_kv_eintraege'),
  ('nachfassen', 'nachfassen', 'state:nachfassen', false, '[{"teil": "eintraege", "pfad": ["eintraege"], "form": "objekt"}]', 'kv4', 'qm_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'statistik_kv_eintraege') then
      alter publication supabase_realtime add table public.statistik_kv_eintraege;
    end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'qm_kv_eintraege') then
      alter publication supabase_realtime add table public.qm_kv_eintraege;
    end if;
  end if;
end $$;
