-- INVERSE de 20261213500600_n5_zwilling_klassen (Z1, lot N5, 13.12.2026) : VOLONTAIREMENT VIDE.
-- Retirer ces quatorze lignes de tabellen_klassen remettrait le refus du Werksreset (23514, tables non classées) et
-- exigerait un DELETE, que la règle interdit. Les lignes de classe restent ; pour changer une classe :
--   update public.tabellen_klassen set klasse = '<classe>', geaendert_am = now() where tabelle = '<table>';
-- Rien n'est effacé.
select 1;
