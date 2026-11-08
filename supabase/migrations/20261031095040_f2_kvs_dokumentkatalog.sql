-- =============================================================================
-- EXT Plan F2 · Dateien-Register (29.10.2026, K4-F2-DATEIEN) — state:dokumentkatalog
-- → dateien_kv_eintraege (Spiegel kvs_dokumentkatalog, Lesequelle kv4).
-- =============================================================================
-- FORM (aus dem Code) : [ { version, beobachtetAb, beobachtetBis, anforderungen, … } ] (lib/dokument/katalog.js katalogFortschreiben) — eine Zeile je beobachteter Katalogfassung. Identität version|beobachtetAb : eine Fassung kann nach einer anderen wiederkehren (A → B → A), die Zeit unterscheidet sie.
--
-- Spiegel aus per Standard (app_config.kv_spiegel.dokumentkatalog) ; beim Einschalten füllt
-- kv_spiegel_angleichen('dokumentkatalog', true) die Tabelle (Geste des Deploy-Agenten).
-- Lese-Schalter read_from["kvs:dokumentkatalog"] fehlt = kv : die Anwendung liest wie bisher.
-- role_permissions : nicht berührt.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene = 'dokumentkatalog';
--   delete from public.kv_spiegel_quellen where domaene = 'dokumentkatalog';
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_dokumentkatalog_paritaet();
--   drop function if exists public.kvs_dokumentkatalog(text, text, bigint, text);
--   delete from public.dateien_kv_eintraege where quelle = 'state:dokumentkatalog';
-- =============================================================================

create or replace function public.kvs_dokumentkatalog(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('dokumentkatalog', 'dateien_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste", "id": ["version", "beobachtetAb"]}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_dokumentkatalog(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_dokumentkatalog_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('dokumentkatalog', 'dateien_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste", "id": ["version", "beobachtetAb"]}]'::jsonb,
    'state:dokumentkatalog', false)
$$;
revoke all on function public.kvs_dokumentkatalog_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('dokumentkatalog', 'state:dokumentkatalog', false, 'kvs_dokumentkatalog', 'kvs_dokumentkatalog_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('dokumentkatalog', 'dokumentkatalog', 'state:dokumentkatalog', false, '[{"teil": "", "pfad": [], "form": "liste", "id": ["version", "beobachtetAb"]}]', 'kv4', 'dateien_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();
