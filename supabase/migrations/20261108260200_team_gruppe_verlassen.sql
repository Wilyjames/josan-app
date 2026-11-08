-- =============================================================================
-- LAUF 4 · B.k7-r · Team MA ↔ Dispo — « GRUPPE VERLASSEN », ARCHIVÉ (08.11.2026,
-- voie hotfix ; INTERACTIONS CH-06 « MANQUE SERVEUR » ; plage PROPOSÉE 260000, B).
-- =============================================================================
-- QUOI :
--  · team_gruppen_mitglieder gagne ausgetreten_am (null = membre). On ne SUPPRIME
--    plus une adhésion : on l'ARCHIVE (règle de Wilfrid : pas de DELETE, on archive).
--  · team_gruppe_verlassen(gruppe) : NUR die eigene Mitgliedschaft ; Mitglied
--    sonst 42501 ; der letzte Verwalter geht nicht (22023, wie mitglieder_setzen).
--    Seine Bestätigungen (Nachweise) bleiben : team_gruppen_meine_nachweise
--    liest weiter ses confirmations.
--  · mitglieder_setzen : p_weg ARCHIVE au lieu de DELETE ; p_hinzu réactive une
--    adhésion archivée (ausgetreten_am = null, nicht Verwalter, seit = now()).
--  · Toutes les lectures d'adhésion de 20261108203200 excluent l'archive :
--    team_gruppe_mitglied, team_gruppe_darf_verwalten, team_gruppen_meine
--    (compte + jointure), team_gruppe_lesen (liste des membres). Les autres
--    portes (senden, zurueckziehen, bestaetigen, kandidaten, 240400) passent par
--    team_gruppe_mitglied : elles suivent sans réécriture.
--  Le reste des fonctions est recopié À L'IDENTIQUE de 20261108203200.
-- DROITS : inchangés (mêmes revoke/grant). Aucun DELETE, aucun trigger.
-- Rejouable (if not exists / create or replace).
-- ROLLBACK : rejouer les cinq fonctions de 20261108203200 ;
--   drop function public.team_gruppe_verlassen(uuid) ;
--   la colonne reste (archive), sans effet une fois les fonctions rejouées
--   — sauf qu'un membre archivé redeviendrait membre : le noter à la pose.
-- Banc : src/__tests__/team-ma-dispo-k7/gruppe-verlassen-pglite.test.js (mutants à la fin).
-- =============================================================================

alter table public.team_gruppen_mitglieder add column if not exists ausgetreten_am timestamptz null;

create or replace function public.team_gruppe_mitglied(p_gruppe uuid, p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.team_gruppen_mitglieder m where m.gruppe = p_gruppe and m.profil = p_profil and m.ausgetreten_am is null);
$$;
revoke execute on function public.team_gruppe_mitglied(uuid, uuid) from public, anon, authenticated;
grant execute on function public.team_gruppe_mitglied(uuid, uuid) to service_role;

create or replace function public.team_gruppe_darf_verwalten(p_gruppe uuid, p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.hat_recht_fuer(p_profil, 'schreiben.chat_gruppen')
     and exists (select 1 from public.team_gruppen_mitglieder m
                  where m.gruppe = p_gruppe and m.profil = p_profil and m.verwalter and m.ausgetreten_am is null);
$$;
revoke execute on function public.team_gruppe_darf_verwalten(uuid, uuid) from public, anon, authenticated;
grant execute on function public.team_gruppe_darf_verwalten(uuid, uuid) to service_role;

create or replace function public.team_gruppe_mitglieder_setzen(p_gruppe uuid, p_hinzu uuid[] default '{}',
  p_weg uuid[] default '{}', p_verwalter uuid[] default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
begin
  if not public.team_gruppe_darf_verwalten(p_gruppe, ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if exists (select 1 from unnest(coalesce(p_hinzu, '{}')) x where not public.team_gruppe_konto(x)) then
    raise exception 'Mitglied nicht erlaubt' using errcode = '22023';
  end if;
  -- 260200 : une adhésion archivée revient (pas Verwalter, seit = maintenant) ; une active ne bouge pas.
  insert into public.team_gruppen_mitglieder as m (gruppe, profil)
    select distinct p_gruppe, x from unnest(coalesce(p_hinzu, '{}')) x
  on conflict (gruppe, profil) do update set ausgetreten_am = null, verwalter = false, seit = now()
    where m.ausgetreten_am is not null;
  -- 260200 : retirer = ARCHIVER (plus de DELETE).
  update public.team_gruppen_mitglieder m set ausgetreten_am = now(), verwalter = false
   where m.gruppe = p_gruppe and m.profil = any (coalesce(p_weg, '{}')) and m.ausgetreten_am is null;
  if p_verwalter is not null then
    update public.team_gruppen_mitglieder m set verwalter = (m.profil = any (p_verwalter))
     where m.gruppe = p_gruppe and m.ausgetreten_am is null;
  end if;
  if not exists (select 1 from public.team_gruppen_mitglieder m where m.gruppe = p_gruppe and m.verwalter and m.ausgetreten_am is null) then
    raise exception 'Eine Gruppe braucht mindestens einen Verwalter' using errcode = '22023';
  end if;
  update public.team_gruppen set geaendert_am = now() where id = p_gruppe;
end;
$$;
revoke execute on function public.team_gruppe_mitglieder_setzen(uuid, uuid[], uuid[], uuid[]) from public, anon;
grant execute on function public.team_gruppe_mitglieder_setzen(uuid, uuid[], uuid[], uuid[]) to authenticated, service_role;

create or replace function public.team_gruppen_meine()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
begin
  return jsonb_build_object(
    'darf_anlegen', public.hat_recht_fuer(ich, 'schreiben.chat_gruppen'),
    'gruppen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', g.id, 'name', g.name, 'typ', g.typ, 'bild', g.bild,
               'verwalter', public.team_gruppe_darf_verwalten(g.id, ich),
               'mitglieder', (select count(*) from public.team_gruppen_mitglieder x where x.gruppe = g.id and x.ausgetreten_am is null),
               'letzte', (select jsonb_build_object('text', case when n.zurueckgezogen is null then left(n.text, 160) end, 'am', n.am)
                            from public.team_gruppen_nachrichten n where n.gruppe = g.id order by n.am desc limit 1),
               'offen', (select count(*) from public.team_gruppen_nachrichten n
                          where n.gruppe = g.id and n.bestaetigung and n.zurueckgezogen is null and n.von is distinct from ich
                            and not exists (select 1 from public.team_gruppen_bestaetigungen b where b.nachricht = n.id and b.profil = ich)))
             order by g.name)
        from public.team_gruppen g
        join public.team_gruppen_mitglieder m on m.gruppe = g.id and m.profil = ich and m.ausgetreten_am is null), '[]'::jsonb));
end;
$$;
revoke execute on function public.team_gruppen_meine() from public, anon;
grant execute on function public.team_gruppen_meine() to authenticated, service_role;

create or replace function public.team_gruppe_lesen(p_gruppe uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  v   boolean;
begin
  if not public.team_gruppe_mitglied(p_gruppe, ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  v := public.team_gruppe_darf_verwalten(p_gruppe, ich);
  return (
    select jsonb_build_object(
      'id', g.id, 'name', g.name, 'typ', g.typ, 'bild', g.bild, 'verwalter', v,
      'mitglieder', coalesce((
        select jsonb_agg(jsonb_build_object('id', p.id, 'name', public.team_anzeige_name(p.name, p.email),
                 'verwalter', m.verwalter, 'ich', p.id = ich) order by m.verwalter desc, p.name)
          from public.team_gruppen_mitglieder m join public.profiles p on p.id = m.profil
         where m.gruppe = g.id and m.ausgetreten_am is null), '[]'::jsonb),
      'nachrichten', coalesce((
        select jsonb_agg(jsonb_build_object(
                 'id', n.id, 'am', n.am, 'mein', n.von = ich,
                 'wer', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = n.von), 'Kollege'),
                 'text', case when n.zurueckgezogen is null then n.text end,
                 'zurueckgezogen', n.zurueckgezogen is not null,
                 'bestaetigung', n.bestaetigung,
                 'bestaetigt', exists (select 1 from public.team_gruppen_bestaetigungen b where b.nachricht = n.id and b.profil = ich),
                 'bestaetigt_zahl', (select count(*) from public.team_gruppen_bestaetigungen b where b.nachricht = n.id),
                 -- wer bestätigt hat : nur der Verwalter und der Autor sehen die Namen
                 'bestaetigt_von', case when v or n.von = ich then coalesce((
                     select jsonb_agg(public.team_anzeige_name(p.name, p.email) order by b.am)
                       from public.team_gruppen_bestaetigungen b join public.profiles p on p.id = b.profil
                      where b.nachricht = n.id), '[]'::jsonb) end)
               order by n.am)
          from public.team_gruppen_nachrichten n where n.gruppe = g.id), '[]'::jsonb))
    from public.team_gruppen g where g.id = p_gruppe);
end;
$$;
revoke execute on function public.team_gruppe_lesen(uuid) from public, anon;

-- ------------------------------------------------------------
-- VERLASSEN : nur die eigene Mitgliedschaft ; archiviert, nie gelöscht.
-- ------------------------------------------------------------
create or replace function public.team_gruppe_verlassen(p_gruppe uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  v_verwalter boolean;
begin
  select m.verwalter into v_verwalter from public.team_gruppen_mitglieder m
   where m.gruppe = p_gruppe and m.profil = ich and m.ausgetreten_am is null
   for update;
  if not found then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if v_verwalter and not exists (select 1 from public.team_gruppen_mitglieder m
                                  where m.gruppe = p_gruppe and m.verwalter and m.ausgetreten_am is null and m.profil <> ich) then
    raise exception 'Eine Gruppe braucht mindestens einen Verwalter' using errcode = '22023';
  end if;
  update public.team_gruppen_mitglieder m set ausgetreten_am = now(), verwalter = false
   where m.gruppe = p_gruppe and m.profil = ich and m.ausgetreten_am is null;
  update public.team_gruppen set geaendert_am = now() where id = p_gruppe;
  return true;
end;
$$;
revoke execute on function public.team_gruppe_verlassen(uuid) from public, anon;
grant execute on function public.team_gruppe_verlassen(uuid) to authenticated, service_role;
