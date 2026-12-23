-- =============================================================================
-- 20261223625000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef C.2) — LA MÉMOIRE DU VERDICT RANGÉE EN 256 CASES.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN VERDICT NE CHANGE : schutz_urteil_kern_1222 / 1214 (la paie, l'argent, « neu ») ne sont pas touchées.
--
-- CONSTAT (PostgreSQL 17.6, monde inventé) : netz_motor_schutz (20261222125200) garde chaque verdict dans un réglage de transaction à son nom.
--   netz_zwilling_verlauf en pose environ 3 200. Or Postgres reparcourt TOUS les réglages posés à chaque sortie d'une fonction qui a un « set search_path » :
--   une petite fonction coûte le double avec 4 500 réglages, et le verlauf en appelle des dizaines de milliers.
-- CORRECTIF : les verdicts vont dans 256 cases (les deux premiers signes de la même empreinte md5). La mémoire vaut comme hier : même instruction,
--   même sceau, mêmes compteurs de lignes écrites dans les six tables ; une case d'une autre empreinte est vidée. Les compteurs sont lus sans sous-requête.
-- CE QUI NE CHANGE PAS : signature, type, STABLE, SECURITY DEFINER, search_path vide, droits, aucune donnée.
-- GARDE : un corps inattendu (md5) est laissé tel quel, avec un avertissement.
-- ORDRE DES RETOURS : ce retour-ci AVANT celui de 20261222125200. Celui-là ne touche pas un corps plus récent de netz_motor_schutz, mais retire les
--   fonctions qu'il appelle : le verdict tomberait en erreur.
-- ROLLBACK : supabase/rollback/20261223625000_netz_schutz_memo_in_faechern_1223_inverse.sql
-- BANC : src/__tests__/srv2-schnell-1223/schutz-faecher-pglite.test.js
-- =============================================================================
do $srv2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_motor_schutz(text,integer,text)'));
begin
  if position('SRV2 20261223625000' in coalesce(v, '')) > 0 then return; end if;   -- déjà posée
  if md5(coalesce(v, '')) <> '88581ce33fd166a5273e990680de4388' then
    raise warning 'SRV2 20261223625000 : netz_motor_schutz n''est pas le corps attendu (md5 %), laissée telle quelle', md5(v);
    return;
  end if;
  execute $srv2neu$create or replace function public.netz_motor_schutz(p_ablauf text, p_nr integer, p_signal text)
 returns text language plpgsql stable security definer set search_path to ''
as $function$
declare   -- SRV2 20261223625000
  -- SRV2 1223 : la même empreinte qu'hier (heure de l'instruction, sceau, lignes écrites par la transaction dans les six tables), écrite sans sous-requête
  t1 regclass := to_regclass('public.tagesbericht_ablaeufe');
  t2 regclass := to_regclass('public.netz_schutz_klassen');
  t3 regclass := to_regclass('public.netz_motor_einstellungen');
  t4 regclass := to_regclass('public.app_config');
  t5 regclass := to_regclass('public.netz_echt_alles');
  t6 regclass := to_regclass('public.netz_steuerung_versionen');
  v_stempel text := statement_timestamp()::text || '|' || coalesce(current_setting('netz.echt_alles', true), '') || '|'
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t1) + pg_catalog.pg_stat_get_xact_tuples_updated(t1) + pg_catalog.pg_stat_get_xact_tuples_deleted(t1), 0)::text || ','
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t2) + pg_catalog.pg_stat_get_xact_tuples_updated(t2) + pg_catalog.pg_stat_get_xact_tuples_deleted(t2), 0)::text || ','
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t3) + pg_catalog.pg_stat_get_xact_tuples_updated(t3) + pg_catalog.pg_stat_get_xact_tuples_deleted(t3), 0)::text || ','
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t4) + pg_catalog.pg_stat_get_xact_tuples_updated(t4) + pg_catalog.pg_stat_get_xact_tuples_deleted(t4), 0)::text || ','
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t5) + pg_catalog.pg_stat_get_xact_tuples_updated(t5) + pg_catalog.pg_stat_get_xact_tuples_deleted(t5), 0)::text || ','
    || coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t6) + pg_catalog.pg_stat_get_xact_tuples_updated(t6) + pg_catalog.pg_stat_get_xact_tuples_deleted(t6), 0)::text;
  v_s text := md5(coalesce(p_ablauf, '') || chr(1) || coalesce(p_nr::text, '') || chr(1) || coalesce(p_signal, '') || chr(1)
                                   || (p_ablauf is null)::text || (p_nr is null)::text || (p_signal is null)::text);
  v_k text := 'josan.nmsf_' || left(v_s, 2);   -- SRV2 1223 : 256 cases au lieu d'un réglage par sujet (chaque sortie de fonction reparcourt tous les réglages de la transaction)
  v_m text := coalesce(current_setting(v_k, true), '');
  v_p int;
  v_r text;
begin
  if split_part(v_m, chr(2), 1) = v_stempel then
    v_p := strpos(v_m, chr(2) || v_s || '=');
    if v_p > 0 then return nullif(split_part(substr(v_m, v_p + 34), chr(2), 1), chr(3)); end if;
  end if;
  -- C2-VITESSE-SERVEUR 1222 : la clé lue UNE fois par instruction, même empreinte v_stempel (relue dès que la transaction écrit app_config)
  if split_part(coalesce(current_setting('josan.nms_wort_1222', true), ''), chr(2), 1) is distinct from v_stempel then
    perform set_config('josan.nms_wort_1222', v_stempel || chr(2) || public.perf_netz_schutz_wort_1222_an()::text, true);
  end if;
  if split_part(current_setting('josan.nms_wort_1222', true), chr(2), 2) = 'true' then v_r := public.schutz_urteil_kern_1222(p_ablauf, p_nr, p_signal); else   -- C2-VITESSE-SERVEUR 1222
  v_r := public.schutz_urteil_kern_1214(p_ablauf, p_nr, p_signal);
  end if;   -- C2-VITESSE-SERVEUR 1222
  v_m := coalesce(current_setting(v_k, true), '');   -- SRV2 1223 : relue, le verdict a pu en juger un autre et remplir la même case
  perform set_config(v_k, case when split_part(v_m, chr(2), 1) = v_stempel then v_m else v_stempel end || chr(2) || v_s || '=' || coalesce(v_r, chr(3)), true);
  return v_r;
end;
$function$$srv2neu$;
end
$srv2$;
