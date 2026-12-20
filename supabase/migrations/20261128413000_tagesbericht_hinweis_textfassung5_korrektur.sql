-- =============================================================================
-- 20261128413000 · TAGESBERICHT — DATENSCHUTZHINWEIS (Art. 13) : TEXTFASSUNG 5 CORRIGÉE AVANT TOUTE CONFIRMATION
-- (lot DSGVO2, 28.11.2026 ; ordres de la propriétaire et du coordinateur).
-- Le texte HINWEIS_TEXT de src/modules/tagesbericht/konstanten.js change, côté client seulement (le texte ne vit pas
-- en base) :
--  · ordre de la propriétaire (absolu, ne jamais les réintroduire) : le texte ne nomme plus les deux champs retirés de
--    l'Aufgabe ni la case qui les accompagnait — « Wozu » (la parenthèse de l'Aufgabe), « Ziele » (la phrase de la
--    saisie par Aufgabe, l'extrait sans nom, leur conservation), « Zielgespräch » (la liste des parties du protocole) ;
--  · décision du coordinateur (20261128411000) : le Vermerk d'un Anhang entfernt se dit « ohne Person — wann, wie
--    viele Bytes und welche Art von Löschung, nie wer » (avant : « wer wann … »).
-- POURQUOI LA FASSUNG RESTE 5 : une confirmation ne stocke QUE deux numéros (tagesbericht_personen.hinweis_fassung,
--   hinweis_textfassung, hinweis_am — tagesbericht_hinweis_bestaetigen de prod lu le 28.11 : ni texte, ni empreinte) ;
--   la clé tagesbericht:datenschutz est AUS (la carte ne s'affiche pas, « Verstanden » n'est pas offert) ; prod au
--   28.11 : la seule confirmation porte la Textfassung 4, aucune la 5 ; staging : aucune. Personne n'a donc confirmé
--   l'ancienne v5 : la v5 corrigée la remplace sans Fassung neuve. LA GARDE ⓪ LE VÉRIFIE À LA POSE : s'il existe une
--   confirmation de la Textfassung 5 (ou plus), la pose s'arrête (P0001) — il faudrait alors une Textfassung 6.
-- =============================================================================
-- CE QUE CE FICHIER FAIT (rejouable ; AUCUNE table, AUCUNE donnée, AUCUN droit neuf ou retiré ; AUCUN DELETE ; aucune
-- clé lue ni touchée) :
--  ⓪ garde : tagesbericht_hinweis_textfassung() rend 5 (20261128301000 posée) et AUCUNE ligne de tagesbericht_personen
--    ne porte hinweis_textfassung ≥ 5 ; sinon P0001, rien n'est posé.
--  ① le commentaire de tagesbericht_hinweis_textfassung() dit la correction ; la fonction elle-même n'est PAS recréée
--    (corps, droits, `select 5` : intouchés).
-- PAIE : aucun lien. ROLLBACK : supabase/rollback/20261128413000_tagesbericht_hinweis_textfassung5_korrektur_inverse.sql
--   (le commentaire de 301000). Banc : src/modules/tagesbericht/__tests__/dsgvo2-pglite.test.js ⑨ ;
--   le texte : src/modules/tagesbericht/__tests__/m9-art13-v5r2.test.js
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_hinweis_textfassung()') is null
     or public.tagesbericht_hinweis_textfassung() is distinct from 5 then
    raise exception 'Textfassung 5 (20261128301000_tagesbericht_hinweis_textfassung5) doit être posée avant 20261128413000'
      using errcode = 'P0001';
  end if;
  if exists (select 1 from public.tagesbericht_personen p where p.hinweis_textfassung >= 5) then
    raise exception 'Textfassung 5 déjà confirmée : la corriger exige une Textfassung 6, pas 20261128413000'
      using errcode = 'P0001';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
comment on function public.tagesbericht_hinweis_textfassung() is
  'Tagesbericht A+2b r2 : Version des Hinweistextes (Art. 13) = HINWEIS_TEXT_FASSUNG in konstanten.js. Gültige Fassung = (tagesbericht_hinweis_fassung(), diese). Textfassung 5 vor jeder Bestätigung berichtigt (20261128413000 : Vermerk eines entfernten Anhangs ohne Person).';
