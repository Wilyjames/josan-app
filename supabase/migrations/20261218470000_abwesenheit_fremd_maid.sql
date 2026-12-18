-- =============================================================================
-- 20261218470000 · ROUGES 1218 — « abwesenheit maId » : la règle eigen de state:antraege juge par la FICHE
-- quand la ligne en porte une. SOUS AN seulement (read_from["fix:abwesenheit_fremd_maid_1218"]).
-- =============================================================================
-- CONSTAT : la schreibregel MA de state:antraege est {"form":"liste","eigen":"name:name"} (20261027035900).
--   app_state_ma_eintrag_eigen, art 'name', compare le NOM de la ligne à celui de la session : deux fiches au
--   même nom réécrivent l'une la ligne de l'autre (le geste (d) « Änderung » de 20261113432320 compris). Le
--   client garde déjà par la fiche le retrait (w12c) ; l'Änderung, par la même clé que ce fichier.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune règle ; aucune fonction neuve ; aucun droit) :
--   UNE GREFFE de app_state_ma_eintrag_eigen(jsonb, jsonb, text, text, jsonb), juste après
--   « if v_p = 'nie' or jsonb_typeof(p_e) is distinct from 'object' then return false; end if; » :
--   si le mot est EXACTEMENT 'name:name', que le contexte est la clé 'state:antraege', que la ligne porte un
--   « maId » non vide ET que la clé est « an » : si p_id (la maId de app_state_ma_akte) est inconnue ou DIFFÉRENTE
--   de ce maId, la ligne n'est pas à soi (false). Dans tous les autres cas (même maId, AUS, autre clé de stockage,
--   autre mot, ligne sans maId) : le corps continue octet pour octet comme avant — par le nom. La greffe ne fait
--   que REFUSER : elle n'ouvre aucune ligne que le nom refusait.
--   De la ligne, seul « maId » est lu (la clé d'appartenance) : ni motif, ni Vorschuss, ni montant.
--   Motif compté ; ≠ 1 → exception ; fonction absente → NOTICE ; marqueur « 470000 ABW-MAID ». Les droits de la
--   fonction sont reposés à l'identique après la greffe (fermée : ni public, ni anon, ni authenticated).
-- INTERRUPTEUR : app_config.read_from["fix:abwesenheit_fremd_maid_1218"] = "an" (le même que le client,
--   src/modules/abwesenheit/aenderungMaId.js). AUS = le jugement d'aujourd'hui.
-- ROLLBACK : immédiat : retirer la clé ; complet : supabase/rollback/20261218470000_abwesenheit_fremd_maid_inverse.sql.
-- BANC : src/modules/abwesenheit/__tests__/fremd-maid-1218-pglite.test.js.
-- =============================================================================
do $do$
declare
  v_f   constant text := 'public.app_state_ma_eintrag_eigen(jsonb,jsonb,text,text,jsonb)';
  v_oid regprocedure := to_regprocedure(v_f);
  v_def text;
  v_alt text := $a$  if v_p = 'nie' or jsonb_typeof(p_e) is distinct from 'object' then return false; end if;
$a$;
  v_neu text := $n$  if v_p = 'nie' or jsonb_typeof(p_e) is distinct from 'object' then return false; end if;
  -- 470000 ABW-MAID (18.12.2026) : sous read_from["fix:abwesenheit_fremd_maid_1218"] = "an", une ligne de state:antraege qui porte le maId d'une AUTRE fiche n'est pas à soi ; sinon, le chemin d'avant (le nom) — la greffe ne fait que refuser
  if v_p = 'name:name' and p_ctx ->> 'key' = 'state:antraege' and btrim(coalesce(p_e ->> 'maId', '')) <> ''
     and coalesce((select c.value ->> 'fix:abwesenheit_fremd_maid_1218' from public.app_config c where c.key = 'read_from'), '') = 'an'
     and (p_id is null or btrim(p_id) = '' or btrim(p_e ->> 'maId') <> btrim(p_id)) then
    return false;
  end if;
$n$;
  v_n int;
begin
  if v_oid is null then raise notice '470000 : % absente — rien', v_f; return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('470000 ABW-MAID' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise exception '470000 : motif d''ancrage trouvé % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
  execute format('revoke all on function %s from public, anon, authenticated', v_oid);
end
$do$;
