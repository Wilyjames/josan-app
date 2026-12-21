-- HOTFIX 18.11 : envoi « Alle » refusé (42501 « Nur gelesen_am/bestaetigt_am … »).
-- La cloche team_alle_glocke_nach met à jour l'avis existant (quelle_id tan:alle:konto:<id>)
-- au nom de l'expéditeur ; notification_update_schutz refuse cette mise à jour, et tout l'envoi
-- est annulé. Correctif en avant : l'écriture de la cloche est interne (josan.intern = on),
-- puis la valeur précédente est rendue. Aucune donnée touchée, aucun DELETE.
create or replace function public.team_alle_glocke_nach()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  m      record;
  v_von  text;
  v_alt  text := coalesce(current_setting('josan.intern', true), '');
begin
  if coalesce((select c.value ->> 'glocke:team_alle' from public.app_config c
                where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') <> 'an' then
    return null;                                                                   -- AUS
  end if;
  if new.von is null then return null; end if;
  select public.dispo_anzeige_vorname(p.name, p.email) into v_von from public.profiles p where p.id = new.von;
  perform set_config('josan.intern', 'on', true);
  for m in select p.id from public.profiles p
            where p.id <> new.von and public.team_alle_mitglied(p.id)
              and not exists (select 1 from public.team_chat_archiv a
                               where a.profil = p.id and a.zeile = 'alle' and a.archiviert_am is not null) loop
    perform public.notification_upsert(m.id, 'team_nachricht', 'wichtig'::public.notification_prioritaet,
      'Alle', 'Neue Nachricht von ' || coalesce(v_von, 'Team'),
      jsonb_build_object('dispoTeam', 'alle', 'team', jsonb_build_object('art', 'alle'), 'nachricht', new.id),
      'tan:alle:konto:' || m.id::text, new.von);
  end loop;
  perform set_config('josan.intern', v_alt, true);
  return null;
end $function$;
