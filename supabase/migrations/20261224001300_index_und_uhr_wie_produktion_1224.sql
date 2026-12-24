-- =============================================================================
-- 20261224001300 · SRV2-SCHNELL (24.12.2026, compte 4) — UNE BASE NEUVE PAREILLE À LA PRODUCTION : DOUZE INDEX EN DOUBLE, UNE TÂCHE DE L'HORLOGE.
-- DÉJÀ AINSI EN PRODUCTION (lu le 24.12.) : ce fichier ne sert qu'à une base neuve. Rien à y poser.
-- CONSTAT : 1. douze index n'existent plus en production ; chacun est le début d'un autre index qui, lui, existe (S-INDEX-24, docs/PREUVES-1111/REQUETES-1111.md).
--   2. la tâche zwilling-vertretung-rechte-1223 (la fonction de 20261217200500) tourne en production et n'était écrite nulle part.
-- CE QU'IL FAIT : retire l'index en double SEULEMENT si l'autre est là ; inscrit la tâche si elle manque. Aucune donnée touchée, aucune lecture plus lente.
-- INVERSE : supabase/rollback/20261224001300_index_und_uhr_wie_produktion_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/basis-wie-produktion.test.js
-- =============================================================================
do $do$
declare r record;
begin
  for r in select * from (values
    ('zuweisungen_schicht_idx', 'zuweisungen_schicht_id_mitarbeiter_id_key'),
    ('konversationen_baustelle_idx', 'konversationen_tag_idx'),
    ('plan_bloecke_woche_idx', 'plan_bloecke_woche_id_block_index_key'),
    ('schichten_woche_idx', 'schichten_woche_block_tag_idx'),
    ('schicht_zeilen_schicht_idx', 'schicht_zeilen_schicht_id_zeilen_index_key'),
    ('schicht_bestaetigungen_woche_idx', 'schicht_bestaetigungen_woche_tag_namens_schluessel_schicht__key'),
    ('bestaetigung_erinnerungen_woche_idx', 'bestaetigung_erinnerungen_woche_tag_namens_schluessel_erinn_key'),
    ('sakra_kanal_lesungen_nachricht_idx', 'sakra_kanal_lesungen_nachricht_id_leser_key_key'),
    ('lohn_stundensaetze_ma_idx', 'lohn_stundensaetze_eindeutig'),
    ('wochenplan_versand_woche_idx', 'wochenplan_versand_einmal'),
    ('nachtraege_projekt_idx', 'nachtrag_nr_je_projekt'),
    ('baustellen_hinweise_woche_idx', 'baustellen_hinweise_woche_tag_block_key')) w(doppelt, bleibt) loop
    if to_regclass('public.' || r.doppelt) is not null and to_regclass('public.' || r.bleibt) is not null then
      execute format('drop index public.%I', r.doppelt);
    end if;
  end loop;
  if to_regprocedure('cron.schedule(text,text,text)') is not null and to_regprocedure('public.zwilling_vertretung_rechte_erteilen(date)') is not null
     and not exists (select 1 from cron.job where jobname = 'zwilling-vertretung-rechte-1223') then
    perform cron.schedule('zwilling-vertretung-rechte-1223', '11 4-16 * * 1-6', 'select public.zwilling_vertretung_rechte_erteilen();');
  end if;
end
$do$;
