-- =============================================================================
-- EXT Plan F2 · Dateien-Register (29.10.2026, K4-F2-DATEIEN) — state:fileindex
-- → dateien_kv_eintraege (Spiegel kvs_fileindex, Lesequelle kv4).
-- =============================================================================
-- FORM (aus dem Code) : [ <fileId>, … ] (lib/files.js, demo/global.js) — eine Liste von Kennungen ohne Objekte : kv4 kennt keine Liste von Zeichenketten, der Index ist daher EIN Wert (eine Zeile).
--
-- Spiegel aus per Standard (app_config.kv_spiegel.fileindex) ; beim Einschalten füllt
-- kv_spiegel_angleichen('fileindex', true) die Tabelle (Geste des Deploy-Agenten).
-- Lese-Schalter read_from["kvs:fileindex"] fehlt = kv : die Anwendung liest wie bisher.
-- role_permissions : nicht berührt.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene = 'fileindex';
--   delete from public.kv_spiegel_quellen where domaene = 'fileindex';
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_fileindex_paritaet();
--   drop function if exists public.kvs_fileindex(text, text, bigint, text);
--   delete from public.dateien_kv_eintraege where quelle = 'state:fileindex';
-- =============================================================================

create or replace function public.kvs_fileindex(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('fileindex', 'dateien_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_fileindex(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fileindex_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('fileindex', 'dateien_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "wert"}]'::jsonb,
    'state:fileindex', false)
$$;
revoke all on function public.kvs_fileindex_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('fileindex', 'state:fileindex', false, 'kvs_fileindex', 'kvs_fileindex_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('fileindex', 'fileindex', 'state:fileindex', false, '[{"teil": "", "pfad": [], "form": "wert"}]', 'kv4', 'dateien_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();
