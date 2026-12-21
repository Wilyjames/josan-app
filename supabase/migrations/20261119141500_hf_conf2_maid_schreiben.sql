-- =============================================================================
-- 20261119141500 · HOTFIX 19.11.2026 (M6) — cartes conf / conf2 : le Mitarbeiter ÉCRIT son entrée
-- « <tag>_<maId> ». SOUS AN seulement (ma:homonym_kein_namensrueckfall, la clé de 433730 / 433735).
-- =============================================================================
-- CONSTAT (prod, 19.11.2026 13:17Z) : sous AN, le client (homonymSchluessel.js, wKeyNeu) écrit toute entrée
--   NEUVE de semaine sous « <tag>_<maId> ». 433735 a ouvert la LECTURE de ces clés (app_state_ma_wkarte_sicht),
--   jamais l'ÉCRITURE. La règle de state:conf2 et de state:conf (app_state_ma_schreibregel) est
--   {"form":"karte","norm":true,"schluessel":"endet:_{name}"} ; app_state_ma_schluessel_eigen, branche
--   'endet', ne compare le suffixe qu'au NOM. Une clé « <tag>_<maId> » est refusée : 42501 « Keine Berechtigung —
--   das Mitarbeiterkonto ändert nur eigene Einträge (state:conf2: fremder Eintrag <clé> wird nicht verändert) ».
--   Tout Mitarbeiter sans entrée de la semaine ne peut plus répondre. M6 a remis l'interrupteur à « aus »
--   (prod 13:17:00Z, staging) : le client réécrit par le nom, mais les homonymes perdent leur protection.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune règle ; aucune fonction neuve ; aucun droit) :
--   UNE GREFFE de app_state_ma_schluessel_eigen(text, text, text, text, jsonb), juste après
--   « if p_k is null or p_pruef is null then return false; end if; » :
--   si le modèle est EXACTEMENT 'endet:_{name}', que p_id (la maId de app_state_ma_akte) est connue et non vide,
--   que la clé a un tag (premier « _ » après le 1er caractère) et que le suffixe après ce premier « _ » vaut
--   EXACTEMENT p_id, ET que read_from["ma:homonym_kein_namensrueckfall"] = "an" : la clé est à soi (true).
--   Sinon (AUS, autre modèle, autre suffixe) : le corps continue octet pour octet comme avant — le chemin
--   par le nom (« <tag>_<nom> ») reste ouvert sous AN comme sous AUS.
--   Une clé « <tag>_<maId d'un autre> » reste refusée. Le suffixe comparé est celui de la clé NORMALISÉE
--   (norm:true → app_state_ma_karte_norm : minuscules, espaces) : une maId qui porterait une majuscule ne passe
--   pas (refus, jamais une ouverture). Les maId de staging (156) sont toutes en minuscules sans « _ ».
--   Motif compté ; ≠ 1 → exception ; fonction absente → NOTICE ; marqueur « 141500 HF-CONF2 ». Les droits de la
--   fonction sont reposés à l'identique après la greffe (fermée : ni public, ni anon, ni authenticated).
-- PORTÉE : seules les règles en 'endet:_{name}' : state:conf2 et state:conf. state:wa et state:durchfuehrung
--   ({"form":"karte","norm":true}, sans « schluessel ») n'admettent que le Nachzug, par le nom comme par la
--   maId : ce fichier ne les change pas (le banc le vérifie).
-- INTERRUPTEUR : app_config.read_from["ma:homonym_kein_namensrueckfall"] = "an" (celui de 433730 / 433735).
-- ALLUMAGE : poser ce fichier (staging, puis prod), PUIS remettre l'interrupteur à « an ».
-- ROLLBACK : immédiat : update public.app_config set value = jsonb_set(value, '{ma:homonym_kein_namensrueckfall}', '"aus"') where key = 'read_from';
--   complet : rejouer le corps d'avant (pg_get_functiondef de app_state_ma_schluessel_eigen sauvé avant la pose ;
--   md5 du corps d'avant, prod = staging : d203d921afd1d493bc1cacb087303014), puis
--   revoke all on function public.app_state_ma_schluessel_eigen(text,text,text,text,jsonb) from public, anon, authenticated;
-- BANC : src/__tests__/t42-sql/hf-conf2-maid-schreiben-pglite.test.js.
-- =============================================================================
do $do$
declare
  v_f   constant text := 'public.app_state_ma_schluessel_eigen(text,text,text,text,jsonb)';
  v_oid regprocedure := to_regprocedure(v_f);
  v_def text;
  v_alt text := $a$  if p_k is null or p_pruef is null then return false; end if;
$a$;
  v_neu text := $n$  if p_k is null or p_pruef is null then return false; end if;
  -- 141500 HF-CONF2 (19.11.2026) : sous read_from["ma:homonym_kein_namensrueckfall"] = "an", la clé « <tag>_<maId> » est à CETTE personne (règle 'endet:_{name}') ; le reste suit le chemin d'avant
  if p_pruef = 'endet:_{name}' and p_id is not null and btrim(p_id) <> ''
     and strpos(p_k, '_') > 1 and substr(p_k, strpos(p_k, '_') + 1) = p_id
     and coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    return true;
  end if;
$n$;
  v_n int;
begin
  if v_oid is null then raise notice '141500 : % absente — rien', v_f; return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('141500 HF-CONF2' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise exception '141500 : motif d''ancrage trouvé % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
  execute format('revoke all on function %s from public, anon, authenticated', v_oid);
end
$do$;
