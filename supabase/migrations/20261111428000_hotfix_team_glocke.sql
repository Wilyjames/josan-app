-- =============================================================================
-- HOTFIX 11.11.2026 · A.hotfix-team-glocke — « Les notifications des messages
-- de Team doivent arriver à la cloche. » DERRIÈRE DEUX INTERRUPTEURS AUS.
-- =============================================================================
-- CONSTAT : team_gruppe_senden (260300), team_gruppe_dringend_senden (270300),
--  team_gruppe_zitat_senden (423021), team_anhang_senden (410000) et
--  team_alle_senden / team_alle_zitat_senden (260600, 111000) écrivent le
--  message et ne posent AUCUNE cloche — seule l'Unterweisung mit
--  Lesebestätigung sonne (260300). Mesure prod : aucun typ team_* sur 7 jours.
-- CORRECTION, sans redéfinir aucune des portes : deux déclencheurs AFTER INSERT.
--  ① team_gruppen_nachrichten — interrupteur read_from["glocke:team_gruppe"]="an" :
--     chaque AUTRE membre (adhésion non sortie, compte Team actif via
--     team_gruppe_konto) reçoit typ dispo_nachricht, « Team · <Gruppe> »,
--     « Neue Nachricht von <Vorname> » — JAMAIS le texte du message ;
--     quelle_id 'tg:<id>:konto:<profil>' (même clé que l'Unterweisung : un seul
--     avis par message et par personne). Une Nachricht mit Lesebestätigung est
--     sautée : 260300 la sonne déjà (team_unterweisung).
--  ② team_alle_nachrichten — interrupteur read_from["glocke:team_alle"]="an" :
--     chaque autre membre d'Alle (team_alle_mitglied), quelle 'ta:<id>:konto:<p>'.
--  ziel : { dispoTeam: 'g:<gruppe>' | 'alle', team: { art, gruppeId } } — le
--   bureau ouvre le fil (KommTeam, dtZielFaden), le Mitarbeiter aussi (Für dich).
--  L'auteur ne se notifie jamais (profil <> new.von). Un non-membre ne reçoit rien.
-- DROITS : aucun grant, aucune policy. Les deux fonctions ne sont exécutables
--  que par leur déclencheur (revoke all). Aucune donnée écrite par la migration.
-- Lit app_config.read_from en direct (même forme que komm_schalter_an, 423030) : aucune dépendance.
-- ROLLBACK : drop trigger trg_hotfix_team_glocke on public.team_gruppen_nachrichten ;
--  drop trigger trg_hotfix_team_alle_glocke on public.team_alle_nachrichten ;
--  drop function public.team_gruppe_glocke_nach(), public.team_alle_glocke_nach().
-- Banc : src/__tests__/hotfix-team-glocke-1111/
-- =============================================================================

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
begin
  if coalesce((select c.value ->> 'glocke:team_gruppe' from public.app_config c where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') <> 'an' then return null; end if;   -- AUS
  if coalesce(new.bestaetigung, false) or new.von is null then return null; end if;
  select g.name into v_name from public.team_gruppen g where g.id = new.gruppe;
  select public.dispo_anzeige_vorname(p.name, p.email) into v_von from public.profiles p where p.id = new.von;
  for m in select x.profil from public.team_gruppen_mitglieder x
            where x.gruppe = new.gruppe and x.ausgetreten_am is null and x.profil <> new.von
              and public.team_gruppe_konto(x.profil) loop
    perform public.notification_upsert(m.profil, 'dispo_nachricht', 'wichtig'::public.notification_prioritaet,
      'Team · ' || coalesce(v_name, 'Gruppe'), 'Neue Nachricht von ' || coalesce(v_von, 'Team'),
      jsonb_build_object('dispoTeam', 'g:' || new.gruppe::text,
                         'team', jsonb_build_object('art', 'gruppe', 'gruppeId', new.gruppe)),
      'tg:' || new.id || ':konto:' || m.profil::text, new.von);
  end loop;
  return null;
end $$;
revoke all on function public.team_gruppe_glocke_nach() from public, anon, authenticated;

drop trigger if exists trg_hotfix_team_glocke on public.team_gruppen_nachrichten;
create trigger trg_hotfix_team_glocke after insert on public.team_gruppen_nachrichten
  for each row execute function public.team_gruppe_glocke_nach();

create or replace function public.team_alle_glocke_nach()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  m      record;
  v_von  text;
begin
  if coalesce((select c.value ->> 'glocke:team_alle' from public.app_config c where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') <> 'an' then return null; end if;     -- AUS
  select public.dispo_anzeige_vorname(p.name, p.email) into v_von from public.profiles p where p.id = new.von;
  for m in select p.id from public.profiles p
            where p.id <> new.von and public.team_alle_mitglied(p.id) loop
    perform public.notification_upsert(m.id, 'dispo_nachricht', 'wichtig'::public.notification_prioritaet,
      'Team · Alle', 'Neue Nachricht von ' || coalesce(v_von, 'Team'),
      jsonb_build_object('dispoTeam', 'alle', 'team', jsonb_build_object('art', 'alle')),
      'ta:' || new.id || ':konto:' || m.id::text, new.von);
  end loop;
  return null;
end $$;
revoke all on function public.team_alle_glocke_nach() from public, anon, authenticated;

drop trigger if exists trg_hotfix_team_alle_glocke on public.team_alle_nachrichten;
create trigger trg_hotfix_team_alle_glocke after insert on public.team_alle_nachrichten
  for each row execute function public.team_alle_glocke_nach();
