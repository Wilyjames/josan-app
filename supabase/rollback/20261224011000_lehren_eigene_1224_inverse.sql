-- INVERSE de 20261224011000_lehren_eigene_1224.sql : jamais joué d'office. Rend l'état d'avant : l'Einsatzleitung lit les leçons et n'en écrit pas.
-- Les leçons déjà écrites restent (le champ autorKonto est lu par personne d'autre). D'abord la matrice, puis la garde : aucun instant ouvert.
begin;
delete from public.app_state_schreibmatrix where grundschluessel = 'state:lehren' and bereich = 'lehren_eigen';
drop trigger if exists trg_18l_lehren_eigene on public.app_state;
-- la Probe de la porte directe porte les mêmes gardes : elle la rend d'abord, sinon la fonction reste tenue
do $p$ begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then perform public.dokumente_probe_wachen_angleichen(); end if;
end $p$;
drop function if exists public.app_state_lehren_eigene();
drop function if exists public.lehren_eigene_an();
delete from public.app_state_bereich_standard where bereich = 'lehren_eigen';
delete from public.app_state_bereich_override where bereich = 'lehren_eigen';
do $do$
begin
  if to_regclass('public.role_permissions') is not null then delete from public.role_permissions where permission = 'schreiben.lehren_eigen'; end if;
  if to_regclass('public.rechte_katalog') is not null then delete from public.rechte_katalog where recht = 'schreiben.lehren_eigen'; end if;
end
$do$;
commit;
