-- =============================================================================
-- D01 (Audit 26.10, Advisors « FK sans index couvrant ») — SEULEMENT les FK du
-- chemin d'écriture de la semaine, au gain MESURÉ
-- =============================================================================
-- Staging @ ad11ace5f (Deploy, #20 6523842960, lecture seule) : 297 FK sans
-- index couvrant. L'audit le dit : créer 297 index serait une correction non
-- fondée. 187 de ces FK pointent vers profiles (colonnes d'audit erstellt_von,
-- entschieden_von…) : un profil ne se supprime pas, aucune vérification RI ne
-- part de là. Restent celles dont le PARENT est supprimé dans le travail
-- normal : plan_woche_schreiben (20261022130000) et backfill_woche_*
-- (20261030400000, 20261031099400) suppriment des schichten, des
-- schicht_zeilen et des zuweisungen à chaque enregistrement de semaine. Pour
-- CHAQUE ligne parent supprimée, Postgres cherche les filles
-- (`select 1 from fille where col = $1`, ON DELETE SET NULL/CASCADE/NO ACTION) ;
-- sans index, c'est un Seq Scan de la fille par ligne supprimée.
--
-- Mesure (scripts/d01/fk-index-messung.mjs, base reconstruite, DONNÉES
-- INVENTÉES, chiffres dans docs/AUTOPILOT/AUDIT-CHATGPT-2026-10-26/D01-FK-INDEX.md) :
-- 16 recherches RI en Seq Scan → 0 ; DELETE de 200 schichten et coût d'écriture
-- (INSERT) avant/après, dans ce document.
--
-- Index PARTIELS (`where col is not null`) : la recherche RI (`col = $1`,
-- opérateur strict) les utilise ; les lignes sans parent n'y entrent pas.
-- Rien d'autre ne change : ni policy, ni droit, ni donnée. Rejouable
-- (if not exists). Pas de CONCURRENTLY : une migration Supabase tourne en
-- transaction ; les filles sont petites (volumes Staging dans le document).
--
-- ROLLBACK : drop index if exists public.<nom>; pour chaque index ci-dessous.
-- =============================================================================
create index if not exists anwesenheit_befunde_schicht_id_d01_idx on public.anwesenheit_befunde (schicht_id) where schicht_id is not null;
create index if not exists anwesenheit_selbstmeldungen_schicht_id_d01_idx on public.anwesenheit_selbstmeldungen (schicht_id) where schicht_id is not null;
create index if not exists durchfuehrung_befunde_schicht_id_d01_idx on public.durchfuehrung_befunde (schicht_id) where schicht_id is not null;
create index if not exists einsatz_kontrollen_schicht_id_d01_idx on public.einsatz_kontrollen (schicht_id) where schicht_id is not null;
create index if not exists ist_zeiten_schicht_id_d01_idx on public.ist_zeiten (schicht_id) where schicht_id is not null;
create index if not exists ln_klaerungen_schicht_id_d01_idx on public.ln_klaerungen (schicht_id) where schicht_id is not null;
create index if not exists lohn_klaerungsfaelle_schicht_id_d01_idx on public.lohn_klaerungsfaelle (schicht_id) where schicht_id is not null;
create index if not exists planungs_faelle_schicht_id_d01_idx on public.planungs_faelle (schicht_id) where schicht_id is not null;
create index if not exists sonstige_antraege_schicht_id_d01_idx on public.sonstige_antraege (schicht_id) where schicht_id is not null;
create index if not exists stellungnahmen_schicht_id_d01_idx on public.stellungnahmen (schicht_id) where schicht_id is not null;
create index if not exists whatsapp_rueckmeldungen_schicht_id_d01_idx on public.whatsapp_rueckmeldungen (schicht_id) where schicht_id is not null;
create index if not exists zeitbefunde_schicht_id_d01_idx on public.zeitbefunde (schicht_id) where schicht_id is not null;
create index if not exists schicht_bestaetigungen_schicht_zeile_id_d01_idx on public.schicht_bestaetigungen (schicht_zeile_id) where schicht_zeile_id is not null;
create index if not exists schicht_zeilen_zuweisung_id_d01_idx on public.schicht_zeilen (zuweisung_id) where zuweisung_id is not null;
create index if not exists schicht_bestaetigungen_zuweisung_id_d01_idx on public.schicht_bestaetigungen (zuweisung_id) where zuweisung_id is not null;
create index if not exists planungs_faelle_zuweisung_id_d01_idx on public.planungs_faelle (zuweisung_id) where zuweisung_id is not null;
