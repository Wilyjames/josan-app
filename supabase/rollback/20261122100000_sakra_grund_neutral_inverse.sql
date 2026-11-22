-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261122100000_sakra_grund_neutral.sql — M8, 22.11.2026
-- JAMAIS posé par M8 : versé dans la branche seulement. À jouer UNIQUEMENT si 20261122100000 a été posée et qu'on
--   veut le retour complet (le retour immédiat reste la clé sakra:grund_neutral_1122 retirée de read_from).
-- La greffe à l'envers : les trois retouches de 20261122100000 retirées de app_state_ma_wkarte_sicht(text, jsonb,
--   text, text, boolean), mêmes ancres, chacune comptée (≠ 1 → exception, rien n'est changé) ; marqueur
--   « 20261122100000 sgn » absent → NOTICE, rien. La fonction revient à sa définition d'avant (après 20261122080000 :
--   md5(pg_get_functiondef) identique, banc ⑧). Les ancres de n°81 ne sont pas touchées : l'inverse de n°81 reste
--   jouable avant ou après celui-ci.
-- « create or replace » (par execute) garde l'OID et l'ACL ; le revoke repose les droits d'origine à l'identique.
-- Preuve : src/__tests__/sakra-grund-neutral-1122/sakra-grund-neutral-pglite.test.js (⑧ : md5 et ACL = AVANT).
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
  v_team jsonb;$a1$;
  v_neu1 constant text := $n1$
  v_grund_neutral boolean := false;   -- 20261122100000 sgn (22.11.2026) : read_from["sakra:grund_neutral_1122"] = "an" → grundId du collègue = « abwesend »
  v_team jsonb;$n1$;
  -- ② la lecture de l'interrupteur, dans la SEULE branche équipe
  v_alt2 constant text := $a2$
  select coalesce(jsonb_object_agg(w.tag || '|' || t.nk, t.pfs), '{}'::jsonb) into v_team$a2$;
  v_neu2 constant text := $n2$
  -- 20261122100000 (22.11.2026) : l'interrupteur du motif neutre, lu une fois, dans la seule branche équipe. Absente / autre valeur que « an » : AUS.
  v_grund_neutral := coalesce((select c.value ->> 'sakra:grund_neutral_1122' from public.app_config c where c.key = 'read_from'), '') = 'an';
  select coalesce(jsonb_object_agg(w.tag || '|' || t.nk, t.pfs), '{}'::jsonb) into v_team$n2$;
  -- ③ la source des Schichten du collègue
  v_alt3 constant text := $a3$from jsonb_each(x.v -> 'schichten') s(k, v)$a3$;
  v_neu3 constant text := $n3$from (select s0.k,
                                       -- 20261122100000 (22.11.2026) : sous AN, le motif d'un constat du collègue devient « abwesend » ; AUS : la Schicht telle quelle.
                                       case when v_grund_neutral and jsonb_typeof(s0.v) = 'object' and coalesce(s0.v ->> 'grundId', '') <> ''
                                            then s0.v || '{"grundId": "abwesend"}'::jsonb else s0.v end
                                  from jsonb_each(x.v -> 'schichten') s0(k, v)) s(k, v)$n3$;
begin
  if v_oid is null then raise notice '20261122100000 : % absente — rien', v_f; return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('20261122100000 sgn' in v_def) = 0 then raise notice '20261122100000 inverse : greffe absente — rien'; return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_neu1, ''))) / length(v_neu1);
  if v_n <> 1 then raise exception '20261122100000 inverse : ancre ① trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_neu2, ''))) / length(v_neu2);
  if v_n <> 1 then raise exception '20261122100000 inverse : ancre ② trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_neu3, ''))) / length(v_neu3);
  if v_n <> 1 then raise exception '20261122100000 inverse : ancre ③ trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  execute replace(replace(replace(v_def, v_neu3, v_alt3), v_neu2, v_alt2), v_neu1, v_alt1);
  execute format('revoke all on function %s from public, anon, authenticated', v_oid);
end
$do$;
