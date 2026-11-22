-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261122110000_g10_eventlog_kv_maske.sql — G10-KV (M8, 22.11.2026)
-- JAMAIS posé par M8 : versé dans la branche seulement. À jouer UNIQUEMENT si 20261122110000 a été posée et qu'on
--   veut le retour complet (le retour immédiat reste la clé verlauf:lohn_verdeckt_kv_1122 retirée de read_from).
-- La greffe à l'envers : la branche de 20261122110000 retirée de app_state_lesbar(text), même ancre, comptée
--   (≠ 1 → exception, rien n'est changé) ; marqueur « 20261122110000 g10kv » absent → NOTICE, app_state_lesbar
--   inchangée. Puis, dans le même bloc, la fonction neuve verlauf_kv_fix_verdeckt_1122(text) retirée (plus personne
--   ne l'appelle ; jamais avant la greffe ôtée). En prod, app_state_lesbar revient
--   à sa définition PROD (1b24a72e31), à l'octet : au PGlite md5(pg_get_functiondef) = af411fa0e2b80d4e9eb7d78acd64a297.
-- « create or replace » (par execute) garde l'OID et l'ACL de app_state_lesbar : aucun grant ni revoke.
-- Preuve : src/__tests__/g10-eventlog-kv-1122/g10-eventlog-kv-maske-pglite.test.js (⑧ : md5 et droits = AVANT).
-- Aucune donnée, aucune table, aucun déclencheur touché. La clé read_from n'est pas touchée.
-- =============================================================================
do $do$
declare
  v_f   constant text := 'public.app_state_lesbar(text)';
  v_oid regprocedure := to_regprocedure(v_f);
  v_def text;
  v_n   int;
  v_alt constant text := $a$              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')$a$;
  v_neu constant text := $n$              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              when /* 20261122110000 g10kv */ starts_with(p_key, 'state:eventlog') and public.verlauf_kv_fix_verdeckt_1122(p_key)
                   then false   -- read_from["verlauf:lohn_verdeckt_kv_1122"] = "an" : tranche du journal qui porte un Fixgehalt, lecteur sans lohn.betraege_lesen$n$;
begin
  if v_oid is null then raise notice '20261122110000 inverse : % absente — rien', v_f; return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('20261122110000 g10kv' in v_def) = 0 then
    raise notice '20261122110000 inverse : greffe absente — app_state_lesbar inchangée';
    drop function if exists public.verlauf_kv_fix_verdeckt_1122(text);
    return;
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_neu, ''))) / length(v_neu);
  if v_n <> 1 then raise exception '20261122110000 inverse : ancre trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  execute replace(v_def, v_neu, v_alt);
  -- la fonction neuve, APRÈS la greffe retirée et dans le même bloc : jamais une app_state_lesbar qui appelle une absente
  drop function if exists public.verlauf_kv_fix_verdeckt_1122(text);
end
$do$;
