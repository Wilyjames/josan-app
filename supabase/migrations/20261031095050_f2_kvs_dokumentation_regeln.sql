-- =============================================================================
-- EXT Plan F2 · Dateien-Register (29.10.2026, K4-F2-DATEIEN) — state:dokumentation_regeln
-- → dateien_kv_bleibend (Spiegel kvs_dokumentation_regeln, Lesequelle kv4).
-- =============================================================================
-- FORM (aus dem Code) : { schwellen, ts, akteur } (dokumentation/repository.js) — die Schwellen als ein Wert ; ts und akteur bleiben in der Form (trg_96).
--
-- Spiegel aus per Standard (app_config.kv_spiegel.dokumentation_regeln) ; beim Einschalten füllt
-- kv_spiegel_angleichen('dokumentation_regeln', true) die Tabelle (Geste des Deploy-Agenten).
-- Lese-Schalter read_from["kvs:dokumentation_regeln"] fehlt = kv : die Anwendung liest wie bisher.
-- role_permissions : nicht berührt.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene = 'dokumentation_regeln';
--   delete from public.kv_spiegel_quellen where domaene = 'dokumentation_regeln';
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_dokumentation_regeln_paritaet();
--   drop function if exists public.kvs_dokumentation_regeln(text, text, bigint, text);
--   delete from public.dateien_kv_bleibend where quelle = 'state:dokumentation_regeln';
-- =============================================================================

create or replace function public.kvs_dokumentation_regeln(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('dokumentation_regeln', 'dateien_kv_bleibend',
    '[{"teil": "schwellen", "pfad": ["schwellen"], "form": "wert"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_dokumentation_regeln(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_dokumentation_regeln_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('dokumentation_regeln', 'dateien_kv_bleibend',
    '[{"teil": "schwellen", "pfad": ["schwellen"], "form": "wert"}]'::jsonb,
    'state:dokumentation_regeln', false)
$$;
revoke all on function public.kvs_dokumentation_regeln_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('dokumentation_regeln', 'state:dokumentation_regeln', false, 'kvs_dokumentation_regeln', 'kvs_dokumentation_regeln_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('dokumentation_regeln', 'dokumentation_regeln', 'state:dokumentation_regeln', false, '[{"teil": "schwellen", "pfad": ["schwellen"], "form": "wert"}]', 'kv4', 'dateien_kv_bleibend')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();
