-- =============================================================================
-- 20261122190000 · PROTECTION DES DONNÉES (M3.smart, 22.11.2026 ; OUI CODER M3, constat n°585) — LE SAKRA NE REÇOIT
-- PLUS L'ENTRÉE IST ENTIÈRE DE SES COLLÈGUES (state:ist). RETRAIT D'ACCÈS : SOUS INTERRUPTEUR AUS.
-- JAMAIS exécutée par son auteur : fichier neuf, à poser par la chaîne (staging d'abord).
-- =============================================================================
-- CONSTAT (banc PGlite src/__tests__/m3-constat-585-sakra, toutes les migrations de fd93c08627) : app_state_ma_ist_sicht
--   (20261106120000 l.285-320), branche Sakra, rend pour chaque case d'un collègue de SA Schicht (Block + Tag) la
--   valeur ENTIÈRE : von, bis, pause, plan, st, maId, ts, geprueft { von|wer, rolle, am }, meldung { von, bis, wer, ts }.
--   Le Sakra apprend QUI (Lohn-Manager, nom et rôle) a contrôlé l'heure d'un collègue et QUI l'a saisie.
-- CE QUE LE SAKRA LIT VRAIMENT de ces cases (EXT-20, 20261030260000 : il écrit les Ist de sa Schicht) :
--   · von, bis, pause ........ zeitbefund/repository.js istSetzen l.497 (la case attendue), Zeiterfassung.jsx (plage) ;
--   · plan, st, ts ........... adapter.js l.139 / l.554 (Soll net, abgleich, horodatage) ;
--   · maId, zugeordnet ....... repository.js l.498-501 (istMaIdFuer : la personne de la case, sa pose par la RPC) ;
--   · name ................... adapter.js istGehoertZu l.592-597 (zeitbefund:ist_folgt_person, AN en prod) : un relevé SANS maId
--                              n'est rendu qu'à la personne de ce nom (MaPlan saveIst l'écrit) ; le Sakra voit ce nom au plan ;
--   · geprueft (OBJET ?) ..... maRecht.js istGeprueft l.55 : seule l'EXISTENCE de l'objet est lue (case en lecture
--                              seule pour le Mitarbeiter, puce « ✓ geprüft ») — jamais von / rolle / wer ;
--   · meldung.von / .bis ..... Zeiterfassung.jsx l.1120 (« Ist (Sakra/Team) », colonne cachée dans la vue Sakra,
--                              puce « korrigiert ») — jamais meldung.wer.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune table ; aucun déclencheur ; aucun droit neuf) :
--   UNE GREFFE de app_state_ma_ist_sicht(text, jsonb, text, text) sur la définition EN PLACE (md5 de
--   pg_get_functiondef avant / après : fiche docs/schalter/sakra-ist-projektion-1122.md, épinglés par le banc).
--   Greffe et non copie (modèle 20261122080000 n°81) : chaque ancre est comptée (≠ 1 → exception, rien n'est changé),
--   fonction absente → NOTICE, marqueur « 20261122190000 sakra-ist » (rejouable). Trois retouches :
--   ① v_proj (déclaré false) ; ② v_proj lu dans read_from ; ③ l'entrée rendue : AUS → x.v (la sortie d'avant, à
--   l'octet) ; AN → SES entrées entières, celle d'un collègue réduite à la liste ci-dessus (geprueft → { am },
--   meldung → { von, bis, ts }), null pour une entrée qui n'est pas un objet (fail-closed).
--   QUI REÇOIT QUOI ne change pas (le WHERE n'est pas touché) : le Mitarbeiter garde SES Ist entières ; le Sakra
--   garde toutes les cases de sa Schicht — seuls des CHAMPS de celles des collègues tombent.
--   Signature, STABLE, SECURITY DEFINER, search_path, propriétaire, ACL : inchangés ; le revoke repose l'état d'avant.
-- ÉCRITURE (EXT-20) : app_state_eigen_schreiben fond la part rendue par app_state_ma_einblenden, CHAMP PAR CHAMP :
--   une case de collègue renvoyée telle que reçue (projetée) est identique à la part → la valeur ENTIÈRE reste ;
--   une case que le Sakra réécrit : ses champs sont posés, comme aujourd'hui (banc ④ : geprueft.von et meldung.wer
--   des cases non touchées restent en base). trg_15z (case geprüft en lecture seule pour le compte MA) : inchangé.
-- INTERRUPTEUR : app_config.read_from["sakra:ist_projektion_1122"] = "an". Absente (aujourd'hui) ou autre : AUS.
-- ALLUMAGE : staging d'abord ; poser ce fichier, PUIS
--   update public.app_config set value = value || '{"sakra:ist_projektion_1122":"an"}'::jsonb where key = 'read_from';
-- ROLLBACK : immédiat : update public.app_config set value = value - 'sakra:ist_projektion_1122' where key = 'read_from';
--   (ATTENTION, fiche § Rückweg : un poste Sakra qui garde en cache une part PROJETÉE doit relire avant d'écrire) ;
--   complet : supabase/rollback/20261122190000_sakra_ist_projektion_inverse.sql (la greffe à l'envers, md5 d'avant).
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
  if v_oid is null then raise notice '20261122190000 : % absente — rien', v_f; return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('20261122190000 sakra-ist' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt1, ''))) / length(v_alt1);
  if v_n <> 1 then raise exception '20261122190000 : ancre ① trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt2, ''))) / length(v_alt2);
  if v_n <> 1 then raise exception '20261122190000 : ancre ② trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt3, ''))) / length(v_alt3);
  if v_n <> 1 then raise exception '20261122190000 : ancre ③ trouvée % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  execute replace(replace(replace(v_def, v_alt1, v_neu1), v_alt2, v_neu2), v_alt3, v_neu3);
  execute format('revoke all on function %s from public, anon, authenticated', v_oid);
end
$do$;
