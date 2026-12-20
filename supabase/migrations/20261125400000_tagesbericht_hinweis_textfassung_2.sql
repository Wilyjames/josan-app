-- =============================================================================
-- 20261125400000 · TAGESBERICHT — DATENSCHUTZHINWEIS (Art. 13) : TEXTFASSUNG 2.
-- Le texte HINWEIS_TEXT de src/modules/tagesbericht/konstanten.js passe en version 2 (Wiederkehrende Aufgaben,
-- Ziele, Zielgespräch, Vorschlag aus dem Cockpit, Abläufe ; Widerspruch du Vorschlag sous « Deine Rechte ») et
-- HINWEIS_TEXT_FASSUNG = 2. Ce fichier recrée tagesbericht_hinweis_textfassung() (20261125330000 ⑤) à la même
-- valeur, comme le veut la règle de 330000 : la constante du client ET cette fonction montent dans le même lot.
-- =============================================================================
-- CE QUE CE FICHIER FAIT (rejouable ; AUCUNE table, AUCUNE donnée, AUCUN droit neuf ou retiré ; AUCUN DELETE) :
--  ⓪ GARDE : 330000 posée (tagesbericht_hinweis_textfassung() existe) ; sinon la migration s'arrête (P0001)
--    sans rien poser.
--  ① tagesbericht_hinweis_textfassung() : la forme de 330000 ⑤ (language sql, immutable, SECURITY DEFINER,
--    search_path ''), mais `select 2`. Mêmes droits : service_role seul ; jamais anon, authenticated ni public.
-- EFFET : une confirmation (fassung, 1) ne vaut plus ; la carte revient chez chacun, « Verstanden » stocke
-- (fassung, 2). Tant que tagesbericht:datenschutz est AUS, personne n'a pu confirmer la version 1.
-- ORDRE DE DÉPLOIEMENT (A3) : le client d'abord (HINWEIS_TEXT_FASSUNG = 2), puis cette migration juste après ;
-- entre les deux, « Verstanden » rend 22023.
-- PAIE : aucun lien.
-- ROLLBACK : supabase/rollback/20261125400000_tagesbericht_hinweis_textfassung_2_inverse.sql remet `select 1`
-- (la définition de 330000 ⑤ à l'octet). Banc : src/modules/tagesbericht/__tests__/hinweis-angaben-pglite.test.js ⑧bis
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_hinweis_textfassung()') is null then
    raise exception 'A+2b (20261125330000_tagesbericht_hinweis_angaben) doit être posée avant 20261125400000 : tagesbericht_hinweis_textfassung() manque'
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
as $$ select 2 $$;
comment on function public.tagesbericht_hinweis_textfassung() is
  'Tagesbericht A+2b r2 : Version des Hinweistextes (Art. 13) = HINWEIS_TEXT_FASSUNG in konstanten.js. Gültige Fassung = (tagesbericht_hinweis_fassung(), diese).';
revoke all on function public.tagesbericht_hinweis_textfassung() from public, anon, authenticated;
grant execute on function public.tagesbericht_hinweis_textfassung() to service_role;
