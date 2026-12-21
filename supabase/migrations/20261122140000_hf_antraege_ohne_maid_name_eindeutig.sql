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
-- ET ce Namensschlüssel ne désigne qu'UNE personne, AUX DEUX SOURCES de l'identité
-- (JSON app:stammdaten ET table public.mitarbeiter, fiches supprimées COMPRISES ;
-- fonction app_state_ma_antrag_name_eindeutig ci-dessous, fail-closed).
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
-- L'UNICITÉ DU NOM, AUX DEUX SOURCES (défaut relevé par M8 le 22.11 à 14:13Z : l'identité d'un compte —
-- app_state_ma_akte — vient d'ABORD du JSON app:stammdaten, la table public.mitarbeiter n'est qu'un repli ; compter la
-- table seule laissait passer un homonyme présent dans le JSON seul). Vrai seulement si, pour ce Namensschlüssel :
--   · le JSON app:stammdaten est lisible et porte une liste « mitarbeiter » ;
--   · il y porte AU PLUS une fiche, et la table AU PLUS une ligne (supprimées COMPRISES) ;
--   · JSON et table réunis ne désignent qu'UNE personne (la fiche JSON est rapprochée de sa ligne par ma_von_source ;
--     une fiche JSON sans ligne et une ligne sans fiche JSON comptent pour DEUX personnes) ;
--   · le nom existe dans au moins une source.
-- Tout le reste — nom vide, JSON absent ou illisible, erreur — rend FALSE : pas de repli (fail-closed).
-- Modèle : lohn_zb_name_eindeutig (20261118150300), en plus strict (supprimées comprises, « exactement une »).
create or replace function public.app_state_ma_antrag_name_eindeutig(p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_sd   jsonb;
  v_json int;
  v_tab  int;
  v_wer  int;
begin
  if nullif(btrim(p_name), '') is null then return false; end if;
  select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
  if v_sd is null or jsonb_typeof(v_sd -> 'mitarbeiter') is distinct from 'array' then return false; end if;
  select count(*) into v_json
    from jsonb_array_elements(v_sd -> 'mitarbeiter') e
   where jsonb_typeof(e) = 'object' and public.app_state_ma_namensschluessel(e ->> 'name') = p_name;
  select count(*) into v_tab
    from public.mitarbeiter m where public.app_state_ma_namensschluessel(m.name) = p_name;
  if v_json > 1 or v_tab > 1 then return false; end if;
  select count(distinct t.i) into v_wer from (
    select coalesce(public.ma_von_source(nullif(btrim(e ->> 'id'), ''))::text, 'sd:' || coalesce(nullif(btrim(e ->> 'id'), ''), o::text)) as i
      from jsonb_array_elements(v_sd -> 'mitarbeiter') with ordinality x(e, o)
     where jsonb_typeof(e) = 'object' and public.app_state_ma_namensschluessel(e ->> 'name') = p_name
    union all
    select m.id::text from public.mitarbeiter m where public.app_state_ma_namensschluessel(m.name) = p_name) t;
  return v_wer = 1;
exception when others then return false;   -- illisible : ambigu, pas de repli
end;
$$;
revoke all on function public.app_state_ma_antrag_name_eindeutig(text) from public, anon, authenticated;
comment on function public.app_state_ma_antrag_name_eindeutig(text) is
  'HF 22.11 (20261122140000) : un Namensschluessel ne designe qu UNE personne, dans app:stammdaten ET dans public.mitarbeiter (supprimees comprises) ; fail-closed. Appelee seulement par app_state_ma_antraege_sicht.';

do $hf$
declare
  v_def text := (select pg_get_functiondef(to_regprocedure('public.app_state_ma_antraege_sicht(text, jsonb, text, text)')));
  v_alt text := $a$and a.nk = p_name and not v_strikt)$a$;
  v_neu text := $a$and a.nk = p_name and (not v_strikt /* 20261122140000 */
                                or (coalesce((select c.value ->> 'antraege:ohne_maid_name_eindeutig_1122' from public.app_config c
                                               where c.key = 'read_from'), '') = 'an'
                                    and (select public.app_state_ma_antrag_name_eindeutig(p_name)))))$a$;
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
