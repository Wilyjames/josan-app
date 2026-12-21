-- =============================================================================
-- HOTFIX 18.11.2026 · HF-GLOCKE-ZIEL — côté MA, un clic sur la cloche d'un groupe Team ou
-- d'« Alle » ouvrait « Heute » au lieu de Team (R9 M6, staging, 390).
--
-- CONSTAT : le ziel posé par team_gruppe_glocke_nach / team_alle_glocke_nach
--  ({ dispoTeam, team: { art, gruppeId }, nachricht }) n'a pas de « tab ». Le routeur de la
--  cloche du Mitarbeiter (notifications/maZiel.js, maZielTab) ouvre l'onglet ziel.tab s'il
--  existe (MA_TABS), sinon … « heute ». Les autres cloches MA portent leur onglet
--  (Aushang → { tab: "chat" }, Schicht → { tab: "plan" }). L'onglet Team du MA s'appelle
--  « chat » (MA_LEISTE : heute, plan, stunden, chat, tank, material).
-- CORRECTION :
--  ① les deux fonctions (base : 20261118120000, mot pour mot) ajoutent 'tab': 'chat' au ziel.
--    Le bureau n'en tient pas compte (App.jsx oeffneZiel : dispoTeam sans view → le fil) ;
--    team.gruppeId reste, et le client MA l'utilise pour ouvrir LE groupe (même livraison) ;
--  ② reprise ciblée : les lignes tgn:/tan: (typ team_nachricht, clé = destinataire) dont le
--    ziel est un objet sans « tab » reçoivent 'tab': 'chat'. Rien d'autre ne change (ni lu,
--    ni date, ni adresse, ni push). Aucun DELETE.
-- Défaut pur → pas d'interrupteur ; glocke:team_gruppe / glocke:team_alle inchangés.
-- Triggers touchés par l'UPDATE du seul ziel : trg_00_schutz (josan.intern = on → admis),
--  trg_05_dispo_dm_stumm (dispo_nachricht seulement), trg_10_waechter_recht, trg_90_updated_at.
--  trg_01 (absender inchangé), trg_10_sichtbar_ab (daten inchangé), trg_80 (gelesen_am
--  inchangé) ne partent pas.
-- Rejouable (create or replace ; la reprise ne trouve plus rien la 2e fois).
-- ROLLBACK : rejouer les fonctions de 20261118120000 (les lignes reprises gardent leur onglet).
-- Banc : src/__tests__/hotfix-team-glocke-ziel-1118/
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
  v_alt   text := coalesce(current_setting('josan.intern', true), '');
  v_q     text;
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
    v_q := 'tgn:' || new.gruppe::text || ':konto:' || m.profil::text;
    perform public.notification_upsert(m.profil, 'team_nachricht', 'wichtig'::public.notification_prioritaet,
      coalesce(v_name, 'Gruppe'), 'Neue Nachricht von ' || coalesce(v_von, 'Team'),
      jsonb_build_object('tab', 'chat', 'dispoTeam', 'g:' || new.gruppe::text,
                         'team', jsonb_build_object('art', 'gruppe', 'gruppeId', new.gruppe),
                         'nachricht', new.id),
      v_q, new.von);
    -- HF-GLOCKE-AN : l'adresse personnelle du destinataire (Q21), sinon aucun panneau ne la livre
    update public.notifications n set an = 'konto:' || m.profil::text
     where n.empfaenger_id = m.profil and n.quelle_id = v_q
       and n.an is distinct from 'konto:' || m.profil::text;
  end loop;
  perform set_config('josan.intern', v_alt, true);
  return null;
end $$;
revoke all on function public.team_gruppe_glocke_nach() from public, anon, authenticated;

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
  v_q    text;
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
    v_q := 'tan:alle:konto:' || m.id::text;
    perform public.notification_upsert(m.id, 'team_nachricht', 'wichtig'::public.notification_prioritaet,
      'Alle', 'Neue Nachricht von ' || coalesce(v_von, 'Team'),
      jsonb_build_object('tab', 'chat', 'dispoTeam', 'alle', 'team', jsonb_build_object('art', 'alle'), 'nachricht', new.id),
      v_q, new.von);
    -- HF-GLOCKE-AN : l'adresse personnelle du destinataire (Q21), sinon aucun panneau ne la livre
    update public.notifications n set an = 'konto:' || m.id::text
     where n.empfaenger_id = m.id and n.quelle_id = v_q
       and n.an is distinct from 'konto:' || m.id::text;
  end loop;
  perform set_config('josan.intern', v_alt, true);
  return null;
end $function$;
revoke all on function public.team_alle_glocke_nach() from public, anon, authenticated;

-- ② reprise ciblée du ziel (aucun DELETE)
do $$
declare v_alt text := coalesce(current_setting('josan.intern', true), '');
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set ziel = n.ziel || jsonb_build_object('tab', 'chat')
   where n.typ = 'team_nachricht'
     and n.empfaenger_id is not null
     and jsonb_typeof(n.ziel) = 'object'
     and not (n.ziel ? 'tab')
     and (n.quelle_id like ('tgn:%:konto:' || n.empfaenger_id::text)
          or n.quelle_id = ('tan:alle:konto:' || n.empfaenger_id::text));
  perform set_config('josan.intern', v_alt, true);
end $$;
