-- 20261224008100 · Z2 (24.12.2026) — « Unbenutzten Dokumenttyp in den Papierkorb legen » : 11 ordres attendent un « Ja » depuis le 21.12.
-- CONSTAT : l'app prenait pour inutilisé tout type sans document, même un type qui porte une règle pour une Funktion, ou un type médical dont les
--   pièces ne sont pas dans sa lecture. Un « Ja » aurait enlevé la règle. La correction de l'app (typOhneRegel) ne propose plus ces types.
-- CE FICHIER : retire les ordres encore ouverts de ce geste, comme le système le fait déjà (ergebnis.selbst_zu, aucune personne). Le prochain passage
--   de l'app rouvre lui-même ceux qui sont encore vrais (zwilling_auftraege_gesehen, 20261223140000). Rien d'effacé, rien d'exécuté.
-- Inverse : supabase/rollback/20261224008100_auftrag_typ_mit_regel_1224_inverse.sql
do $$
declare n int;
begin
  if to_regclass('public.zwilling_auftraege') is null then return; end if;
  update public.zwilling_auftraege a
     set status = 'verworfen', entschieden_am = now(), ergebnis = jsonb_build_object('selbst_zu', 'typ_mit_regel_1224'),
         grund = 'Automatisch zurückgezogen: Ob dieser Dokumenttyp noch gebraucht wird, wird neu geprüft.'
   where a.geste = 'vw.dokumentTypen.dokumentTypLoeschen' and a.status in ('vorschlag', 'wartet_ja') and a.stufe in (2, 3) and a.entschieden_von is null;
  get diagnostics n = row_count;
  raise notice 'Dokumenttyp-Aufträge zurückgezogen: %', n;
end $$;
