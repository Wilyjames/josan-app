-- INVERSE de 20261224023100 : seul l'Administrator écrit de nouveau dans le Wörterbuch. Les mots déjà acceptés restent.
delete from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission = 'woerterbuch.write';
