-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261122080000_n81_sakra_conf2_filtre.sql — n°81 (M8, 22.11.2026)
-- JAMAIS posé par M8 : versé dans la branche seulement. À jouer UNIQUEMENT si 20261122080000 a été posée et qu'on
--   veut le retour complet (le retour immédiat reste la clé sakra:conf2_team_projektion_1122 retirée de read_from).
-- La greffe à l'envers : les trois retouches de 20261122080000 retirées de app_state_ma_wkarte_sicht(text, jsonb,
--   text, text, boolean), mêmes ancres, chacune comptée (≠ 1 → exception, rien n'est changé) ; marqueur
--   « 20261122080000 n81 » absent → NOTICE, rien. En prod, la fonction revient à sa définition PROD (3208db2310),
--   à l'octet : md5(pg_get_functiondef) = f8a6b9133aa196dd42afce146b69d6b7.
-- « create or replace » (par execute) garde l'OID et l'ACL ; le revoke repose les droits d'origine à l'identique.
-- Preuve : src/__tests__/n81-sakra-conf2-1122/n81-sakra-conf2-projektion-pglite.test.js (⑧ : md5 et ACL = AVANT).
-- Aucune donnée, aucune table, aucun déclencheur touché. La clé read_from n'est pas touchée (sans la greffe, plus
--   personne ne la lit).
-- =============================================================================
do $do$
declare
  v_f   constant text := 'public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)';
  v_oid regprocedure := to_regprocedure(v_f);
  v_def text;
  v_n   int;
  -- ① la déclaration
  v_alt1 constant text := $a1$
begin
$a1$;
  v_neu1 constant text := $n1$
  v_proj boolean := false;   -- 20261122080000 n81 (22.11.2026) : read_from["sakra:conf2_team_projektion_1122"] = "an" → Schicht du collègue réduite aux champs lus
begin
$n1$;
  -- ② la lecture de l'interrupteur, dans la SEULE branche équipe
  v_alt2 constant text := $a2$  v_tags := array(select distinct split_part(k, '_', 1) from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1);$a2$;
  v_neu2 constant text := $n2$  -- n°81 (22.11.2026) : l'interrupteur, lu une fois, dans la seule branche équipe. Absente / autre valeur que « an » : AUS, le corps d'avant.
  v_proj := coalesce((select c.value ->> 'sakra:conf2_team_projektion_1122' from public.app_config c where c.key = 'read_from'), '') = 'an';
  v_tags := array(select distinct split_part(k, '_', 1) from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1);$n2$;
  -- ③ la Schicht du collègue
  v_alt3 constant text := $a3$jsonb_build_object('schichten', jsonb_object_agg(s.k, s.v)) end$a3$;
  v_neu3 constant text := $n3$jsonb_build_object('schichten', jsonb_object_agg(s.k,
                                           -- n°81 (22.11.2026) : sous AN, la Schicht du collègue ne garde que les champs que le Sakra lit
                                           -- (conf2 : projection w1b st, ts, v, snap + aktuelleVersion ; durchfuehrung : st, grundId, maId) ;
                                           -- une valeur qui n'est pas un objet devient {} (fail-closed). AUS : s.v, comme avant.
                                           case when not v_proj then s.v
                                                when jsonb_typeof(s.v) = 'object'
                                                then coalesce((select jsonb_object_agg(f.k, f.v) from jsonb_each(s.v) f(k, v)
                                                                where f.k = any (array['st', 'ts', 'v', 'snap', 'aktuelleVersion', 'grundId', 'maId'])), '{}'::jsonb)
                                                else '{}'::jsonb end)) end$n3$;
begin
  if v_oid is null then raise notice '20261122080000 : % absente — rien', v_f; return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('20261122080000 n81' in v_def) = 0 then raise notice '20261122080000 inverse : greffe absente — rien'; return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_neu1, ''))) / length(v_neu1);
  if v_n <> 1 then raise exception '20261122080000 inverse : ancre ① trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_neu2, ''))) / length(v_neu2);
  if v_n <> 1 then raise exception '20261122080000 inverse : ancre ② trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_neu3, ''))) / length(v_neu3);
  if v_n <> 1 then raise exception '20261122080000 inverse : ancre ③ trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  execute replace(replace(replace(v_def, v_neu3, v_alt3), v_neu2, v_alt2), v_neu1, v_alt1);
  execute format('revoke all on function %s from public, anon, authenticated', v_oid);
end
$do$;
