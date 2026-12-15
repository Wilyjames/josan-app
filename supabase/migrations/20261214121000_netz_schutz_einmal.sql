-- =============================================================================
-- 20261214121000 · Z1 AUTO-1214 (15.12.2026) — HOTFIX LENTEUR ① : le verdict de garde-fou d'un sujet, UNE fois par instruction.
-- =============================================================================
-- CONSTAT (DOK, prod en lecture seule, track_functions, 15.12 01:34Z, après 20261214120900) : un appel de netz_zwilling_verlauf
--  = 4 006 ms ; public.netz_motor_schutz appelé 1 032 fois pour 491 sujets (305 Abläufe × étapes, 186 signaux) — chaque sujet jugé
--  ~2 fois dans la MÊME instruction (roh : schutz_element, paie ; geld_stufe1 : en direct puis dans netz_kunde_stufe3_geld) :
--  3 356 ms au total sous lui (wortliste 1 751, lohnwort 795, norm 237 …).
-- CE QUE POSE CETTE MIGRATION (additive ; AUCUN DELETE ; aucune clé ; ni paie ni plafond touchés) — SEULEMENT si le corps en place de
--  netz_motor_schutz est celui de la prod (20261204200300, md5 06f428a26ac959fa6271d967346ac7b2) ; sinon NOTICE et rien (mondes de
--  banc partiels, rejeu) :
--  ① le corps d'aujourd'hui GARDÉ À L'OCTET sous le nom public.schutz_urteil_kern_1214(text, int, text) (alter … rename : corps, droits,
--     volatilité, search_path inchangés) ;
--  ② public.netz_motor_schutz(text, int, text) = une enveloppe : le verdict du sujet est rangé dans une variable de session LOCALE à la
--     transaction (josan.nms_<md5 du sujet>) avec son EMPREINTE : statement_timestamp, le réglage netz.echt_alles, et les compteurs
--     d'écriture de la transaction sur les 6 tables que le verdict lit (tagesbericht_ablaeufe, netz_schutz_klassen,
--     netz_motor_einstellungen, app_config, netz_echt_alles, netz_steuerung_versionen). Même empreinte → le verdict rangé ; sinon le
--     noyau ① est appelé. C'est le schéma des caches déjà en place (netz_schutz_cache, netz_echt_alles_lohn_gespeichert : une lecture
--     par instruction, relue dès que la transaction écrit l'une de ses tables). Mêmes droits (service_role seul), stable, definer,
--     search_path ''.
-- PREUVE : banc src/lib/zwilling/__tests__/netz-schutz-einmal-1214-pglite.test.js — enveloppe = noyau sur tous les sujets (Abläufe ×
--  étapes, signaux, triples du journal, sujets absurdes) ; roh 7/14/28/30, salé, geld_stufe1, eskalation : md5 identiques ; une écriture
--  DANS la même instruction est vue ; appels du noyau < appels de l'enveloppe ; garde, rejeu, inverse.
-- INVERSE : supabase/rollback/20261214121000_netz_schutz_einmal_inverse.sql (l'enveloppe retirée, le noyau rendu à son nom).
-- =============================================================================
do $g$
begin
  if coalesce((select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.netz_motor_schutz(text,integer,text)')), '') <> '06f428a26ac959fa6271d967346ac7b2'
     or to_regprocedure('public.schutz_urteil_kern_1214(text,integer,text)') is not null then
    raise notice '20261214121000 : corps attendu de netz_motor_schutz absent (ou déjà posé) — rien posé';
    return;
  end if;
  execute $w$alter function public.netz_motor_schutz(text, integer, text) rename to schutz_urteil_kern_1214$w$;
  execute $w$create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_stempel text := statement_timestamp()::text || '|' || coalesce(current_setting('netz.echt_alles', true), '') || '|' || coalesce((
    select string_agg(coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t) + pg_catalog.pg_stat_get_xact_tuples_updated(t) + pg_catalog.pg_stat_get_xact_tuples_deleted(t), 0)::text, ',' order by o)
      from unnest(array[to_regclass('public.tagesbericht_ablaeufe'), to_regclass('public.netz_schutz_klassen'), to_regclass('public.netz_motor_einstellungen'),
                        to_regclass('public.app_config'), to_regclass('public.netz_echt_alles'), to_regclass('public.netz_steuerung_versionen')]) with ordinality u(t, o)), '');
  v_k text := 'josan.nms_' || md5(coalesce(p_ablauf, '') || chr(1) || coalesce(p_nr::text, '') || chr(1) || coalesce(p_signal, '') || chr(1)
                                   || (p_ablauf is null)::text || (p_nr is null)::text || (p_signal is null)::text);
  v_m text := current_setting(v_k, true);
  v_r text;
begin
  if v_m is not null and split_part(v_m, chr(2), 1) = v_stempel and strpos(v_m, chr(2)) > 0 then
    return nullif(split_part(v_m, chr(2), 2), chr(3));
  end if;
  v_r := public.schutz_urteil_kern_1214(p_ablauf, p_nr, p_signal);
  perform set_config(v_k, v_stempel || chr(2) || coalesce(v_r, chr(3)), true);
  return v_r;
end;
$$;$w$;
  execute $w$revoke all on function public.netz_motor_schutz(text, integer, text) from public, anon, authenticated$w$;
  execute $w$grant execute on function public.netz_motor_schutz(text, integer, text) to service_role$w$;
end
$g$;
