-- =============================================================================
-- 20261126240000 · TAGESBERICHT — DATENSCHUTZHINWEIS (Art. 13) : TEXTFASSUNG 4.
-- Le texte HINWEIS_TEXT de src/modules/tagesbericht/konstanten.js passe en version 4 (validée par la propriétaire le
-- 26.11) : un paragraphe neuf « Übergabe und Rückgabe » après « Wer sieht was » (Übergabe-Notiz, « Gelesen und
-- übernommen », Rückgabe-Notiz : 20261126230000), et dans « Wer sieht was » la Vertretung voit aussi la Übergabe-Notiz.
-- HINWEIS_TEXT_FASSUNG = 4. Ce fichier recrée tagesbericht_hinweis_textfassung() à la même valeur, comme le veut la
-- règle de 330000 (la constante du client ET cette fonction montent dans le même lot).
-- =============================================================================
-- CE QUE CE FICHIER FAIT (rejouable ; AUCUNE table, AUCUNE donnée, AUCUN droit neuf ou retiré ; AUCUN DELETE) :
--  ⓪ GARDE : la Textfassung 3 (20261126210000) posée — tagesbericht_hinweis_textfassung() existe et rend au moins 3 ;
--    sinon la migration s'arrête (P0001) sans rien poser.
--  ① tagesbericht_hinweis_textfassung() : la forme de 210000 ① à l'octet (language sql, immutable, SECURITY DEFINER,
--    search_path '', même commentaire), mais `select 4`. Mêmes droits : service_role seul ; jamais anon, authenticated
--    ni public.
-- EFFET : une confirmation (fassung, 3) ne vaut plus ; la carte revient une fois chez chacun, « Verstanden » stocke
-- (fassung, 4). Posée dans le même train que 210000 (le client d'abord, puis 210000 et 240000), la carte ne revient
-- qu'une fois, en v4.
-- ORDRE DE DÉPLOIEMENT (A3) : le client d'abord (HINWEIS_TEXT_FASSUNG = 4), puis 210000 et cette migration juste
-- après ; entre les deux, « Verstanden » rend 22023.
-- PAIE : aucun lien.
-- ROLLBACK : supabase/rollback/20261126240000_tagesbericht_hinweis_textfassung4_inverse.sql remet `select 3`
-- (la définition de 210000 ① à l'octet). Banc : src/modules/tagesbericht/__tests__/hinweis-angaben-pglite.test.js ⑧quinquies
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_hinweis_textfassung()') is null
     or public.tagesbericht_hinweis_textfassung() < 3 then
    raise exception 'Textfassung 3 (20261126210000_tagesbericht_hinweis_textfassung3) doit être posée avant 20261126240000'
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
as $$ select 4 $$;
comment on function public.tagesbericht_hinweis_textfassung() is
  'Tagesbericht A+2b r2 : Version des Hinweistextes (Art. 13) = HINWEIS_TEXT_FASSUNG in konstanten.js. Gültige Fassung = (tagesbericht_hinweis_fassung(), diese).';
revoke all on function public.tagesbericht_hinweis_textfassung() from public, anon, authenticated;
grant execute on function public.tagesbericht_hinweis_textfassung() to service_role;
