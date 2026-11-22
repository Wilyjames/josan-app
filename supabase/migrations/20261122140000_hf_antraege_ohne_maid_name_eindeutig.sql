-- =============================================================================
-- HOTFIX 22.11.2026 (M3.smart) — state:antraege : UN MITARBEITER RELIT SES
-- DEMANDES ANCIENNES SANS maId, quand son nom ne désigne qu'UNE fiche.
-- DERRIÈRE INTERRUPTEUR (AUS par défaut).
--
-- Constat (mesure prod n°1019, M6, lecture seule, 22.11) : state:antraege porte
-- 13 demandes, AUCUNE n'a de maId (12 déposées par des Mitarbeiter : le
-- formulaire ne le posait pas — corrigé côté client par le lot
-- m3/hf-antrag-maid-1122). Depuis read_from.antraege_eigen_strikt = 'ein'
-- (20261111419500), « la mienne » ne vaut plus que par le maId : aucun
-- Mitarbeiter ne voit plus ses demandes Urlaub/Abwesenheit (Team › Gesendet = 0).
--
-- Correction : le corps de app_state_ma_antraege_sicht est repris MOT POUR MOT
-- (greffe sur pg_get_functiondef) ; UNE condition change dans la branche « la
-- mienne par le nom » (maId vide et même nom) :
--     and a.nk = p_name and not v_strikt
--  →  and a.nk = p_name and (not v_strikt or <repli étroit>)
-- <repli étroit> = read_from["antraege:ohne_maid_name_eindeutig_1122"] = 'an'
-- ET exactement UNE fiche public.mitarbeiter porte ce Namensschlüssel — fiches
-- supprimées COMPRISES (un nom repris par une fiche neuve ne rend pas à celle-ci
-- la demande ancienne d'un homonyme parti).
-- La fuite F-L2-2 reste fermée : deux fiches du même nom → ni l'une ni l'autre
-- ne reçoit le détail par le nom. Une demande qui PORTE un maId n'est jamais
-- rendue par le nom (inchangé). La branche « équipe » ne change pas.
--
-- INTERRUPTEUR read_from["antraege:ohne_maid_name_eindeutig_1122"] = 'an'
-- (absent = AUS = la lecture d'avant, mot pour mot).
-- Fiche : docs/schalter/antraege-ohne-maid-name-eindeutig-1122.md.
-- GARDE : ne greffe QUE sur le corps de 20261111419500 (« LOT L F-L2-2 ») ;
-- sinon AVIS et rien n'est remplacé. Idempotente. AUCUNE DONNÉE TOUCHÉE.
-- REJEU DE 20261111419500 : elle remplace tout corps qui porte son marqueur ; la greffe
-- réécrit donc ce marqueur (« LOT-L F-L2-2 [20261122140000] ») : rejouée, l'ancienne
-- migration ne reconnaît plus le corps et ne défait pas la greffe. L'inverse le remet.
-- security definer, search_path et ACL : ceux de la fonction (create or replace
-- les garde) ; le revoke est rejoué.
-- Banc : src/__tests__/hf-antrag-ohne-maid-1122/antraege-ohne-maid-name-eindeutig-pglite.test.js
-- Retour : supabase/rollback/20261122140000_hf_antraege_ohne_maid_name_eindeutig_inverse.sql,
-- ou interrupteur retiré.
-- =============================================================================
do $hf$
declare
  v_def text := (select pg_get_functiondef(to_regprocedure('public.app_state_ma_antraege_sicht(text, jsonb, text, text)')));
  v_alt text := $a$and a.nk = p_name and not v_strikt)$a$;
  v_neu text := $a$and a.nk = p_name and (not v_strikt /* 20261122140000 */
                                or (coalesce((select c.value ->> 'antraege:ohne_maid_name_eindeutig_1122' from public.app_config c
                                               where c.key = 'read_from'), '') = 'an'
                                    and (select count(*) from public.mitarbeiter m
                                          where public.app_state_ma_namensschluessel(m.name) = p_name) = 1)))$a$;
begin
  if v_def is null then
    raise notice 'hf 22.11 antraege : app_state_ma_antraege_sicht absente, rien n est pose';
    return;
  end if;
  if position('/* 20261122140000 */' in v_def) > 0 then
    raise notice 'hf 22.11 antraege : greffe deja posee';
    return;
  end if;
  if position('LOT L F-L2-2' in v_def) = 0 then
    raise notice 'hf 22.11 antraege : app_state_ma_antraege_sicht inchangee (cette base ne porte pas le corps LOT L F-L2-2)';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'hf 22.11 antraege : motif de greffe introuvable ou multiple dans app_state_ma_antraege_sicht';
  end if;
  -- Le marqueur « LOT L F-L2-2 » est réécrit : 20261111419500 remplace tout corps qui le porte ; rejouée, elle
  -- déferait la greffe. Sans lui, son rejeu rend un AVIS et ne touche à rien (sa propre garde).
  execute replace(replace(v_def, v_alt, v_neu), 'LOT L F-L2-2', 'LOT-L F-L2-2 [20261122140000]');
  revoke all on function public.app_state_ma_antraege_sicht(text, jsonb, text, text) from public, anon, authenticated;
end $hf$;
