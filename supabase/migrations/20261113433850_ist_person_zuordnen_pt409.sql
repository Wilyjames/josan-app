-- =============================================================================
-- 20261113433850 · TRAIN 42 (A.mig, 15.11.2026) — ist_person_zuordnen (433120, D6) : une
-- collision lève PT409, plus 40001 (DEMANDE M6 eu5y, décision M4 18lt ; NUMEROS).
-- =============================================================================
-- CONSTAT : 433120 lève « IST_INZWISCHEN_GEAENDERT » avec errcode '40001' (2 endroits : version
--   lue ≠ p_version ; UPDATE gardé par la version sans ligne). 40001 = serialization_failure :
--   PostgREST 14 REJOUE la transaction tant qu'elle échoue — une vraie collision échoue toujours
--   (CPU de la prod 14.→21.10, 20261021225500 ; règle ZUG5-KOLLISION 20261103171100 ; 432560).
--   Banc wortlaut-532-stammdaten-fiche ⑪ : « plus une seule fonction de la maison ne lève 40001 ».
-- CE FICHIER : une GREFFE du corps en vigueur (pg_get_functiondef), comme 433270 :
--   « errcode = '40001' » → « errcode = 'PT409' » (HTTP 409, pas de rejeu), 2 fois exactement.
--   Message, détail, ordre des contrôles, verrou FOR UPDATE, écriture : à l'octet. Le client
--   (zeitbefund/istOhnePerson.js) lit le message, pas le code : rien ne change pour lui.
--   Garde d'ordre : fonction absente ou motif absent (déjà greffée) → NOTICE, rien ;
--   motif trouvé ≠ 2 fois → exception (rien n'est écrit).
--   Droits reposés tels quels (433120 : revoke public, anon ; grant authenticated).
-- 0 DELETE, 0 table, 0 donnée, aucun interrupteur (zeit:ist_person_zuordnen reste AUS). Pas de paie.
-- ROLLBACK : rejouer la fonction de 20261113433120 (create or replace, puis ses revoke/grant).
-- Banc : src/__tests__/a-mig-1115/ist-person-pt409-pglite.test.js ; wortlaut-532-stammdaten-fiche ⑪.
-- =============================================================================
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.ist_person_zuordnen(bigint, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$errcode = '40001'$a$;
  v_neu text := $n$errcode = 'PT409'$n$;
  v_n int;
begin
  if v_def is null then raise notice '433850 : ist_person_zuordnen absente (433120 non posée ?) — rien'; return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 then raise notice '433850 : motif absent (déjà greffée) — rien'; return; end if;
  if v_n <> 2 then raise exception '433850 : motif trouvé % fois dans ist_person_zuordnen (attendu : 2)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.ist_person_zuordnen(bigint, jsonb) from public, anon;
grant execute on function public.ist_person_zuordnen(bigint, jsonb) to authenticated;
