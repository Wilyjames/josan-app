-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261122190000_sakra_ist_projektion.sql (M3.smart, 22.11.2026)
-- JAMAIS posé par son auteur. À jouer UNIQUEMENT si 20261122190000 a été posée et qu'on veut le retour complet
--   (le retour immédiat reste la clé sakra:ist_projektion_1122 retirée de read_from).
-- La greffe à l'envers : les trois retouches retirées de app_state_ma_ist_sicht(text, jsonb, text, text), mêmes
--   ancres, chacune comptée (≠ 1 → exception, rien n'est changé) ; marqueur absent → NOTICE, rien. La fonction
--   revient à sa définition d'avant, à l'octet (md5 épinglé par le banc). « create or replace » (par execute) garde
--   l'OID ; le revoke repose les droits d'origine. Aucune donnée, aucune table, aucun déclencheur touché.
-- =============================================================================
do $do$
declare
  v_f   constant text := 'public.app_state_ma_ist_sicht(text,jsonb,text,text)';
  v_oid regprocedure := to_regprocedure(v_f);
  v_def text;
  v_n   int;
  -- ① la déclaration
  v_alt1 constant text := $a1$
begin
$a1$;
  v_neu1 constant text := $n1$
  v_proj boolean := false;   -- 20261122190000 sakra-ist (22.11.2026) : read_from["sakra:ist_projektion_1122"] = "an" → l'Ist d'un collègue de la Schicht du Sakra réduite aux champs lus
begin
$n1$;
  -- ② la lecture de l'interrupteur
  v_alt2 constant text := $a2$  v_tags := array(select distinct split_part(k, '_', 1) from jsonb_object_keys(p_wert) k where split_part(k, '_', 4) <> '');$a2$;
  v_neu2 constant text := $n2$  -- 22.11.2026 : l'interrupteur, lu une fois. Absente / autre valeur que « an » : AUS, le corps d'avant.
  v_proj := coalesce((select c.value ->> 'sakra:ist_projektion_1122' from public.app_config c where c.key = 'read_from'), '') = 'an';
  v_tags := array(select distinct split_part(k, '_', 1) from jsonb_object_keys(p_wert) k where split_part(k, '_', 4) <> '');$n2$;
  -- ③ l'entrée rendue
  v_alt3 constant text := $a3$    select jsonb_object_agg(x.k, x.v)
      from jsonb_each(p_wert) x(k, v)$a3$;
  v_neu3 constant text := $n3$    select jsonb_object_agg(x.k,
             -- 22.11.2026 (sakra:ist_projektion_1122) : AUS → x.v, comme avant. AN → SES entrées (à sa maId, ou sa cellule
             -- sans maId d'un autre) entières ; l'entrée d'un COLLÈGUE (reçue par la seule branche Sakra) ne garde que ce
             -- que l'écran du Sakra lit pour saisir et contrôler sa Schicht : von, bis, pause, plan, st, maId, name, zugeordnet,
             -- ts (« name » : istGehoertZu, adapter.js — sans lui un vieux relevé sans maId serait rendu au nouvel occupant, L25) ; « geprueft » réduit à { am } (la case reste « geprüft », sans le nom ni le rôle de qui a contrôlé) ;
             -- « meldung » réduite à { von, bis, ts } (sans « wer »). Tout autre champ tombe ; une entrée qui n'est pas
             -- un objet devient null (fail-closed).
             case when not v_proj
                    or (p_id is not null and nullif(btrim(x.v ->> 'maId'), '') = p_id)
                    or (v_eigen ? x.k and coalesce(nullif(btrim(x.v ->> 'maId'), ''), p_id, '') = coalesce(p_id, ''))
                  then x.v
                  when jsonb_typeof(x.v) = 'object'
                  then coalesce((select jsonb_object_agg(f.k,
                                   case f.k when 'geprueft' then coalesce((select jsonb_object_agg(g.k, g.v) from jsonb_each(f.v) g(k, v) where g.k = 'am'), '{}'::jsonb)
                                            when 'meldung'  then coalesce((select jsonb_object_agg(g.k, g.v) from jsonb_each(f.v) g(k, v) where g.k = any (array['von', 'bis', 'ts'])), '{}'::jsonb)
                                            else f.v end)
                                   from jsonb_each(x.v) f(k, v)
                                  where f.k = any (array['von', 'bis', 'pause', 'plan', 'st', 'maId', 'name', 'zugeordnet', 'ts', 'geprueft', 'meldung'])
                                    and not (f.k in ('geprueft', 'meldung') and jsonb_typeof(f.v) <> 'object')), '{}'::jsonb)
                  else 'null'::jsonb end)
      from jsonb_each(p_wert) x(k, v)$n3$;
begin
  if v_oid is null then raise notice '20261122190000 inverse : % absente — rien', v_f; return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('20261122190000 sakra-ist' in v_def) = 0 then raise notice '20261122190000 inverse : greffe absente — rien'; return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_neu1, ''))) / length(v_neu1);
  if v_n <> 1 then raise exception '20261122190000 inverse : ancre ① trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_neu2, ''))) / length(v_neu2);
  if v_n <> 1 then raise exception '20261122190000 inverse : ancre ② trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_neu3, ''))) / length(v_neu3);
  if v_n <> 1 then raise exception '20261122190000 inverse : ancre ③ trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  execute replace(replace(replace(v_def, v_neu3, v_alt3), v_neu2, v_alt2), v_neu1, v_alt1);
  execute format('revoke all on function %s from public, anon, authenticated', v_oid);
end
$do$;
