-- =============================================================================
-- INVERSE de 20261125400000 · TAGESBERICHT — Datenschutzhinweis (Art. 13) : Textfassung 2.
-- Jamais joué d'office. Remet tagesbericht_hinweis_textfassung() à la définition posée par A+2b (20261125330000 ⑤)
-- À L'OCTET : `select 1`, mêmes droits (service_role seul). Aucune table, aucune donnée touchée : un couple (fassung, 2)
-- déjà confirmé reste stocké et la carte ne revient PAS : faelligFuer (DatenschutzHinweis.jsx) compare avec « < »,
-- et le texte confirmé 2 n'est pas plus vieux que la version en vigueur 1.
-- À jouer AVEC le client remis à HINWEIS_TEXT_FASSUNG = 1 (sinon « Verstanden » rend 22023).
-- Ordre de retour : l'inverse de la pose (celui-ci AVANT celui de 20261125330000).
-- =============================================================================

create or replace function public.tagesbericht_hinweis_textfassung()
returns int
language sql
immutable
security definer
set search_path = ''
as $$ select 1 $$;
comment on function public.tagesbericht_hinweis_textfassung() is
  'Tagesbericht A+2b r2 : Version des Hinweistextes (Art. 13) = HINWEIS_TEXT_FASSUNG in konstanten.js. Gültige Fassung = (tagesbericht_hinweis_fassung(), diese).';
revoke all on function public.tagesbericht_hinweis_textfassung() from public, anon, authenticated;
grant execute on function public.tagesbericht_hinweis_textfassung() to service_role;
