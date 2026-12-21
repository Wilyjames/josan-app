-- =============================================================================
-- 20261122100000 · M8, nuit du 22.11.2026 (OUI CODER M3, temps) — LE SAKRA NE LIT PLUS LE MOTIF D'ABSENCE DE SES
-- COLLÈGUES (state:durchfuehrung, grundId) : il reçoit « abwesend ». RETRAIT D'ACCÈS : SOUS INTERRUPTEUR AUS.
-- S'empile sur 20261122080000 (n°81) ; textuellement indépendant d'elle (aucune ancre de n°81 n'est touchée : ses
--   deux sens, migration et inverse, restent jouables avec ou sans ce fichier).
-- NOTE (M3 0mwg) : l'en-tête de 20261122080000 (n°81, l.48) cite encore src/__tests__/n81-sakra-conf2-1122/ ; ces bancs
--   vivent désormais dans src/__tests__/sakra-conf2-1122/ (renommage, reprise CTRL vsbl). Le fichier de n°81 n'est pas
--   retouché : sa tête 8c86a09301 est relue et son md5 de pose relevé ; la correction est consignée ici.
-- =============================================================================
-- CONSTAT (PGlite, monde de toutes les migrations de la branche) : app_state_ma_wkarte_sicht, branche équipe
--   (p_team = true, projecteur « wkarte_team » : state:conf2 ET state:durchfuehrung), rend au Sakra, pour chaque
--   Schicht d'un collègue de SA Schicht (Block + Tag), le grundId réel du constat (« krank », « nicht_erschienen »…),
--   clé n°81 AUS comme AN (n°81 garde grundId dans sa liste). L'écran du Sakra l'affiche : zeitbefund/adapter.js
--   l.270 → zeiterfassung.js l.250 → Zeiterfassung.jsx l.1278 (durchfuehrungLesen : « Nicht durchgeführt — Krank
--   gemeldet ») et l.1286 (choix du Grund). Un motif de santé d'un collègue n'est pas l'affaire du Sakra.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune table ; aucun déclencheur ; aucun droit neuf) :
--   UNE GREFFE de app_state_ma_wkarte_sicht(text, jsonb, text, text, boolean) sur la définition EN PLACE (après
--   20261122080000), comme n°81 / 433730 / 433735 : chaque ancre est comptée (≠ 1 → exception, rien n'est changé),
--   fonction absente → NOTICE, marqueur « 20261122100000 sgn » (rejouable). Trois retouches :
--   ① v_grund_neutral (déclaré false), avant « v_team jsonb; » ;
--   ② dans la SEULE branche équipe, v_grund_neutral lu dans read_from, avant le calcul de v_team ;
--   ③ la source des Schichten du collègue (jsonb_each(x.v -> 'schichten')) : AUS → la Schicht telle quelle
--      (la sortie d'avant, octet pour octet) ; AN → une Schicht objet dont grundId est une chaîne non vide reçoit
--      grundId = « abwesend » ; le reste de la Schicht passe ensuite par n°81 comme avant (grundId est dans sa
--      liste : « abwesend » survit à la projection). grundId vide (constat durchgefuehrt) ou absent (conf2) : intact.
--   Ses propres entrées (« la sienne », le chemin « <tag>_<maId> » de 433735), la branche non-équipe (le MA lui-même,
--   state:conf, state:wa), la ligne entière (Dispo, Verwaltung, service) : inchangées — ils voient le vrai motif.
--   Signature, STABLE, SECURITY DEFINER, search_path ('public', 'pg_temp'), propriétaire, ACL (aucun EXECUTE pour
--   public, anon, authenticated) : inchangés ; le revoke de fin repose l'état d'avant.
-- « abwesend » : PAS un des six AUSFALL_GRUENDE (durchfuehrung/logic.js) — aucun écran ne peut l'ÉCRIRE
--   (ausfallGrundFehler : « Unbekannter Grund ») ; l'écran du Sakra sait l'AFFICHER (sakraRolleKnoepfe.js
--   GRUND_NEUTRAL : « Nicht durchgeführt — Abwesend »). Aucun montant, aucune paie.
-- ÉCRITURE : app_state_eigen_schreiben compare la valeur rendue à la part RECALCULÉE ; une Schicht de collègue
--   renvoyée telle que reçue (« abwesend ») est identique à la part → rien n'est écrit sur elle, le vrai grundId
--   reste dans la ligne (banc ⑤).
-- INTERRUPTEUR : app_config.read_from["sakra:grund_neutral_1122"] = "an". Absente (aujourd'hui) ou toute autre
--   valeur : AUS. Fiche : docs/schalter/sakra-grund-neutral-1122.md ; ETAT-CIBLE.json.
-- ALLUMAGE : staging d'abord ; poser ce fichier (après 20261122080000), PUIS
--   update public.app_config set value = value || '{"sakra:grund_neutral_1122":"an"}'::jsonb where key = 'read_from';
-- ROLLBACK : immédiat : update public.app_config set value = value - 'sakra:grund_neutral_1122' where key = 'read_from';
--   complet : supabase/rollback/20261122100000_sakra_grund_neutral_inverse.sql (la greffe à l'envers).
-- BANCS : src/__tests__/sakra-grund-neutral-1122/ (PGlite : AUS = aujourd'hui, AN = motif neutre pour le collègue
--   seul, MA et Dispo témoins, écriture, droits, inverse ; client : l'écran du Sakra affiche « Abwesend »).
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
  if position('20261122100000 sgn' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt1, ''))) / length(v_alt1);
  if v_n <> 1 then raise exception '20261122100000 : ancre ① trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt2, ''))) / length(v_alt2);
  if v_n <> 1 then raise exception '20261122100000 : ancre ② trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt3, ''))) / length(v_alt3);
  if v_n <> 1 then raise exception '20261122100000 : ancre ③ trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  execute replace(replace(replace(v_def, v_alt1, v_neu1), v_alt2, v_neu2), v_alt3, v_neu3);
  execute format('revoke all on function %s from public, anon, authenticated', v_oid);
end
$do$;
