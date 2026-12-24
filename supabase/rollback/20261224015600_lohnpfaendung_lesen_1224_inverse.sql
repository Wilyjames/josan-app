-- Inverse de 20261224015600. Les données de state:lohnpfaendung restent ; la clé redevient lisible avec lohn.select.
drop function if exists public.lohn_weitere_abzuege_lesen();
delete from public.app_state_lesematrix where grundschluessel = 'state:lohnpfaendung' and permission = 'lohn.pfaendung_lesen';
delete from public.role_permissions where permission = 'lohn.pfaendung_lesen';
