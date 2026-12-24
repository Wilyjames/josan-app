-- Retour de 20261224004200 : retire seulement les classes que CE fichier a posées, et seulement si aucune photo ne les cite déjà
-- (sicherung_tabellen.tabelle renvoie à tabellen_klassen). Les tables elles-mêmes et les photos restent.
delete from public.tabellen_klassen k
 where k.begruendung = 'SRV2 20261224004200 : im Betrieb erfasst, fehlte in der Foto der Nacht.'
   and not exists (select 1 from public.sicherung_tabellen s where s.tabelle = k.tabelle);
