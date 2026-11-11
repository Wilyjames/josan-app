-- =============================================================================
-- M2.s-komm · S-KOMM-06 (11.11.2026) — un groupe Team garde un Verwalter QUI PEUT
-- gérer. DERRIÈRE UN INTERRUPTEUR AUS : rien ne change tant qu'il n'est pas basculé.
-- =============================================================================
-- CONSTAT (20261108260200_team_gruppe_verlassen.sql:87 et :191) : la garde « au
--  moins un Verwalter » compte toute ligne verwalter = true. Or gérer exige AUSSI
--  le droit schreiben.chat_gruppen (team_gruppe_darf_verwalten). Si le seul
--  Verwalter coché est un Mitarbeiter (ou un compte désactivé), la garde passe et
--  PLUS PERSONNE ne peut renommer le groupe ni changer ses membres : groupe
--  orphelin, sans retour par l'app. L'écran le permet (cases Verwalter libres).
-- QUOI :
--  ① public.komm_schalter_an(text) : lecteur d'interrupteur du poste.
--    app_config.read_from[<clé>] = "an" ; absent / autre = AUS.
--  ② team_gruppe_mitglieder_setzen et team_gruppe_verlassen : interrupteur
--    « team:verwalter_wirksam » AN → la garde exige un Verwalter restant qui peut
--    réellement gérer (team_gruppe_darf_verwalten). AUS → garde d'avant, à l'octet.
-- POURQUOI UN INTERRUPTEUR : la garde refuse un geste aujourd'hui accepté (22023).
--  Fiche : docs/schalter/team-verwalter-wirksam.md.
-- DROITS : inchangés. Aucune donnée écrite par la migration ; les groupes déjà
--  orphelins ne sont pas réparés ici (comptage à demander à A, voir la fiche).
-- ROLLBACK : rejouer les deux blocs de 20261108260200 ;
--   drop function if exists public.komm_schalter_an(text);
-- Banc : src/__tests__/m2-s-komm/s-komm-06-verwalter-wirksam-pglite.test.js
-- =============================================================================

create or replace function public.komm_schalter_an(p_schluessel text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> p_schluessel = 'an'
                     from public.app_config c
                    where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), false);
$$;
comment on function public.komm_schalter_an(text) is
  'M2.s-komm (11.11.2026) : interrupteur serveur du domaine communication. app_config.read_from[<clé>] = "an" ; absent = AUS.';
revoke all on function public.komm_schalter_an(text) from public, anon, authenticated;
grant execute on function public.komm_schalter_an(text) to service_role;

create or replace function public.team_gruppe_mitglieder_setzen(p_gruppe uuid, p_hinzu uuid[] default '{}', p_weg uuid[] default '{}', p_verwalter uuid[] default null)
returns void
language plpgsql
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
  -- S-KOMM-06 (interrupteur) : un Verwalter coché qui ne peut pas gérer ne compte pas.
  if public.komm_schalter_an('team:verwalter_wirksam')
     and not exists (select 1 from public.team_gruppen_mitglieder m
                      where m.gruppe = p_gruppe and m.verwalter and m.ausgetreten_am is null
                        and public.team_gruppe_darf_verwalten(p_gruppe, m.profil)) then
    raise exception 'Eine Gruppe braucht mindestens einen Verwalter' using errcode = '22023';
  end if;
  update public.team_gruppen set geaendert_am = now() where id = p_gruppe;
end;
$$;

create or replace function public.team_gruppe_verlassen(p_gruppe uuid)
returns boolean
language plpgsql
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
  -- S-KOMM-06 (interrupteur) : celui qui PEUT gérer ne part que s'il reste quelqu'un qui le peut.
  if public.komm_schalter_an('team:verwalter_wirksam')
     and public.team_gruppe_darf_verwalten(p_gruppe, ich)
     and not exists (select 1 from public.team_gruppen_mitglieder m
                      where m.gruppe = p_gruppe and m.verwalter and m.ausgetreten_am is null and m.profil <> ich
                        and public.team_gruppe_darf_verwalten(p_gruppe, m.profil)) then
    raise exception 'Eine Gruppe braucht mindestens einen Verwalter' using errcode = '22023';
  end if;
  update public.team_gruppen_mitglieder m set ausgetreten_am = now(), verwalter = false
   where m.gruppe = p_gruppe and m.profil = ich and m.ausgetreten_am is null;
  update public.team_gruppen set geaendert_am = now() where id = p_gruppe;
  return true;
end;
$$;
