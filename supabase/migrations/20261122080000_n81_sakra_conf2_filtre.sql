-- =============================================================================
-- 20261122080000 · n°81 (M8, nuit du 22.11.2026 ; OUI CODER M3, priorité 1) — LE SAKRA NE REÇOIT PLUS LA SCHICHT
-- ENTIÈRE DE SES COLLÈGUES (state:conf2, state:durchfuehrung). RETRAIT D'ACCÈS : SOUS INTERRUPTEUR AUS.
-- =============================================================================
-- CONSTAT (PGlite, monde de toutes les migrations de la prod 3208db2310) : app_state_ma_wkarte_sicht, branche
--   équipe (p_team = true, projecteur « wkarte_team » de app_state_eigen_spec : state:conf2 ET state:durchfuehrung,
--   20261106120000), rend au Sakra, pour chaque Schicht d'un collègue de SA Schicht (Block + Tag), la valeur ENTIÈRE
--   (jsonb_object_agg(s.k, s.v)) : en conf2 grund, notiz, stellvertretend, erfasst_von, quelle,
--   ablehnung_korrigiert… ; en durchfuehrung notiz, akteur, zugeordnetVon, zugeordnetAm. La projection voulue
--   (W1-b, 30.10.2026) n'était que {st, ts, v, snap}.
-- CE QUE LE SAKRA LIT VRAIMENT de ces Schichten (grep des lecteurs, client de la prod) :
--   conf2  · st, ts, v, snap ...... src/lib/woche.js torBestaetigt (l.158-184 : la porte, weekEinsaetze → la liste
--                                    « Team melden (Sakra) » de MaPlan.jsx et la Zeiterfassung « mein Team ») ;
--          · aktuelleVersion ...... src/lib/woche.js l.184 (sous AUS lohn:bestaetigt_ein_richter ; aucun producteur
--                                    aujourd'hui : gardé pour que la porte du Sakra juge comme celle de la Dispo) ;
--          (quelle, grund : copiés par zeitbefund/adapter.js l.225-227 dans zb.versprechen, que NUL écran ne lit —
--           grep « versprechen » : adapter.js, zeiterfassung.js l.239 (recopie), logic.js l.307 (null) ; RETIRÉS.)
--   durchfuehrung · st ........... src/lib/woche.js durchfuehrungStatus (l.53) ; zeitbefund/adapter.js l.270 ;
--          · grundId ............. zeitbefund/adapter.js l.270 → zeiterfassung.js l.250 → Zeiterfassung.jsx
--                                    l.1278 (durchfuehrungLesen) et l.1286 (choix du Grund) : l'écran du Sakra
--                                    l'affiche aujourd'hui ;
--          · maId ................ zeitbefund/adapter.js l.272/275 (person.maId de la ligne) ;
--          (ts, notiz, akteur : copiés par adapter.js l.271-272, jamais repris par zeilenAus ; ts reste parce que
--           la liste est commune à conf2 et durchfuehrung — un horodatage, rien d'autre.)
--   La fonction ne connaît pas la clé (p_praefix = '' ou 'demo:') : UNE liste, l'union des deux :
--     st, ts, v, snap, aktuelleVersion, grundId, maId. conf2 n'a ni grundId ni maId par Schicht ; durchfuehrung
--     n'a ni v ni snap : aucun champ d'une clé n'ouvre l'autre.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune table ; aucun déclencheur ; aucun droit neuf) :
--   UNE GREFFE de app_state_ma_wkarte_sicht(text, jsonb, text, text, boolean), sur la définition EN PLACE — en prod,
--   la définition prod (pg_get_functiondef après toutes les migrations de 3208db2310, md5 f8a6b9133aa196dd42afce146b69d6b7 ;
--   20261122060000 ne la touche pas). Greffe et non copie, comme 433730 / 433735 : une copie du corps effacerait en
--   silence le geste d'un autre lot sur la même fonction (B1 TOUR 2) ; chaque ancre est comptée (≠ 1 → exception,
--   rien n'est changé), fonction absente → NOTICE, marqueur « 20261122080000 n81 » (rejouable). Trois retouches :
--   ① v_proj (déclaré false) ; ② dans la SEULE branche équipe, v_proj lu dans read_from ;
--   ③ la Schicht du collègue : AUS → s.v (le corps d'avant, octet pour octet dans sa sortie) ;
--      AN → les sept champs ci-dessus, et {} pour une valeur qui n'est pas un objet (fail-closed).
--   Ses propres entrées, la branche non-équipe (conf, wa), les greffes 433730 / 433735 (marqueurs gardés, une fois
--   chacun) : inchangées. Signature, STABLE, SECURITY DEFINER, search_path ('public', 'pg_temp'), propriétaire,
--   ACL (aucun EXECUTE pour public, anon, authenticated) : inchangés ; le revoke de fin repose l'état d'avant.
-- ÉCRITURE : app_state_eigen_schreiben compare la valeur rendue à la part RECALCULÉE ; une Schicht de collègue
--   renvoyée telle que reçue est identique à la part → rien n'est écrit sur elle, sa valeur entière reste (banc ⑤).
-- INTERRUPTEUR : app_config.read_from["sakra:conf2_team_projektion_1122"] = "an". Absente (aujourd'hui) ou toute
--   autre valeur : AUS. Fiche : docs/schalter/sakra-conf2-team-projektion-1122.md ; ETAT-CIBLE.json.
-- ALLUMAGE : staging d'abord ; poser ce fichier, PUIS
--   update public.app_config set value = value || '{"sakra:conf2_team_projektion_1122":"an"}'::jsonb where key = 'read_from';
-- ROLLBACK : immédiat : update public.app_config set value = value - 'sakra:conf2_team_projektion_1122' where key = 'read_from';
--   complet : supabase/rollback/20261122080000_n81_sakra_conf2_filtre_inverse.sql (la greffe à l'envers ; en prod : la définition prod, à l'octet).
-- BANCS : src/__tests__/n81-sakra-conf2-1122/ (PGlite : AUS = aujourd'hui, AN = champs filtrés, écriture, inverse,
--   droits ; client : Präsenz et Zeiterfassung du Sakra identiques AUS / AN).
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
  if position('20261122080000 n81' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt1, ''))) / length(v_alt1);
  if v_n <> 1 then raise exception '20261122080000 : ancre ① trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt2, ''))) / length(v_alt2);
  if v_n <> 1 then raise exception '20261122080000 : ancre ② trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt3, ''))) / length(v_alt3);
  if v_n <> 1 then raise exception '20261122080000 : ancre ③ trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  execute replace(replace(replace(v_def, v_alt1, v_neu1), v_alt2, v_neu2), v_alt3, v_neu3);
  execute format('revoke all on function %s from public, anon, authenticated', v_oid);
end
$do$;
