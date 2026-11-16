-- =============================================================================
-- EXT Plan F2 · Dateien-Register (29.10.2026, K4-F2-DATEIEN) — state:baustellenfotos
-- → dateien_kv_eintraege (Spiegel kvs_baustellenfotos, Lesequelle kv4).
-- =============================================================================
-- FORM (aus dem Code) : { [baustelleKey]: [ { id, fileId, name, note, ts, von } ] } (dateien/repository.js) — ein Eintrag je Baustellenkasten (seine Fotoliste).
--
-- Spiegel aus per Standard (app_config.kv_spiegel.baustellenfotos) ; beim Einschalten füllt
-- kv_spiegel_angleichen('baustellenfotos', true) die Tabelle (Geste des Deploy-Agenten).
-- Lese-Schalter read_from["kvs:baustellenfotos"] fehlt = kv : die Anwendung liest wie bisher.
-- role_permissions : nicht berührt.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene = 'baustellenfotos';
--   delete from public.kv_spiegel_quellen where domaene = 'baustellenfotos';
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_baustellenfotos_paritaet();
--   drop function if exists public.kvs_baustellenfotos(text, text, bigint, text);
--   delete from public.dateien_kv_eintraege where quelle = 'state:baustellenfotos';
-- =============================================================================

create or replace function public.kvs_baustellenfotos(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('baustellenfotos', 'dateien_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_baustellenfotos(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_baustellenfotos_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('baustellenfotos', 'dateien_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    'state:baustellenfotos', false)
$$;
revoke all on function public.kvs_baustellenfotos_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('baustellenfotos', 'state:baustellenfotos', false, 'kvs_baustellenfotos', 'kvs_baustellenfotos_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('baustellenfotos', 'baustellenfotos', 'state:baustellenfotos', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'dateien_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();
