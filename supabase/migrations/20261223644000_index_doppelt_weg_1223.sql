-- 20261223644000 (23.12.2026) C2-VITESSE-SERVEUR (liste de SRV3-GRUND) : DOUZE INDEX EN DOUBLE RETIRÉS.
--  Chacun est le début exact d'un autre index de la même table : Postgres lit l'autre à sa place. Il ne servait qu'à ralentir les écritures
--  (surtout celles du plan : zuweisungen, schichten, schicht_zeilen, plan_bloecke).
--  GARDE : un index n'est retiré que si son remplaçant existe, est valide, et commence par les MÊMES colonnes, dans le même ordre et le même tri.
--  bareme_ab_tag_idx, treizième de la liste, reste : son tri n'est pas celui de l'autre index.
--  Aucune donnée, aucun droit. RETOUR : supabase/rollback/20261223644000_index_doppelt_weg_1223_inverse.sql
set local lock_timeout = '5s';
do $c2$
declare
  r record;
begin
  for r in
    select w.klein, w.gross, exists (
             select 1 from pg_catalog.pg_index a join pg_catalog.pg_index b on b.indrelid = a.indrelid and b.indexrelid = to_regclass('public.' || w.gross)
              where a.indexrelid = to_regclass('public.' || w.klein) and b.indisvalid and b.indisready and not a.indisunique and a.indexprs is null and b.indexprs is null
                and a.indpred is null and b.indpred is null
                and not exists (select 1 from pg_catalog.pg_constraint c where c.conindid = a.indexrelid)
                and (string_to_array(b.indkey::text, ' '))[1:a.indnkeyatts] = string_to_array(a.indkey::text, ' ') and a.indnkeyatts = a.indnatts
                and (string_to_array(b.indclass::text, ' '))[1:a.indnkeyatts] = string_to_array(a.indclass::text, ' ')
                and (string_to_array(b.indcollation::text, ' '))[1:a.indnkeyatts] = string_to_array(a.indcollation::text, ' ')
                and (string_to_array(b.indoption::text, ' '))[1:a.indnkeyatts] = string_to_array(a.indoption::text, ' ')) as ersetzt
      from (values ('zuweisungen_schicht_idx', 'zuweisungen_schicht_id_mitarbeiter_id_key'),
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
       ('baustellen_hinweise_woche_idx', 'baustellen_hinweise_woche_tag_block_key')) w(klein, gross)
     where to_regclass('public.' || w.klein) is not null
  loop
    if r.ersetzt then execute format('drop index public.%I', r.klein);
    else raise warning '20261223644000 : % gardé, % ne le remplace pas ici', r.klein, r.gross;
    end if;
  end loop;
end
$c2$;
