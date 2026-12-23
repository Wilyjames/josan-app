-- Inverse de 20261223150700 : le droit est retiré au rôle mitarbeiter. Les Fassungen déjà écrites restent.
delete from public.role_permissions where rolle = 'mitarbeiter' and permission = 'ln.sakra_aendern';
