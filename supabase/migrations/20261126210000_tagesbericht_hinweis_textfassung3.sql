-- =============================================================================
-- 20261126210000 · TAGESBERICHT — DATENSCHUTZHINWEIS (Art. 13) : TEXTFASSUNG 3.
-- Le texte HINWEIS_TEXT de src/modules/tagesbericht/konstanten.js passe en version 3 (proposition M9
-- docs/tagesbericht/ART13-TEXTFASSUNG-3.md, validée par la propriétaire le 26.11) : trois phrases changent — « Wozu »
-- (l'Aufgabe : Erledigt ; je nach Einstellung Geplant, Zielbezug & Hindernisse ; le Geplant du jour), « Wiederkehrende
-- Aufgaben » (le Geplant d'une Aufgabe ; celui du jour n'est pas évalué), « Ziele » (Bezug et Hindernis je nach
-- Einstellung ; les angaben déjà faites restent). HINWEIS_TEXT_FASSUNG = 3. Ce fichier recrée
-- tagesbericht_hinweis_textfassung() à la même valeur, comme le veut la règle de 330000 (la constante du client ET cette
-- fonction montent dans le même lot).
-- =============================================================================
-- CE QUE CE FICHIER FAIT (rejouable ; AUCUNE table, AUCUNE donnée, AUCUN droit neuf ou retiré ; AUCUN DELETE) :
--  ⓪ GARDE : la Textfassung 2 (20261125400000) posée — tagesbericht_hinweis_textfassung() existe et rend au moins 2 ;
--    sinon la migration s'arrête (P0001) sans rien poser.
--  ① tagesbericht_hinweis_textfassung() : la forme de 400000 ① à l'octet (language sql, immutable, SECURITY DEFINER,
--    search_path '', même commentaire), mais `select 3`. Mêmes droits : service_role seul ; jamais anon, authenticated
--    ni public.
-- EFFET : une confirmation (fassung, 2) ne vaut plus ; la carte revient une fois chez chacun, « Verstanden » stocke
-- (fassung, 3).
-- ORDRE DE DÉPLOIEMENT (A3) : le client d'abord (HINWEIS_TEXT_FASSUNG = 3), puis cette migration juste après ;
-- entre les deux, « Verstanden » rend 22023.
-- PAIE : aucun lien.
-- ROLLBACK : supabase/rollback/20261126210000_tagesbericht_hinweis_textfassung3_inverse.sql remet `select 2`
-- (la définition de 400000 ① à l'octet). Banc : src/modules/tagesbericht/__tests__/hinweis-angaben-pglite.test.js ⑧quater
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_hinweis_textfassung()') is null
     or public.tagesbericht_hinweis_textfassung() < 2 then
    raise exception 'Textfassung 2 (20261125400000_tagesbericht_hinweis_textfassung_2) doit être posée avant 20261126210000'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
create or replace function public.tagesbericht_hinweis_textfassung()
returns int
language sql
immutable
security definer
set search_path = ''
as $$ select 3 $$;
comment on function public.tagesbericht_hinweis_textfassung() is
  'Tagesbericht A+2b r2 : Version des Hinweistextes (Art. 13) = HINWEIS_TEXT_FASSUNG in konstanten.js. Gültige Fassung = (tagesbericht_hinweis_fassung(), diese).';
revoke all on function public.tagesbericht_hinweis_textfassung() from public, anon, authenticated;
grant execute on function public.tagesbericht_hinweis_textfassung() to service_role;
