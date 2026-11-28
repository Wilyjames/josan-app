-- =============================================================================
-- 20261128301000 · TAGESBERICHT — DATENSCHUTZHINWEIS (Art. 13) : TEXTFASSUNG 5.
-- Le texte HINWEIS_TEXT de src/modules/tagesbericht/konstanten.js passe en version 5 (décision de la propriétaire du
-- 28.11 : le texte doit mentionner les pièces jointes) : un paragraphe neuf « Anhänge » après « Übergabe und Rückgabe »
-- — quoi (la Datei, son nom, son type, sa taille, quand), pourquoi (comme le Bericht), qui la lit, conservation
-- identique à celle du Bericht, « Entfernen » = effacement immédiat et définitif (Art. 17, 20261128300000), la trace
-- sans contenu. Le reste du texte ne bouge pas. HINWEIS_TEXT_FASSUNG = 5. Ce fichier recrée
-- tagesbericht_hinweis_textfassung() à la même valeur, comme le veut la règle de 330000 (la constante du client ET
-- cette fonction montent dans le même lot).
-- =============================================================================
-- CE QUE CE FICHIER FAIT (rejouable ; AUCUNE table, AUCUNE donnée, AUCUN droit neuf ou retiré ; AUCUN DELETE) :
--  ⓪ GARDE : la Textfassung 4 (20261126240000) posée — tagesbericht_hinweis_textfassung() existe et rend au moins 4 ;
--    sinon la migration s'arrête (P0001) sans rien poser.
--  ① tagesbericht_hinweis_textfassung() : la forme de 240000 ① à l'octet (language sql, immutable, SECURITY DEFINER,
--    search_path '', même commentaire), mais `select 5`. Mêmes droits : service_role seul ; jamais anon, authenticated
--    ni public.
-- EFFET : une confirmation (fassung, 4) ne vaut plus ; la carte revient une fois chez chacun, « Verstanden » stocke
-- (fassung, 5). La clé tagesbericht:datenschutz est AUS en production : rien ne s'affiche avant l'allumage.
-- ORDRE DE DÉPLOIEMENT (A3) : le client d'abord (HINWEIS_TEXT_FASSUNG = 5), puis cette migration juste après ;
-- entre les deux, « Verstanden » rend 22023.
-- PAIE : aucun lien.
-- ROLLBACK : supabase/rollback/20261128301000_tagesbericht_hinweis_textfassung5_inverse.sql remet `select 4`
-- (la définition de 240000 ① à l'octet). Banc : src/modules/tagesbericht/__tests__/hinweis-angaben-pglite.test.js ⑧sexies
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_hinweis_textfassung()') is null
     or public.tagesbericht_hinweis_textfassung() < 4 then
    raise exception 'Textfassung 4 (20261126240000_tagesbericht_hinweis_textfassung4) doit être posée avant 20261128301000'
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
as $$ select 5 $$;
comment on function public.tagesbericht_hinweis_textfassung() is
  'Tagesbericht A+2b r2 : Version des Hinweistextes (Art. 13) = HINWEIS_TEXT_FASSUNG in konstanten.js. Gültige Fassung = (tagesbericht_hinweis_fassung(), diese).';
revoke all on function public.tagesbericht_hinweis_textfassung() from public, anon, authenticated;
grant execute on function public.tagesbericht_hinweis_textfassung() to service_role;
