-- =============================================================================
-- 20261113433860 · TRAIN 42 (A.mig, 15.11.2026) — kv_blob_aus_trg (433660, E3 blob aus) :
-- le COMMENTAIRE du corps qui citait le code de rejeu est réécrit (OUI M4 8dzp, avis CTRL vubg).
-- =============================================================================
-- CONSTAT : banc wortlaut-532-stammdaten-fiche ⑪ « plus une seule fonction de la maison ne lève
--   40001 » cherche le motif dans pg_proc.prosrc, commentaires compris. kv_blob_aus_trg lève DÉJÀ
--   PT409 ; seul son commentaire « PT409 (HTTP 409), jamais 40001 » porte le motif.
-- CE FICHIER : une GREFFE du corps en vigueur (pg_get_functiondef), comme 433270 / 433850 :
--   ce commentaire seul devient « PT409 (HTTP 409), jamais le code de rejeu serialization_failure ».
--   Code, message, logique : à l'octet. Le déclencheur trg_99y_kv_blob_aus reste lié (create or
--   replace garde la fonction) ; droits reposés tels quels (433660 : revoke public, anon, authenticated).
--   Garde d'ordre : fonction absente ou motif absent (déjà greffée) → NOTICE, rien ;
--   motif trouvé ≠ 1 fois → exception (rien n'est écrit).
-- 0 DELETE / TRUNCATE / DROP, 0 table, 0 donnée, aucun interrupteur. Pas de paie.
-- ROLLBACK : rejouer la fonction de 20261113433660 (create or replace, puis son revoke).
-- Banc : src/__tests__/a-mig-1115/kv-blob-aus-kommentar-pglite.test.js ; wortlaut-532-stammdaten-fiche ⑪.
-- =============================================================================
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.kv_blob_aus_trg()');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$-- 433660 : PT409 (HTTP 409), jamais 40001 (ZUG5-KOLLISION, 20261103171100)$a$;
  v_neu text := $n$-- 433660 : PT409 (HTTP 409), jamais le code de rejeu serialization_failure (ZUG5-KOLLISION, 20261103171100)$n$;
  v_n int;
begin
  if v_def is null then raise notice '433860 : kv_blob_aus_trg absente (433660 non posée ?) — rien'; return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 then raise notice '433860 : motif absent (déjà greffée) — rien'; return; end if;
  if v_n <> 1 then raise exception '433860 : motif trouvé % fois dans kv_blob_aus_trg (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.kv_blob_aus_trg() from public, anon, authenticated;
