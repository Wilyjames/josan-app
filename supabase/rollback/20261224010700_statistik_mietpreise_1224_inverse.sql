-- Inverse von 20261224010700 : Tür, Vergabe und Katalogzeile gehen weg ; der Statistiker sieht wieder « Mietmaterial nicht gemessen ».
drop function if exists public.statistik_mietpreise_lesen();
delete from public.role_permissions where permission = 'material.miete_preis_lesen';
delete from public.rechte_katalog where recht = 'material.miete_preis_lesen';
