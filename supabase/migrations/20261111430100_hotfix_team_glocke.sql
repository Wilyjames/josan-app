-- =============================================================================
-- HOTFIX 11.11.2026 · A.hotfix-team-glocke — « Les notifications des messages
-- de Team doivent arriver à la cloche. » DERRIÈRE DEUX INTERRUPTEURS AUS.
-- Rejouable (create or replace, drop trigger if exists). Aucune donnée écrite.
-- =============================================================================
-- CONSTAT : team_gruppe_senden (260300), team_gruppe_dringend_senden (270300),
--  team_gruppe_zitat_senden (423021), team_anhang_senden (410000),
--  team_alle_senden / team_alle_zitat_senden (260600, 111000) écrivent le
--  message et ne posent AUCUNE cloche — seule l'Unterweisung mit
--  Lesebestätigung sonne (260300). Mesure prod (A) : aucun typ team_* sur 7 jours.
-- CORRECTION, sans redéfinir aucune des portes : deux déclencheurs AFTER INSERT.
--  ① team_gruppen_nachrichten — read_from["glocke:team_gruppe"] = "an" ;
--  ② team_alle_nachrichten    — read_from["glocke:team_alle"]   = "an".
--  DESTINATAIRES : chaque AUTRE membre (jamais l'auteur) ; compte actif
--   (team_gruppe_konto / team_alle_mitglied : actif, pas un Testkonto) ;
--   adhésion non sortie (ausgetreten_am null) ; pas celui qui a ARCHIVÉ cette
--   conversation (team_chat_archiv, zeile 'g:<gruppe>' / 'alle'). Sourdine : les
--   groupes Team et Alle n'en ont pas (seuls le groupe Dispo et les DM en ont,
--   dispo_gruppe_stumm / dispo_dm_stumm, inchangés).
--  REGROUPEMENT : UNE entrée par (conversation, destinataire) — quelle_id
--   'tgn:<gruppe>:konto:<p>' / 'tan:alle:konto:<p>'. Chaque message la met à jour
--   par notification_upsert (ziel.nachricht change → la ligne redevient non lue,
--   remonte en tête, le push se réarme selon les réglages existants).
--  CONTENU : typ team_nachricht, titre = nom du groupe (« Alle »), texte
--   « Neue Nachricht von <Vorname> » — JAMAIS le texte du message.
--   ziel { dispoTeam: 'g:<gruppe>' | 'alle', team: { art, gruppeId }, nachricht }
--   → le bureau ouvre le fil (KommTeam, dtZielFaden), le Mitarbeiter aussi.
--  L'Unterweisung mit Lesebestätigung est sautée : 260300 la sonne déjà.
--  ⚠ 111800 (glocke_fremde_fest, AUS) : s'il passe AN, la mise à jour d'une
--   entrée regroupée par un AUTRE expéditeur Mitarbeiter est sautée (l'entrée
--   reste, non mise à jour). Voir docs/schalter/glocke-team.md.
-- DROITS : aucun grant, aucune policy. Les deux fonctions ne sont exécutables
--  par personne (revoke all) : seul leur déclencheur les appelle.
-- L'interrupteur se lit dans app_config.read_from en direct (même forme que
--  komm_schalter_an, 423030) : aucune dépendance de pose.
-- ROLLBACK : drop trigger if exists trg_hotfix_team_glocke on public.team_gruppen_nachrichten ;
--  drop trigger if exists trg_hotfix_team_alle_glocke on public.team_alle_nachrichten ;
--  drop function if exists public.team_gruppe_glocke_nach(), public.team_alle_glocke_nach().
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
  if coalesce((select c.value ->> 'glocke:team_gruppe' from public.app_config c
                where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') <> 'an' then
    return null;                                                                   -- AUS
  end if;
  if coalesce(new.bestaetigung, false) or new.von is null then return null; end if;
  select g.name into v_name from public.team_gruppen g where g.id = new.gruppe;
  select public.dispo_anzeige_vorname(p.name, p.email) into v_von from public.profiles p where p.id = new.von;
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
  if coalesce((select c.value ->> 'glocke:team_alle' from public.app_config c
                where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') <> 'an' then
    return null;                                                                   -- AUS
  end if;
  if new.von is null then return null; end if;
  select public.dispo_anzeige_vorname(p.name, p.email) into v_von from public.profiles p where p.id = new.von;
  for m in select p.id from public.profiles p
            where p.id <> new.von and public.team_alle_mitglied(p.id)
              and not exists (select 1 from public.team_chat_archiv a
                               where a.profil = p.id and a.zeile = 'alle' and a.archiviert_am is not null) loop
    perform public.notification_upsert(m.id, 'team_nachricht', 'wichtig'::public.notification_prioritaet,
      'Alle', 'Neue Nachricht von ' || coalesce(v_von, 'Team'),
      jsonb_build_object('dispoTeam', 'alle', 'team', jsonb_build_object('art', 'alle'), 'nachricht', new.id),
      'tan:alle:konto:' || m.id::text, new.von);
  end loop;
  return null;
end $$;
revoke all on function public.team_alle_glocke_nach() from public, anon, authenticated;

drop trigger if exists trg_hotfix_team_alle_glocke on public.team_alle_nachrichten;
create trigger trg_hotfix_team_alle_glocke after insert on public.team_alle_nachrichten
  for each row execute function public.team_alle_glocke_nach();
