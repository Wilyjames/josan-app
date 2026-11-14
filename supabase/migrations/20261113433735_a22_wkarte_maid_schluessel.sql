-- =============================================================================
-- 20261113433735 · A22 bis (A.mig, 14.11.2026, train 42) — cartes conf / conf2 / wa / durchfuehrung : une entrée
-- « <tag>_<maId> » est à CETTE personne. SOUS AUS, même clé que 433730 (ma:homonym_kein_namensrueckfall).
-- OUI de M4 (13:10Z) : même item A22, même train ; client (plan-b, M5) « <tag>_<maId> » pour toute nouvelle
-- entrée, les anciennes « <tag>_<nom> » restent lisibles.
-- =============================================================================
-- CONSTAT : app_state_ma_wkarte_sicht (corps 251000, greffé par 433730) ne rend au MA que les entrées dont le
--   suffixe, normalisé (app_state_ma_namensschluessel), est SON nom. Une entrée « <tag>_<maId> » n'est rendue à
--   personne. Avec 433730 sous AN, un homonyme n'a plus de repli par le nom : sans ce fichier, sa part reste vide
--   même quand le client écrit par maId.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune fonction neuve ; aucun droit) :
--   UNE GREFFE de app_state_ma_wkarte_sicht(text, jsonb, text, text, boolean), juste avant
--   « if p_name is null then return '{}'::jsonb; end if; » (après le contrôle de forme) :
--   sous AN, si p_id (la maId) est connue et qu'au moins une entrée a le suffixe EXACT p_id :
--     part = { ses entrées « <tag>_<p_id> » } || le chemin d'avant appliqué AU RESTE de la carte (appel du même
--     corps sans ces entrées : repli par le nom — fermé aux homonymes par 433730 — et branche équipe, par nom,
--     INCHANGÉS).
--   AUS, ou aucune entrée à sa maId : le corps continue octet pour octet comme avant.
--   Motif compté ; ≠ 1 → exception ; fonction absente → NOTICE ; marqueur « 433735 A22 ». Les droits de la
--   fonction (fermée : 433730) sont reposés à l'identique après la greffe.
-- INTERRUPTEUR : app_config.read_from["ma:homonym_kein_namensrueckfall"] = "an" (celui de 433730).
-- ALLUMAGE (train 43+) : après le client plan-b (« <tag>_<maId> »), staging d'abord, avec 433730.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'ma:homonym_kein_namensrueckfall' where key = 'read_from';
--   complet : rejouer le corps sauvé avant (pg_get_functiondef), puis 433730.
-- BANC : src/__tests__/t42-sql/a22-wkarte-maid-pglite.test.js.
-- =============================================================================
do $do$
declare
  v_f   constant text := 'public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)';
  v_oid regprocedure := to_regprocedure(v_f);
  v_def text;
  v_alt text := $a$  if p_name is null then return '{}'::jsonb; end if;
$a$;
  v_neu text := $n$  -- 433735 A22 (14.11.2026) : sous read_from["ma:homonym_kein_namensrueckfall"] = "an", une entrée « <tag>_<maId> » est à CETTE personne ; le reste suit le chemin d'avant
  if p_id is not null and btrim(p_id) <> ''
     and coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an'
     and exists (select 1 from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1 and substr(k, strpos(k, '_') + 1) = p_id) then
    return coalesce((select jsonb_object_agg(x.k, x.v) from jsonb_each(p_wert) x(k, v)
                      where strpos(x.k, '_') > 1 and substr(x.k, strpos(x.k, '_') + 1) = p_id), '{}'::jsonb)
        || coalesce(public.app_state_ma_wkarte_sicht(p_praefix,
             (select coalesce(jsonb_object_agg(x.k, x.v), '{}'::jsonb) from jsonb_each(p_wert) x(k, v)
               where not (strpos(x.k, '_') > 1 and substr(x.k, strpos(x.k, '_') + 1) = p_id)),
             p_id, p_name, p_team), '{}'::jsonb);
  end if;
  if p_name is null then return '{}'::jsonb; end if;
$n$;
  v_n int;
begin
  if v_oid is null then raise notice '433735 : % absente — rien', v_f; return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('433735 A22' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise exception '433735 : motif d''ancrage trouvé % fois dans % (attendu : 1)', v_n, v_f using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
  execute format('revoke all on function %s from public, anon, authenticated', v_oid);
end
$do$;
