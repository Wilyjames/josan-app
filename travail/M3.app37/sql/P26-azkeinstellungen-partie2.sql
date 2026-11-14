-- =============================================================================
-- P1 P26 (train 41, couloir LM) — PARTIE ② SEULE de 20261101570200_zeile_d_freigabe_azk
-- (feat/r3638-zeile-d @ae0d95d5e5). Numéro : à donner par M4 (bloc 4333xx paie).
-- SANS « Blob aus » : ni 570100, ni 570150, ni la partie ① (kv_blob_aus_hindernis).
-- state:azkeinstellungen : miroir W4 dans lohn_kv_eintraege (comme state:azkkorrektur,
-- 20261031098000) + inscription KERN (kv_zeilen_domaenen, los ZEILE-A).
-- Interrupteurs (Standard AUS, existants dans le mécanisme read_from) :
--   kv_spiegel.azkeinstellungen, schreib_zeile.azkeinstellungen.
-- À TRANCHER (M4/propriétaire) : A.mig (E7-verdicts.md l.34) et E7-tri.md l.54 notent que
--   20261031520000_umzug_d7 laisse azkeinstellungen NON inscrit exprès ; l'inscription
--   kv_zeilen_domaenen (dernier bloc) contredit ce choix. Variante « miroir seul » = sans ce bloc.
-- Fonctions appelées, présentes au candidat gel @e80fdb44ef : kv4_spiegeln, kv4_paritaet,
--   kv_spiegel_ausloeser_bauen, kv_lese_form_ausloeser_bauen ; tables kv_spiegel_quellen,
--   kv_lese_quellen, kv_zeilen_domaenen, lohn_kv_eintraege.
-- ROLLBACK :
--   delete from public.kv_zeilen_domaenen where domaene = 'azkeinstellungen' ;
--   delete from public.kv_lese_quellen where domaene = 'azkeinstellungen' ;
--   delete from public.kv_lese_form where domaene = 'azkeinstellungen' ;
--   delete from public.kv_spiegel_quellen where domaene = 'azkeinstellungen' ;
--   select public.kv_spiegel_ausloeser_bauen() ; select public.kv_lese_form_ausloeser_bauen() ;
--   drop function if exists public.kvs_azkeinstellungen_paritaet(), public.kvs_azkeinstellungen(text, text, bigint, text) ;
--   delete from public.lohn_kv_eintraege where quelle = 'state:azkeinstellungen' ;
-- =============================================================================
-- ② --------------------------------------------------------------------------
create or replace function public.kvs_azkeinstellungen(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_spiegeln('azkeinstellungen', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    p_alt, p_neu, p_version, p_key)
$$;
revoke all on function public.kvs_azkeinstellungen(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_azkeinstellungen_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('azkeinstellungen', 'lohn_kv_eintraege',
    '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb,
    'state:azkeinstellungen', false)
$$;
revoke all on function public.kvs_azkeinstellungen_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('azkeinstellungen', 'state:azkeinstellungen', false, 'kvs_azkeinstellungen', 'kvs_azkeinstellungen_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;
select public.kv_spiegel_ausloeser_bauen();

insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('azkeinstellungen', 'azkeinstellungen', 'state:azkeinstellungen', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'lohn_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('azkeinstellungen', '^state:azkeinstellungen$', '[{"teil": "", "pfad": [], "form": "liste"}]', 'ZEILE-A')
on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los;

