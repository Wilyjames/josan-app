-- =============================================================================
-- UMZUG D9 (31.10.2026, Los U9/D9 « Rest ») — ZEILENTABELLE FÜR DIE SIEBEN
-- app_state-SCHLÜSSEL OHNE SPIEGEL. Vorbereitung der Schreib-Tür je Zeile
-- (KV-PLAN Étape 6) : eine Zeile je Entität, daten jsonb, kv_version.
-- =============================================================================
-- MANIFEST
--   Tabelle   public.rest_kv_eintraege (quelle, teil, eintrag_id, daten, kv_version,
--             updated_at), Formgemeinschaft wie kanal_kv_eintraege (20261031094100)
--   Domänen   baustelle_delete_audit, admin_reset_audit, showroom, abschluss, app_ui, woerterbuch, erloeszuordnung
--   Spiegel   je Domäne kvs_<d> (kv4_spiegeln) + kvs_<d>_paritaet (kv4_paritaet),
--             Register kv_spiegel_quellen + kv_lese_quellen (kv4).
--   Schalter  keiner wird gesetzt. Spiegel AUS bis app_config.kv_spiegel.<d> = an ;
--             read_from["kvs:<d>"] fehlt = kv ; read_from["schreib_zeile.<d>"]
--             (Schreib-Tür, KERN von K1-UMZUG-U1) fehlt = AUS.
--   Rechte    Lesen : app_state_lesbar(quelle), Zeile für Zeile. Schreiben : nur
--             der Spiegel (SECURITY DEFINER, keine Policy). role_permissions und
--             RLS bestehender Tabellen : nicht berührt.
--   Daten     keine. Rückfüllen = kv_spiegel_angleichen('<d>', true) (Runbook
--             docs/schalter/umzug-u9.md).
--
-- FORMEN (aus dem Code gelesen) :
--   baustelle_delete_audit   state:baustelle_delete_audit   Löschkaskade, Audit je Kaskade (lib/baustelleCascade.js:2123, id bst-audit-*)
--   admin_reset_audit        state:admin_reset_audit        Werksreset/Protokolle, Audit (lib/backup.js:1149/1420, id admin-*)
--   showroom                 state:showroom                 Showroom-Beiträge (legacy/App.jsx:18154, id uid())
--   abschluss                state:abschluss                Wochen-Abschluss je Woche (legacy/App.jsx:6418, Schlüssel week.tag)
--   app_ui                   app:ui                         Anzeige-Standard (legacy/App.jsx:2251 ; lang, standard)
--   woerterbuch              state:woerterbuch              Wörterbuch (modules/smart/woerterbuchRepository.js:45/61, id)
--   erloeszuordnung          state:erloeszuordnung          Erlös je Schicht (modules/ln/erloesSchicht.js:32, Schlüssel <weekTag>|<bi>|<d>)
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene in ('baustelle_delete_audit', 'admin_reset_audit', 'showroom', 'abschluss', 'app_ui', 'woerterbuch', 'erloeszuordnung');
--   delete from public.kv_spiegel_quellen where domaene in ('baustelle_delete_audit', 'admin_reset_audit', 'showroom', 'abschluss', 'app_ui', 'woerterbuch', 'erloeszuordnung');
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_baustelle_delete_audit_paritaet(); drop function if exists public.kvs_baustelle_delete_audit(text, text, bigint, text);
--   drop function if exists public.kvs_admin_reset_audit_paritaet(); drop function if exists public.kvs_admin_reset_audit(text, text, bigint, text);
--   drop function if exists public.kvs_showroom_paritaet(); drop function if exists public.kvs_showroom(text, text, bigint, text);
--   drop function if exists public.kvs_abschluss_paritaet(); drop function if exists public.kvs_abschluss(text, text, bigint, text);
--   drop function if exists public.kvs_app_ui_paritaet(); drop function if exists public.kvs_app_ui(text, text, bigint, text);
--   drop function if exists public.kvs_woerterbuch_paritaet(); drop function if exists public.kvs_woerterbuch(text, text, bigint, text);
--   drop function if exists public.kvs_erloeszuordnung_paritaet(); drop function if exists public.kvs_erloeszuordnung(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'rest_kv_eintraege';
--   drop table if exists public.rest_kv_eintraege;
-- =============================================================================

-- ① die Tabelle ---------------------------------------------------------------
create table if not exists public.rest_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel
  teil        text not null default '',     -- die Sammlung im Wert ('' = Wurzel)
  eintrag_id  text not null,                -- die Identität des Eintrags in seiner Sammlung
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,                       -- die Version des Schlüssels bei der letzten Änderung der Zeile
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.rest_kv_eintraege enable row level security;
revoke all on public.rest_kv_eintraege from public, anon, authenticated;
grant select on public.rest_kv_eintraege to authenticated;
drop policy if exists rest_kv_eintraege_lesen on public.rest_kv_eintraege;
create policy rest_kv_eintraege_lesen on public.rest_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('rest_kv_eintraege', 'betrieb',
   'UMZUG D9 (31.10.2026) : les sept cles sans miroir (audits de cascade et de remise a zero, showroom, abschluss, app:ui, woerterbuch, erloeszuordnung) '
   'en forme commune, une ligne par entree. La table suit les cles par le miroir.',
   'state:showroom')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② je Domäne : Spiegel und Parität --------------------------------------------
create or replace function public.kvs_baustelle_delete_audit(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('baustelle_delete_audit', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_baustelle_delete_audit(text, text, bigint, text) from public, anon, authenticated;
create or replace function public.kvs_baustelle_delete_audit_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('baustelle_delete_audit', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'state:baustelle_delete_audit', false)
$$;
revoke all on function public.kvs_baustelle_delete_audit_paritaet() from public, anon, authenticated;

create or replace function public.kvs_admin_reset_audit(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('admin_reset_audit', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_admin_reset_audit(text, text, bigint, text) from public, anon, authenticated;
create or replace function public.kvs_admin_reset_audit_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('admin_reset_audit', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'state:admin_reset_audit', false)
$$;
revoke all on function public.kvs_admin_reset_audit_paritaet() from public, anon, authenticated;

create or replace function public.kvs_showroom(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('showroom', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_showroom(text, text, bigint, text) from public, anon, authenticated;
create or replace function public.kvs_showroom_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('showroom', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'state:showroom', false)
$$;
revoke all on function public.kvs_showroom_paritaet() from public, anon, authenticated;

create or replace function public.kvs_abschluss(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('abschluss', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_abschluss(text, text, bigint, text) from public, anon, authenticated;
create or replace function public.kvs_abschluss_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('abschluss', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:abschluss', false)
$$;
revoke all on function public.kvs_abschluss_paritaet() from public, anon, authenticated;

create or replace function public.kvs_app_ui(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('app_ui', 'rest_kv_eintraege',
    '[{"teil": "lang", "pfad": ["lang"], "form": "wert"}, {"teil": "standard", "pfad": ["standard"], "form": "wert"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_app_ui(text, text, bigint, text) from public, anon, authenticated;
create or replace function public.kvs_app_ui_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('app_ui', 'rest_kv_eintraege',
    '[{"teil": "lang", "pfad": ["lang"], "form": "wert"}, {"teil": "standard", "pfad": ["standard"], "form": "wert"}]'::jsonb, 'app:ui', false)
$$;
revoke all on function public.kvs_app_ui_paritaet() from public, anon, authenticated;

create or replace function public.kvs_woerterbuch(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('woerterbuch', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_woerterbuch(text, text, bigint, text) from public, anon, authenticated;
create or replace function public.kvs_woerterbuch_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('woerterbuch', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'state:woerterbuch', false)
$$;
revoke all on function public.kvs_woerterbuch_paritaet() from public, anon, authenticated;

create or replace function public.kvs_erloeszuordnung(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb language sql security definer set search_path = public, pg_temp as $$
  select public.kv4_spiegeln('erloeszuordnung', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_erloeszuordnung(text, text, bigint, text) from public, anon, authenticated;
create or replace function public.kvs_erloeszuordnung_paritaet()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select public.kv4_paritaet('erloeszuordnung', 'rest_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:erloeszuordnung', false)
$$;
revoke all on function public.kvs_erloeszuordnung_paritaet() from public, anon, authenticated;

-- ③ Register ------------------------------------------------------------------
insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet) values
  ('baustelle_delete_audit', 'state:baustelle_delete_audit', false, 'kvs_baustelle_delete_audit', 'kvs_baustelle_delete_audit_paritaet'),
  ('admin_reset_audit', 'state:admin_reset_audit', false, 'kvs_admin_reset_audit', 'kvs_admin_reset_audit_paritaet'),
  ('showroom', 'state:showroom', false, 'kvs_showroom', 'kvs_showroom_paritaet'),
  ('abschluss', 'state:abschluss', false, 'kvs_abschluss', 'kvs_abschluss_paritaet'),
  ('app_ui', 'app:ui', false, 'kvs_app_ui', 'kvs_app_ui_paritaet'),
  ('woerterbuch', 'state:woerterbuch', false, 'kvs_woerterbuch', 'kvs_woerterbuch_paritaet'),
  ('erloeszuordnung', 'state:erloeszuordnung', false, 'kvs_erloeszuordnung', 'kvs_erloeszuordnung_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('baustelle_delete_audit', 'baustelle_delete_audit', 'state:baustelle_delete_audit', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'rest_kv_eintraege'),
  ('admin_reset_audit', 'admin_reset_audit', 'state:admin_reset_audit', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'rest_kv_eintraege'),
  ('showroom', 'showroom', 'state:showroom', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'rest_kv_eintraege'),
  ('abschluss', 'abschluss', 'state:abschluss', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'rest_kv_eintraege'),
  ('app_ui', 'app_ui', 'app:ui', false, '[{"teil": "lang", "pfad": ["lang"], "form": "wert"}, {"teil": "standard", "pfad": ["standard"], "form": "wert"}]', 'kv4', 'rest_kv_eintraege'),
  ('woerterbuch', 'woerterbuch', 'state:woerterbuch', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'rest_kv_eintraege'),
  ('erloeszuordnung', 'erloeszuordnung', 'state:erloeszuordnung', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'rest_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();
