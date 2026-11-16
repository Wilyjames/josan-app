-- =============================================================================
-- EXT Plan F2 · Dateien-Register (29.10.2026, K4-F2-DATEIEN) — state:ln_postfach
-- → dateien_kv_eintraege (Spiegel kvs_ln_postfach, Lesequelle kv4).
-- =============================================================================
-- FORM (aus dem Code) : { kwAbschluesse: [ { id: kwa:<KW>:<Zeit>, … } ], erwartungen: [ { id: erw:<Schicht>:<Zeit>, … } ] } (ln/postfachRepository.js) — ein Eintrag je Abschluss bzw. Erwartung.
--
-- Spiegel aus per Standard (app_config.kv_spiegel.ln_postfach) ; beim Einschalten füllt
-- kv_spiegel_angleichen('ln_postfach', true) die Tabelle (Geste des Deploy-Agenten).
-- Lese-Schalter read_from["kvs:ln_postfach"] fehlt = kv : die Anwendung liest wie bisher.
-- role_permissions : nicht berührt.
--
-- ROLLBACK :
--   delete from public.kv_lese_quellen where domaene = 'ln_postfach';
--   delete from public.kv_spiegel_quellen where domaene = 'ln_postfach';
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_ln_postfach_paritaet();
--   drop function if exists public.kvs_ln_postfach(text, text, bigint, text);
--   delete from public.dateien_kv_eintraege where quelle = 'state:ln_postfach';
-- =============================================================================

create or replace function public.kvs_ln_postfach(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('ln_postfach', 'dateien_kv_eintraege',
    '[{"teil": "kwAbschluesse", "pfad": ["kwAbschluesse"], "form": "liste"}, {"teil": "erwartungen", "pfad": ["erwartungen"], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_ln_postfach(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_ln_postfach_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('ln_postfach', 'dateien_kv_eintraege',
    '[{"teil": "kwAbschluesse", "pfad": ["kwAbschluesse"], "form": "liste"}, {"teil": "erwartungen", "pfad": ["erwartungen"], "form": "liste"}]'::jsonb,
    'state:ln_postfach', false)
$$;
revoke all on function public.kvs_ln_postfach_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('ln_postfach', 'state:ln_postfach', false, 'kvs_ln_postfach', 'kvs_ln_postfach_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('ln_postfach', 'ln_postfach', 'state:ln_postfach', false, '[{"teil": "kwAbschluesse", "pfad": ["kwAbschluesse"], "form": "liste"}, {"teil": "erwartungen", "pfad": ["erwartungen"], "form": "liste"}]', 'kv4', 'dateien_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();
