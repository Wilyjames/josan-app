-- =============================================================================
-- 20261223520200 · A3-PERSONAL (23.12.2026) — LE MOTIF D'UN ANTRAG AU VERLAUF : DEUX LIGNES HORS DU DOMAINE « antraege ».
-- ÉCRITE SEULEMENT : COORD2 la pose, APRÈS 20261223520100.
--
-- POURQUOI. Trouvé en cliquant dans l'app : annuler un congé recopie le motif sur une ligne du domaine « verwaltung »
--   (urlaub_storniert), et une absence saisie dans la Zeiterfassung sur une ligne « zeitbefund » (zeitbefund_abwesenheit).
--   20261223520100 ne juge que le domaine antraege.
-- QUOI. Même règle : urlaub_storniert → sonder.antrag_urlaub ; zeitbefund_abwesenheit → les droits du congé ET de Krank.
--   Mes gestes et mes propres absences : comme hier. Le reste de la ligne ne change pas.
-- DROITS, DONNÉES : rien de changé. Même clé que 520100.
-- INVERSE : supabase/rollback/20261223520200_verlauf_antrag_motiv_rest_1223_inverse.sql (à jouer AVANT celui de 520100). REJOUABLE.
-- BANC : src/__tests__/antraege-motiv-1117/verlauf-motiv-1223-pglite.test.js
-- =============================================================================
do $$ begin
  if to_regprocedure('public.verlauf_antrag_motiv_typen()') is null then
    raise exception 'verlauf-antrag-motiv-rest : poser 20261223520100 d''abord' using errcode = 'P0001';
  end if;
end $$;

create or replace function public.verlauf_antrag_grund(p_typen text[], p_ich uuid, p_name text, p_domaene text, p_aktion text, p_ref text, p_akteur uuid, p_grund text)
returns text
language sql
stable
set search_path = public, pg_temp
as $$
  select case
    when p_grund is null or p_typen is null or p_akteur = p_ich then p_grund
    -- 520200 : le même motif, recopié hors du domaine antraege
    when p_domaene = 'verwaltung' and p_aktion = 'urlaub_storniert' then
      case when 'urlaub' = any (p_typen) or substring(p_ref from '"mitarbeiterId"\s*:\s*"([^"\\]*)"') = any (public.app_state_eigene_ids()) then p_grund end
    when p_domaene = 'zeitbefund' and p_aktion = 'zeitbefund_abwesenheit' then
      case when p_typen @> array['urlaub', 'krank'] or lower(btrim(substring(p_ref from '"name"\s*:\s*"([^"\\]*)"'))) = p_name then p_grund end
    when coalesce(p_domaene, '') <> 'antraege' then p_grund
    when lower(btrim(substring(p_ref from '"name"\s*:\s*"([^"\\]*)"'))) = p_name then p_grund
    when case
           when left(coalesce(p_aktion, ''), 16) = 'urlaub_aenderung' then 'urlaub' = any (p_typen)
           else case substring(p_ref from '"typ"\s*:\s*"([^"\\]*)"')
             when 'urlaub' then 'urlaub' = any (p_typen)
             when 'sonderurlaub' then 'urlaub' = any (p_typen)
             when 'krank' then 'krank' = any (p_typen)
             when 'gespraech' then 'sonstige' = any (p_typen)
             when 'sonstige' then 'sonstige' = any (p_typen)
             when 'sonst' then 'sonstige' = any (p_typen)
             when 'Abwesenheit' then p_typen @> array['urlaub', 'krank', 'sonstige']
             else true end
         end then p_grund
    else null end
$$;
revoke all on function public.verlauf_antrag_grund(text[], uuid, text, text, text, text, uuid, text) from public, anon;
grant execute on function public.verlauf_antrag_grund(text[], uuid, text, text, text, text, uuid, text) to authenticated, service_role;
