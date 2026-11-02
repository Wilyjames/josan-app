-- =============================================================================
-- EXT Domänen F2 (29.10.2026, K3-F2-STATISTIK, #36 6494162564) — LOHN/BÜRO (10)
-- LESBAR AUS EINER FORMTABELLE.
-- =============================================================================
-- WARUM. Die zehn Schlüssel hatten weder Spiegel noch Lesequelle
-- (docs/EXT-DOMAENEN-EF.md §3, Welle F2, „Lohn/Büro zuletzt“) ; quellenRegister.js
-- führt state:buero* nur als nurKv. Der eigene Lesezweig read_from.lohn
-- (lohnsaetze.js) und die Lohn-Tabellen der v2 bleiben unberührt.
--
-- WAS GEMACHT WIRD (Muster 20261031093000 Statistik/QM, W4 §5) :
--   · eine Tabelle in Formgemeinschaft lohn_kv_eintraege (quelle, teil,
--     eintrag_id, daten) für state:lohn, lohnexporte, lohnfreigabe,
--     lohnkonditionen, lohnsonderfall, nachweis, azkkorrektur, buero,
--     bueroabschluss, buerokonfig ;
--   · je Schlüssel ein Spiegel kvs_<d> (kv4_spiegeln, Spezifikation des GANZEN
--     Werts, Form aus dem Code) und seine Parität kvs_<d>_paritaet ; Spiegel-
--     Register kv_spiegel_quellen. Der Spiegel ist AUS, bis
--     app_config.kv_spiegel.<d> = "an" (Deploy-Agent, Inhaber-OK) ; dann füllt
--     kv_spiegel_angleichen(<d>, true) die Tabelle ;
--   · je Schlüssel die Lesequelle kv4 (kv_lese_quellen). Schalter
--     read_from["kvs:<d>"] fehlt = kv : die Anwendung liest wie in 3.5.5.
--
-- RECHTE. Lesen der Tabelle : die Regel der KV-Zeile (app_state_lesbar(quelle)) —
-- wer state:lohn im KV nicht lesen darf, sieht keine Zeile davon. Schreiben :
-- nur der Spiegel (keine Policy). role_permissions : nicht berührt. Additiv :
-- kein drop, kein alter an bestehenden Tabellen, keine KV-Schreibung.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene in ('lohn', 'lohnexporte', 'lohnfreigabe', 'lohnkonditionen', 'lohnsonderfall', 'nachweis', 'azkkorrektur', 'buero', 'bueroabschluss', 'buerokonfig');
--   delete from public.kv_lese_form where domaene in ('lohn', 'lohnexporte', 'lohnfreigabe', 'lohnkonditionen', 'lohnsonderfall', 'nachweis', 'azkkorrektur', 'buero', 'bueroabschluss', 'buerokonfig');
--   delete from public.kv_spiegel_quellen where domaene in ('lohn', 'lohnexporte', 'lohnfreigabe', 'lohnkonditionen', 'lohnsonderfall', 'nachweis', 'azkkorrektur', 'buero', 'bueroabschluss', 'buerokonfig');
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_<d>(text, text, bigint, text), public.kvs_<d>_paritaet();   -- je <d> oben
--   delete from public.tabellen_klassen where tabelle = 'lohn_kv_eintraege';
--   drop table if exists public.lohn_kv_eintraege;
-- =============================================================================

-- ① die Tabelle ---------------------------------------------------------------
create table if not exists public.lohn_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel
  teil        text not null default '',     -- die Sammlung im Wert ('' = der Wert selbst)
  eintrag_id  text not null,                -- die Identität der Entität in ihrer Sammlung
  daten       jsonb not null,               -- die Entität, wie der KV sie trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.lohn_kv_eintraege enable row level security;
revoke all on public.lohn_kv_eintraege from public, anon, authenticated;
grant select on public.lohn_kv_eintraege to authenticated;
drop policy if exists lohn_kv_eintraege_lesen on public.lohn_kv_eintraege;
create policy lohn_kv_eintraege_lesen on public.lohn_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('lohn_kv_eintraege', 'betrieb',
   'EXT Domaenen F2 (29.10.2026) : Lohn/Buero en forme commune (state:lohn, lohnexporte, lohnfreigabe, lohnkonditionen, lohnsonderfall, '
   'nachweis, azkkorrektur, buero, bueroabschluss, buerokonfig). La classe suit la cle state:lohn (videe a la sortie d usine) ; la table suit chaque cle par le miroir.',
   'state:lohn')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② ③ je Schlüssel : Spiegel und Parität ----------------------------------------

-- lohn : state:lohn → lohn_kv_eintraege
create or replace function public.kvs_lohn(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('lohn', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_lohn(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lohn_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('lohn', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:lohn', false)
$$;
revoke all on function public.kvs_lohn_paritaet() from public, anon, authenticated;

-- lohnexporte : state:lohnexporte → lohn_kv_eintraege
create or replace function public.kvs_lohnexporte(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('lohnexporte', 'lohn_kv_eintraege',
    '[{"teil": "items", "pfad": ["items"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_lohnexporte(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lohnexporte_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('lohnexporte', 'lohn_kv_eintraege',
    '[{"teil": "items", "pfad": ["items"], "form": "liste"}]'::jsonb,
    'state:lohnexporte', false)
$$;
revoke all on function public.kvs_lohnexporte_paritaet() from public, anon, authenticated;

-- lohnfreigabe : state:lohnfreigabe → lohn_kv_eintraege
create or replace function public.kvs_lohnfreigabe(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('lohnfreigabe', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_lohnfreigabe(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lohnfreigabe_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('lohnfreigabe', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    'state:lohnfreigabe', false)
$$;
revoke all on function public.kvs_lohnfreigabe_paritaet() from public, anon, authenticated;

-- lohnkonditionen : state:lohnkonditionen → lohn_kv_eintraege
create or replace function public.kvs_lohnkonditionen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('lohnkonditionen', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_lohnkonditionen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lohnkonditionen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('lohnkonditionen', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:lohnkonditionen', false)
$$;
revoke all on function public.kvs_lohnkonditionen_paritaet() from public, anon, authenticated;

-- lohnsonderfall : state:lohnsonderfall → lohn_kv_eintraege
create or replace function public.kvs_lohnsonderfall(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('lohnsonderfall', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_lohnsonderfall(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_lohnsonderfall_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('lohnsonderfall', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    'state:lohnsonderfall', false)
$$;
revoke all on function public.kvs_lohnsonderfall_paritaet() from public, anon, authenticated;

-- nachweis : state:nachweis → lohn_kv_eintraege
create or replace function public.kvs_nachweis(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('nachweis', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_nachweis(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_nachweis_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('nachweis', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    'state:nachweis', false)
$$;
revoke all on function public.kvs_nachweis_paritaet() from public, anon, authenticated;

-- azkkorrektur : state:azkkorrektur → lohn_kv_eintraege
create or replace function public.kvs_azkkorrektur(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('azkkorrektur', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_azkkorrektur(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_azkkorrektur_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('azkkorrektur', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:azkkorrektur', false)
$$;
revoke all on function public.kvs_azkkorrektur_paritaet() from public, anon, authenticated;

-- buero : state:buero → lohn_kv_eintraege
create or replace function public.kvs_buero(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('buero', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_buero(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_buero_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('buero', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:buero', false)
$$;
revoke all on function public.kvs_buero_paritaet() from public, anon, authenticated;

-- bueroabschluss : state:bueroabschluss → lohn_kv_eintraege
create or replace function public.kvs_bueroabschluss(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('bueroabschluss', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_bueroabschluss(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_bueroabschluss_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('bueroabschluss', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    'state:bueroabschluss', false)
$$;
revoke all on function public.kvs_bueroabschluss_paritaet() from public, anon, authenticated;

-- buerokonfig : state:buerokonfig → lohn_kv_eintraege
create or replace function public.kvs_buerokonfig(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('buerokonfig', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_buerokonfig(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_buerokonfig_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('buerokonfig', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    'state:buerokonfig', false)
$$;
revoke all on function public.kvs_buerokonfig_paritaet() from public, anon, authenticated;

-- ④ das Spiegel-Register (Spiegel aus, solange app_config.kv_spiegel.<d> nicht "an" ist) ------
-- je Domäne eine Anweisung (s01-quellen-register ⑦ liest die erste Zeile jeder insert-Anweisung)
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lohn', 'state:lohn', false, 'kvs_lohn', 'kvs_lohn_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lohnexporte', 'state:lohnexporte', false, 'kvs_lohnexporte', 'kvs_lohnexporte_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lohnfreigabe', 'state:lohnfreigabe', false, 'kvs_lohnfreigabe', 'kvs_lohnfreigabe_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lohnkonditionen', 'state:lohnkonditionen', false, 'kvs_lohnkonditionen', 'kvs_lohnkonditionen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lohnsonderfall', 'state:lohnsonderfall', false, 'kvs_lohnsonderfall', 'kvs_lohnsonderfall_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('nachweis', 'state:nachweis', false, 'kvs_nachweis', 'kvs_nachweis_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('azkkorrektur', 'state:azkkorrektur', false, 'kvs_azkkorrektur', 'kvs_azkkorrektur_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('buero', 'state:buero', false, 'kvs_buero', 'kvs_buero_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('bueroabschluss', 'state:bueroabschluss', false, 'kvs_bueroabschluss', 'kvs_bueroabschluss_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('buerokonfig', 'state:buerokonfig', false, 'kvs_buerokonfig', 'kvs_buerokonfig_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

-- ⑤ das Lese-Register (Schalter read_from["kvs:<d>"] fehlt = kv) ----------------------
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('lohn', 'lohn', 'state:lohn', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'lohn_kv_eintraege'),
  ('lohnexporte', 'lohnexporte', 'state:lohnexporte', false, '[{"teil": "items", "pfad": ["items"], "form": "liste"}]', 'kv4', 'lohn_kv_eintraege'),
  ('lohnfreigabe', 'lohnfreigabe', 'state:lohnfreigabe', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'lohn_kv_eintraege'),
  ('lohnkonditionen', 'lohnkonditionen', 'state:lohnkonditionen', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'lohn_kv_eintraege'),
  ('lohnsonderfall', 'lohnsonderfall', 'state:lohnsonderfall', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'lohn_kv_eintraege'),
  ('nachweis', 'nachweis', 'state:nachweis', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'lohn_kv_eintraege'),
  ('azkkorrektur', 'azkkorrektur', 'state:azkkorrektur', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'lohn_kv_eintraege'),
  ('buero', 'buero', 'state:buero', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'lohn_kv_eintraege'),
  ('bueroabschluss', 'bueroabschluss', 'state:bueroabschluss', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'lohn_kv_eintraege'),
  ('buerokonfig', 'buerokonfig', 'state:buerokonfig', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'lohn_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'lohn_kv_eintraege') then
      alter publication supabase_realtime add table public.lohn_kv_eintraege;
    end if;
  end if;
end $$;
