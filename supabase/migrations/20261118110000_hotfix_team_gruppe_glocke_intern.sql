-- HOTFIX 18.11 : dans un groupe Team, le 2e message vers un même destinataire est refusé
-- (42501 « Nur gelesen_am/bestaetigt_am dürfen vom Empfänger geändert werden ») tant que la
-- cloche du 1er n'est pas lue. La cloche team_gruppe_glocke_nach met à jour l'avis existant
-- (quelle_id tgn:<gruppe>:konto:<id>) au nom de l'expéditeur ; notification_update_schutz
-- refuse cette mise à jour, et tout l'envoi est annulé. Même cause et même remède que
-- 20261118100000 (Alle) : l'écriture de la cloche est interne (josan.intern = on), puis la
-- valeur précédente est rendue. Aucune donnée touchée, aucun DELETE, trigger inchangé.
-- ROLLBACK : rejouer la fonction de 20261111430100_hotfix_team_glocke.sql.
create or replace function public.team_gruppe_glocke_nach()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  m       record;
  v_name  text;
  v_von   text;
  v_alt   text := coalesce(current_setting('josan.intern', true), '');
begin
  if coalesce((select c.value ->> 'glocke:team_gruppe' from public.app_config c
                where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') <> 'an' then
    return null;                                                                   -- AUS
  end if;
  if coalesce(new.bestaetigung, false) or new.von is null then return null; end if;
  select g.name into v_name from public.team_gruppen g where g.id = new.gruppe;
  select public.dispo_anzeige_vorname(p.name, p.email) into v_von from public.profiles p where p.id = new.von;
  perform set_config('josan.intern', 'on', true);
  for m in select x.profil from public.team_gruppen_mitglieder x
            where x.gruppe = new.gruppe and x.ausgetreten_am is null and x.profil <> new.von
              and public.team_gruppe_konto(x.profil)
              and not exists (select 1 from public.team_chat_archiv a
                               where a.profil = x.profil and a.zeile = 'g:' || new.gruppe::text
                                 and a.archiviert_am is not null) loop
    perform public.notification_upsert(m.profil, 'team_nachricht', 'wichtig'::public.notification_prioritaet,
      coalesce(v_name, 'Gruppe'), 'Neue Nachricht von ' || coalesce(v_von, 'Team'),
      jsonb_build_object('dispoTeam', 'g:' || new.gruppe::text,
                         'team', jsonb_build_object('art', 'gruppe', 'gruppeId', new.gruppe),
                         'nachricht', new.id),
      'tgn:' || new.gruppe::text || ':konto:' || m.profil::text, new.von);
  end loop;
  perform set_config('josan.intern', v_alt, true);
  return null;
end $$;
revoke all on function public.team_gruppe_glocke_nach() from public, anon, authenticated;
