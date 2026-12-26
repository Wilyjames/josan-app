-- Inverse von 20261226011600 : nur die Klassen, die DIESE Datei gesetzt hat, und nur wenn keine Foto sie schon nennt
-- (sicherung_tabellen.tabelle verweist auf tabellen_klassen). Die Tabellen und die Fotos bleiben.
delete from public.tabellen_klassen k
 where k.begruendung = 'Z4 20261226011600 : « Wer ist da? », im Betrieb erfasst.'
   and not exists (select 1 from public.sicherung_tabellen s where s.tabelle = k.tabelle);
