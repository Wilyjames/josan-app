-- =============================================================================
-- EXT Plan F2 · Dateien-Register (29.10.2026, K4-F2-DATEIEN) — state:datencenter
-- → dateien_kv_eintraege (Spiegel kvs_datencenter, Lesequelle kv4).
-- =============================================================================
-- FORM (aus dem Code) : { sortFeld, sortRichtung, kategorien, dokumente: { [dokId]: {…} } } (datencenter/repository.js LEER) — ein Eintrag je Dokument der Dokumentschicht ; Sortierung und Kategorien bleiben in der Form (trg_96).
--
-- Spiegel aus per Standard (app_config.kv_spiegel.datencenter) ; beim Einschalten füllt
-- kv_spiegel_angleichen('datencenter', true) die Tabelle (Geste des Deploy-Agenten).
-- Lese-Schalter read_from["kvs:datencenter"] fehlt = kv : die Anwendung liest wie bisher.
-- role_permissions : nicht berührt.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene = 'datencenter';
--   delete from public.kv_spiegel_quellen where domaene = 'datencenter';
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_datencenter_paritaet();
--   drop function if exists public.kvs_datencenter(text, text, bigint, text);
--   delete from public.dateien_kv_eintraege where quelle = 'state:datencenter';
-- =============================================================================

create or replace function public.kvs_datencenter(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('datencenter', 'dateien_kv_eintraege',
    '[{"teil": "dokumente", "pfad": ["dokumente"], "form": "objekt"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_datencenter(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_datencenter_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('datencenter', 'dateien_kv_eintraege',
    '[{"teil": "dokumente", "pfad": ["dokumente"], "form": "objekt"}]'::jsonb,
    'state:datencenter', false)
$$;
revoke all on function public.kvs_datencenter_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('datencenter', 'state:datencenter', false, 'kvs_datencenter', 'kvs_datencenter_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('datencenter', 'datencenter', 'state:datencenter', false, '[{"teil": "dokumente", "pfad": ["dokumente"], "form": "objekt"}]', 'kv4', 'dateien_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();
