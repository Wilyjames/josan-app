-- Inverse de 20261218580000_selbst_rueckgaengig_version.sql (RACCORD ZWEI-TABS C1 §1) : retire la fonction neuve.
-- zwilling_selbststaendigkeit_setzen n'a pas été touchée ; aucune donnée à rendre (les lignes écrites sont des versions
-- ordinaires de zwilling_selbststaendigkeit : nie löschen).
drop function if exists public.zwilling_selbststaendigkeit_zuruecknehmen(integer, text, integer);
