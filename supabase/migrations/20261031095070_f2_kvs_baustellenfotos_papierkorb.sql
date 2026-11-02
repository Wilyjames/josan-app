-- =============================================================================
-- EXT Plan F2 · Dateien-Register (29.10.2026, K4-F2-DATEIEN) — state:baustellenfotos_papierkorb
-- → dateien_kv_bleibend (Spiegel kvs_baustellenfotos_papierkorb, Lesequelle kv4).
-- =============================================================================
-- FORM (aus dem Code) : [ { id, baustelleKey, fileId, …, geloescht, deletedAt } ] (dateien/repository.js fotoLoeschen) — ein Eintrag je Foto im Papierkorb. Identität baustelleKey|id : die Foto-id ist nur im Kasten eindeutig (fotoWiederherstellen sucht nach beiden).
--
-- Spiegel aus per Standard (app_config.kv_spiegel.baustellenfotos_papierkorb) ; beim Einschalten füllt
-- kv_spiegel_angleichen('baustellenfotos_papierkorb', true) die Tabelle (Geste des Deploy-Agenten).
-- Lese-Schalter read_from["kvs:baustellenfotos_papierkorb"] fehlt = kv : die Anwendung liest wie bisher.
-- role_permissions : nicht berührt.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene = 'baustellenfotos_papierkorb';
--   delete from public.kv_spiegel_quellen where domaene = 'baustellenfotos_papierkorb';
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_baustellenfotos_papierkorb_paritaet();
--   drop function if exists public.kvs_baustellenfotos_papierkorb(text, text, bigint, text);
--   delete from public.dateien_kv_bleibend where quelle = 'state:baustellenfotos_papierkorb';
-- =============================================================================

create or replace function public.kvs_baustellenfotos_papierkorb(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('baustellenfotos_papierkorb', 'dateien_kv_bleibend',
    '[{"teil": "", "pfad": [], "form": "liste", "id": ["baustelleKey", "id"]}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_baustellenfotos_papierkorb(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_baustellenfotos_papierkorb_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('baustellenfotos_papierkorb', 'dateien_kv_bleibend',
    '[{"teil": "", "pfad": [], "form": "liste", "id": ["baustelleKey", "id"]}]'::jsonb,
    'state:baustellenfotos_papierkorb', false)
$$;
revoke all on function public.kvs_baustellenfotos_papierkorb_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('baustellenfotos_papierkorb', 'state:baustellenfotos_papierkorb', false, 'kvs_baustellenfotos_papierkorb', 'kvs_baustellenfotos_papierkorb_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('baustellenfotos_papierkorb', 'baustellenfotos_papierkorb', 'state:baustellenfotos_papierkorb', false, '[{"teil": "", "pfad": [], "form": "liste", "id": ["baustelleKey", "id"]}]', 'kv4', 'dateien_kv_bleibend')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();
