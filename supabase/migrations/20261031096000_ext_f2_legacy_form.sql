-- =============================================================================
-- EXT Domänen F2 (29.10.2026, K4-F2-LEGACY, #43 6492896406) — LEGACY OHNE TOR
-- (legacy/App.jsx, BUGS-947 L15) : state:anwesen, state:durchfuehrung,
-- state:brett, state:brettack, state:anschlaege, state:anschlag_lesungen
-- LESBAR AUS ZWEI FORMTABELLEN.
-- =============================================================================
-- WARUM. Diese sechs Schlüssel hatten weder Spiegel noch Lesequelle
-- (docs/EXT-DOMAENEN-EF.md §1.2, Plan F2) : jede Lesung holt den ganzen Block
-- aus app_state. Sie werden aus legacy/App.jsx (anwesen, durchfuehrung, der
-- Demo-Semis von brett/brettack) und aus modules/anschlaege/repository.js
-- geschrieben ; daran ändert diese Migration nichts.
--
-- WAS GEMACHT WIRD (Muster Plan KV Los 4, 20261027011400 koordination ;
-- W4 §5, 20261027080000 material) :
--   · zwei Tabellen in Formgemeinschaft (quelle, teil, eintrag_id, daten),
--     je Fachbereich eine :
--       durchfuehrung_kv_eintraege : state:anwesen      (objekt, Einsatz-ID)
--                                    state:durchfuehrung (objekt, <Woche>_<Name>)
--       anschlag_kv_eintraege      : state:anschlaege   (items liste, rufe wert)
--                                    state:anschlag_lesungen (objekt, Anschlag-ID)
--                                    state:brett        (liste, id)
--                                    state:brettack     (objekt, Brett-ID)
--     Was die Spezifikation nicht kennt, hält die Form (trg_96, Rest `r`) ;
--   · je Domäne kvs_<d> (kv4_spiegeln) und kvs_<d>_paritaet (kv4_paritaet),
--     im Spiegel-Register (kv_spiegel_quellen). AUS ohne
--     app_config.kv_spiegel.<d> : es wird nichts gespiegelt, bis der
--     Deploy-Agent den Spiegel einschaltet (kv_spiegel_angleichen füllt dann) ;
--   · je Domäne die Lesequelle (kv_lese_quellen, kv4). Schalter
--     read_from["kvs:<d>"] fehlt = `kv` : die Anwendung liest wie in 3.5.5.
--
-- RECHTE. Lesen der Tabellen : die Regel der KV-Zeile (app_state_lesbar(quelle)).
-- Schreiben : nur der Spiegel (keine Policy). role_permissions : nicht berührt.
-- Additiv : kein drop, kein alter an bestehenden Tabellen. Wiederholbar.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene in ('anwesen', 'durchfuehrung', 'brett', 'brettack', 'anschlaege', 'anschlag_lesungen');
--   delete from public.kv_lese_form where domaene in ('anwesen', 'durchfuehrung', 'brett', 'brettack', 'anschlaege', 'anschlag_lesungen');
--   delete from public.kv_spiegel_quellen where domaene in ('anwesen', 'durchfuehrung', 'brett', 'brettack', 'anschlaege', 'anschlag_lesungen');
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_anwesen(text, text, bigint, text);            drop function if exists public.kvs_anwesen_paritaet();
--   drop function if exists public.kvs_durchfuehrung(text, text, bigint, text);      drop function if exists public.kvs_durchfuehrung_paritaet();
--   drop function if exists public.kvs_brett(text, text, bigint, text);              drop function if exists public.kvs_brett_paritaet();
--   drop function if exists public.kvs_brettack(text, text, bigint, text);           drop function if exists public.kvs_brettack_paritaet();
--   drop function if exists public.kvs_anschlaege(text, text, bigint, text);         drop function if exists public.kvs_anschlaege_paritaet();
--   drop function if exists public.kvs_anschlag_lesungen(text, text, bigint, text);  drop function if exists public.kvs_anschlag_lesungen_paritaet();
--   delete from public.tabellen_klassen where tabelle in ('durchfuehrung_kv_eintraege', 'anschlag_kv_eintraege');
--   drop table if exists public.durchfuehrung_kv_eintraege;
--   drop table if exists public.anschlag_kv_eintraege;
-- =============================================================================

-- ① die Tabellen ----------------------------------------------------------------
create table if not exists public.durchfuehrung_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel (state:anwesen | state:durchfuehrung)
  teil        text not null default '',     -- '' (der Wert ist ein Objekt)
  eintrag_id  text not null,                -- anwesen : die Einsatz-ID ; durchfuehrung : <Woche>_<Name>
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.durchfuehrung_kv_eintraege enable row level security;
revoke all on public.durchfuehrung_kv_eintraege from public, anon, authenticated;
grant select on public.durchfuehrung_kv_eintraege to authenticated;
drop policy if exists durchfuehrung_kv_eintraege_lesen on public.durchfuehrung_kv_eintraege;
create policy durchfuehrung_kv_eintraege_lesen on public.durchfuehrung_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

create table if not exists public.anschlag_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel (state:anschlaege | state:anschlag_lesungen | state:brett | state:brettack)
  teil        text not null default '',     -- anschlaege : items | rufe ; sonst ''
  eintrag_id  text not null,                -- die id des Aushangs (items, brett), die Aushang-ID (lesungen, brettack) ; rufe : ''
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.anschlag_kv_eintraege enable row level security;
revoke all on public.anschlag_kv_eintraege from public, anon, authenticated;
grant select on public.anschlag_kv_eintraege to authenticated;
drop policy if exists anschlag_kv_eintraege_lesen on public.anschlag_kv_eintraege;
create policy anschlag_kv_eintraege_lesen on public.anschlag_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('durchfuehrung_kv_eintraege', 'betrieb',
   'EXT Domaenen F2 (29.10.2026) : state:anwesen et state:durchfuehrung (legacy/App.jsx, sans porte) en forme commune, une ligne par Einsatz / semaine-personne. '
   'Les constats partent avec la sortie d usine, la table suit la cle par le miroir.',
   'state:durchfuehrung'),
  ('anschlag_kv_eintraege', 'betrieb',
   'EXT Domaenen F2 (29.10.2026) : state:anschlaege, state:anschlag_lesungen et l ancien Schwarzes Brett (state:brett, state:brettack) en forme commune, '
   'une ligne par Aushang / lecture. La table suit la cle par le miroir.',
   'state:anschlaege')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② die Spiegel : je Domäne kvs_<d> und kvs_<d>_paritaet --------------------------
create or replace function public.kvs_anwesen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('anwesen', 'durchfuehrung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_anwesen_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('anwesen', 'durchfuehrung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:anwesen', false)
$$;

create or replace function public.kvs_durchfuehrung(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('durchfuehrung', 'durchfuehrung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_durchfuehrung_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('durchfuehrung', 'durchfuehrung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:durchfuehrung', false)
$$;

create or replace function public.kvs_brett(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('brett', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_brett_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('brett', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'state:brett', false)
$$;

create or replace function public.kvs_brettack(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('brettack', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_brettack_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('brettack', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:brettack', false)
$$;

create or replace function public.kvs_anschlaege(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('anschlaege', 'anschlag_kv_eintraege',
    '[{"teil": "items", "pfad": ["items"], "form": "liste"}, {"teil": "rufe", "pfad": ["rufe"], "form": "wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_anschlaege_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('anschlaege', 'anschlag_kv_eintraege',
    '[{"teil": "items", "pfad": ["items"], "form": "liste"}, {"teil": "rufe", "pfad": ["rufe"], "form": "wert"}]'::jsonb,
    'state:anschlaege', false)
$$;

create or replace function public.kvs_anschlag_lesungen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('anschlag_lesungen', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_anschlag_lesungen_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('anschlag_lesungen', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:anschlag_lesungen', false)
$$;

revoke all on function public.kvs_anwesen(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_anwesen_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_durchfuehrung(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_durchfuehrung_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_brett(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_brett_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_brettack(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_brettack_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_anschlaege(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_anschlaege_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_anschlag_lesungen(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_anschlag_lesungen_paritaet() from public, anon, authenticated;

-- ③ das Spiegel-Register (AUS ohne app_config.kv_spiegel.<d>) ----------------------
-- je Domäne ein insert (src/data/__tests__/s01-quellen-register ⑦ liest die Domäne je Anweisung)
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('anwesen', 'state:anwesen', false, 'kvs_anwesen', 'kvs_anwesen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('durchfuehrung', 'state:durchfuehrung', false, 'kvs_durchfuehrung', 'kvs_durchfuehrung_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('brett', 'state:brett', false, 'kvs_brett', 'kvs_brett_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('brettack', 'state:brettack', false, 'kvs_brettack', 'kvs_brettack_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('anschlaege', 'state:anschlaege', false, 'kvs_anschlaege', 'kvs_anschlaege_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('anschlag_lesungen', 'state:anschlag_lesungen', false, 'kvs_anschlag_lesungen', 'kvs_anschlag_lesungen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_anwesen(text, text, bigint, text);            drop function if exists public.kvs_anwesen_paritaet();
--   drop function if exists public.kvs_durchfuehrung(text, text, bigint, text);      drop function if exists public.kvs_durchfuehrung_paritaet();
--   drop function if exists public.kvs_brett(text, text, bigint, text);              drop function if exists public.kvs_brett_paritaet();
--   drop function if exists public.kvs_brettack(text, text, bigint, text);           drop function if exists public.kvs_brettack_paritaet();
--   drop function if exists public.kvs_anschlaege(text, text, bigint, text);         drop function if exists public.kvs_anschlaege_paritaet();
--   drop function if exists public.kvs_anschlag_lesungen(text, text, bigint, text);  drop function if exists public.kvs_anschlag_lesungen_paritaet();
--   delete from public.tabellen_klassen where tabelle in ('durchfuehrung_kv_eintraege', 'anschlag_kv_eintraege');
--   drop table if exists public.durchfuehrung_kv_eintraege;
--   drop table if exists public.anschlag_kv_eintraege;
-- =============================================================================

-- ① die Tabellen ----------------------------------------------------------------
create table if not exists public.durchfuehrung_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel (state:anwesen | state:durchfuehrung)
  teil        text not null default '',     -- '' (der Wert ist ein Objekt)
  eintrag_id  text not null,                -- anwesen : die Einsatz-ID ; durchfuehrung : <Woche>_<Name>
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.durchfuehrung_kv_eintraege enable row level security;
revoke all on public.durchfuehrung_kv_eintraege from public, anon, authenticated;
grant select on public.durchfuehrung_kv_eintraege to authenticated;
drop policy if exists durchfuehrung_kv_eintraege_lesen on public.durchfuehrung_kv_eintraege;
create policy durchfuehrung_kv_eintraege_lesen on public.durchfuehrung_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

create table if not exists public.anschlag_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel (state:anschlaege | state:anschlag_lesungen | state:brett | state:brettack)
  teil        text not null default '',     -- anschlaege : items | rufe ; sonst ''
  eintrag_id  text not null,                -- die id des Aushangs (items, brett), die Aushang-ID (lesungen, brettack) ; rufe : ''
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.anschlag_kv_eintraege enable row level security;
revoke all on public.anschlag_kv_eintraege from public, anon, authenticated;
grant select on public.anschlag_kv_eintraege to authenticated;
drop policy if exists anschlag_kv_eintraege_lesen on public.anschlag_kv_eintraege;
create policy anschlag_kv_eintraege_lesen on public.anschlag_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('durchfuehrung_kv_eintraege', 'betrieb',
   'EXT Domaenen F2 (29.10.2026) : state:anwesen et state:durchfuehrung (legacy/App.jsx, sans porte) en forme commune, une ligne par Einsatz / semaine-personne. '
   'Les constats partent avec la sortie d usine, la table suit la cle par le miroir.',
   'state:durchfuehrung'),
  ('anschlag_kv_eintraege', 'betrieb',
   'EXT Domaenen F2 (29.10.2026) : state:anschlaege, state:anschlag_lesungen et l ancien Schwarzes Brett (state:brett, state:brettack) en forme commune, '
   'une ligne par Aushang / lecture. La table suit la cle par le miroir.',
   'state:anschlaege')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② die Spiegel : je Domäne kvs_<d> und kvs_<d>_paritaet --------------------------
create or replace function public.kvs_anwesen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('anwesen', 'durchfuehrung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_anwesen_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('anwesen', 'durchfuehrung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:anwesen', false)
$$;

create or replace function public.kvs_durchfuehrung(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('durchfuehrung', 'durchfuehrung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_durchfuehrung_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('durchfuehrung', 'durchfuehrung_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:durchfuehrung', false)
$$;

create or replace function public.kvs_brett(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('brett', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_brett_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('brett', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'state:brett', false)
$$;

create or replace function public.kvs_brettack(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('brettack', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_brettack_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('brettack', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:brettack', false)
$$;

create or replace function public.kvs_anschlaege(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('anschlaege', 'anschlag_kv_eintraege',
    '[{"teil": "items", "pfad": ["items"], "form": "liste"}, {"teil": "rufe", "pfad": ["rufe"], "form": "wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_anschlaege_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('anschlaege', 'anschlag_kv_eintraege',
    '[{"teil": "items", "pfad": ["items"], "form": "liste"}, {"teil": "rufe", "pfad": ["rufe"], "form": "wert"}]'::jsonb,
    'state:anschlaege', false)
$$;

create or replace function public.kvs_anschlag_lesungen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('anschlag_lesungen', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
create or replace function public.kvs_anschlag_lesungen_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('anschlag_lesungen', 'anschlag_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:anschlag_lesungen', false)
$$;

revoke all on function public.kvs_anwesen(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_anwesen_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_durchfuehrung(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_durchfuehrung_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_brett(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_brett_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_brettack(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_brettack_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_anschlaege(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_anschlaege_paritaet() from public, anon, authenticated;
revoke all on function public.kvs_anschlag_lesungen(text, text, bigint, text) from public, anon, authenticated;
revoke all on function public.kvs_anschlag_lesungen_paritaet() from public, anon, authenticated;

-- ③ das Spiegel-Register (AUS ohne app_config.kv_spiegel.<d>) ----------------------
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet) values
  ('anwesen', 'state:anwesen', false, 'kvs_anwesen', 'kvs_anwesen_paritaet'),
  ('durchfuehrung', 'state:durchfuehrung', false, 'kvs_durchfuehrung', 'kvs_durchfuehrung_paritaet'),
  ('brett', 'state:brett', false, 'kvs_brett', 'kvs_brett_paritaet'),
  ('brettack', 'state:brettack', false, 'kvs_brettack', 'kvs_brettack_paritaet'),
  ('anschlaege', 'state:anschlaege', false, 'kvs_anschlaege', 'kvs_anschlaege_paritaet'),
  ('anschlag_lesungen', 'state:anschlag_lesungen', false, 'kvs_anschlag_lesungen', 'kvs_anschlag_lesungen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

-- ④ das Lese-Register (Schalter fehlt = kv) -----------------------------------------
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('anwesen', 'anwesen', 'state:anwesen', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'durchfuehrung_kv_eintraege'),
  ('durchfuehrung', 'durchfuehrung', 'state:durchfuehrung', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'durchfuehrung_kv_eintraege'),
  ('brett', 'brett', 'state:brett', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'anschlag_kv_eintraege'),
  ('brettack', 'brettack', 'state:brettack', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'anschlag_kv_eintraege'),
  ('anschlaege', 'anschlaege', 'state:anschlaege', false,
   '[{"teil": "items", "pfad": ["items"], "form": "liste"}, {"teil": "rufe", "pfad": ["rufe"], "form": "wert"}]', 'kv4', 'anschlag_kv_eintraege'),
  ('anschlag_lesungen', 'anschlag_lesungen', 'state:anschlag_lesungen', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'anschlag_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'durchfuehrung_kv_eintraege') then
      alter publication supabase_realtime add table public.durchfuehrung_kv_eintraege;
    end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'anschlag_kv_eintraege') then
      alter publication supabase_realtime add table public.anschlag_kv_eintraege;
    end if;
  end if;
end $$;
