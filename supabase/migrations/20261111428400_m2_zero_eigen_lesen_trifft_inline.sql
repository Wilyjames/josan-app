-- =============================================================================
-- M2 · ZÉRO ROUGE (11.11.2026) — app_state_eigen_lesen_trifft redevient
-- INLINABLE : le chemin rapide du lot C / lot F ③ ne paie plus un appel de
-- fonction par entrée et par chemin.
--
-- CONSTAT (banc lot-f-lesen-1111/eigen-viele-eintraege ②, prod 32c @145305cc56,
-- PGlite, track_functions) : depuis S-PAIE-09 (20261111420400, app_state_pfad_ohne
-- linéaire), le chemin d'avant est devenu rapide. La part MA d'app:stammdaten
-- (303 fiches) prend 76 ms interrupteur AUS et 92 ms interrupteur EIN : le chemin
-- « rapide » est désormais le plus LENT. Dans le chemin EIN, le temps passe dans
-- app_state_eigen_lesen_trifft : 26 640 appels pour 42 ms (contre app_state_pfad_ohne
-- en AUS : 26 760 appels pour 35 ms). La fonction est en SQL, IMMUTABLE, et une seule
-- expression. Mais elle porte « set search_path » (20261103172000) : PostgreSQL
-- n'inline JAMAIS une fonction SQL qui porte une clause SET. Chaque ligne paie
-- donc l'appel et la bascule de GUC.
--
-- CORRECTION : le même corps, mot pour mot, la même signature, IMMUTABLE, sans
-- clause SET. Le planificateur l'insère comme une expression dans la requête
-- générée par app_state_eigen_lesen_sql (exécutée sous le search_path figé de
-- app_state_eigen_lesen_pfade et app_state_eigen_lesen_projektion, SECURITY
-- DEFINER). Le corps n'appelle que des fonctions et opérateurs de pg_catalog
-- (jsonb_typeof, position, split_part, left, array_length, ?), toujours résolus
-- avant public : aucun nom ne dépend du search_path de l'appelant.
-- Le banc S2 (s2-rechte-pglite) exempte déjà les fonctions app_state_eigen_* pour
-- cette raison (20261103180370 : « une fonction SQL avec set n'est plus inlinée »).
--
-- CE QUI NE CHANGE PAS : le résultat (même corps), aucune valeur lue ou écrite,
-- aucun droit (revoke identique : aucun client ne l'exécute), aucune policy,
-- aucun interrupteur (le lot F ③ reste AUS par défaut).
-- Idempotente (create or replace + reset). Aucune donnée touchée.
-- ROLLBACK : alter function public.app_state_eigen_lesen_trifft(jsonb, text[])
--            set search_path = public, pg_temp;
-- Banc : src/__tests__/lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js ②
--        (EIN plus rapide qu'AUS, borne inchangée) ; lot-c (même part, toutes les
--        règles) ; s2-rechte.
-- =============================================================================
create or replace function public.app_state_eigen_lesen_trifft(p_e jsonb, p_pfad text[])
returns boolean
language sql
immutable
as $$
  -- Darf app_state_pfad_ohne(p_e, null, p_pfad, …, lesen) etwas anderes als p_e
  -- zurückgeben ? Nein, wenn der Pfad leer ist, wenn das Blatt kein Objekt trifft
  -- oder den Schlüssel nicht trägt, wenn ein Zwischenschlüssel fehlt. Sonst : ja.
  select case
    when p_e is null or coalesce(array_length(p_pfad, 1), 0) = 0 then false
    when array_length(p_pfad, 1) = 1 then
      jsonb_typeof(p_e) = 'object'
      and case when position('=' in p_pfad[1]) > 1 then p_e ? split_part(p_pfad[1], '=', 1)
               when left(p_pfad[1], 1) = '!' then true
               else coalesce(p_e ? p_pfad[1], true) end
    when p_pfad[1] in ('*', '*fremd') then coalesce(jsonb_typeof(p_e) in ('object', 'array'), false)
    else jsonb_typeof(p_e) = 'object' and coalesce(p_e ? p_pfad[1], true)
  end
$$;
-- par sûreté (aucune clause SET ne doit rester, sinon pas d'inlining) :
alter function public.app_state_eigen_lesen_trifft(jsonb, text[]) reset all;
revoke all on function public.app_state_eigen_lesen_trifft(jsonb, text[]) from public, anon, authenticated;
