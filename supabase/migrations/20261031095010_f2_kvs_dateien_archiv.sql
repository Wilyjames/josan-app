-- =============================================================================
-- EXT Plan F2 · Dateien-Register (29.10.2026, K4-F2-DATEIEN) — state:dateien_archiv
-- → dateien_kv_eintraege (Spiegel kvs_dateien_archiv, Lesequelle kv4).
-- =============================================================================
-- FORM (aus dem Code) : { [stückId]: { id, dokId, dateiId, name, kategorie, … } } (src/modules/dateien/repository.js baustelleArchivieren) — ein Eintrag je archiviertem Stück.
--
-- Spiegel aus per Standard (app_config.kv_spiegel.dateien_archiv) ; beim Einschalten füllt
-- kv_spiegel_angleichen('dateien_archiv', true) die Tabelle (Geste des Deploy-Agenten).
-- Lese-Schalter read_from["kvs:dateien_archiv"] fehlt = kv : die Anwendung liest wie bisher.
-- role_permissions : nicht berührt.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene = 'dateien_archiv';
--   delete from public.kv_spiegel_quellen where domaene = 'dateien_archiv';
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_dateien_archiv_paritaet();
--   drop function if exists public.kvs_dateien_archiv(text, text, bigint, text);
--   delete from public.dateien_kv_eintraege where quelle = 'state:dateien_archiv';
-- =============================================================================

create or replace function public.kvs_dateien_archiv(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('dateien_archiv', 'dateien_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_dateien_archiv(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_dateien_archiv_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('dateien_archiv', 'dateien_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb,
    'state:dateien_archiv', false)
$$;
revoke all on function public.kvs_dateien_archiv_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('dateien_archiv', 'state:dateien_archiv', false, 'kvs_dateien_archiv', 'kvs_dateien_archiv_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('dateien_archiv', 'dateien_archiv', 'state:dateien_archiv', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'dateien_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();
