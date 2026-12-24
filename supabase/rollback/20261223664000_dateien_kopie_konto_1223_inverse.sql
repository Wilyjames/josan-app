-- INVERSE de 20261223664000 : les règles, les deux fonctions et la liste (des numéros de compte techniques) partent. Aucun fichier, aucune donnée de l'app. REJOUABLE.
do $$
begin
  if to_regclass('storage.objects') is null then return; end if;
  execute 'drop policy if exists dateien_kopie_lesen on storage.objects';
  execute 'drop policy if exists dateien_kopie_nur_lesen on storage.objects';
  execute 'drop policy if exists dateien_kopie_nicht_einfuegen on storage.objects';
  execute 'drop policy if exists dateien_kopie_nicht_aendern on storage.objects';
  execute 'drop policy if exists dateien_kopie_nicht_loeschen on storage.objects';
end $$;
drop policy if exists dateien_kopie_nicht_einfuegen on public.app_state;
drop function if exists public.dateien_kopie_stand(text, integer);
drop function if exists public.dateien_kopie_darf();
delete from public.tabellen_klassen where tabelle = 'dateien_kopie_konten';
drop table if exists public.dateien_kopie_konten;
