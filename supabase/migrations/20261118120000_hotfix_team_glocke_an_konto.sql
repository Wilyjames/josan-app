-- =============================================================================
-- HOTFIX 18.11.2026 · HF-GLOCKE-AN — la cloche d'un groupe Team et d'« Alle »
-- n'apparaît dans AUCUN panneau.
--
-- CONSTAT (R9 staging, comptes inventés) : team_gruppe_glocke_nach et
--  team_alle_glocke_nach écrivent par notification_upsert, qui n'a pas de
--  paramètre « an » : la ligne naît avec an = NULL. Le client ne livre une ligne
--  que si son adresse est connue (notifications/logic.js, passtZuWho :
--  konto:<id> / ma:<id> / ma:* / dispo[:<profil>]) — règle stricte A5 / Q21,
--  voulue. La ligne est donc lue (GET /notifications) puis écartée :
--  « Keine Benachrichtigungen » chez le MA comme au bureau.
-- LA FAUTE EST AU SERVEUR : toutes les autres cloches serveur écrivent « an »
--  (glocke_senden, a2m_uk_glocke_ma, waechter_*, ks_schaetzung…). Ces deux-là
--  sont des cloches PERSONNELLES (quelle_id …:konto:<profil>) : leur adresse est
--  konto:<profil> (KONTO_PRAEFIX, kontoAdresse — Q21), que le panneau du MA
--  (App.jsx, who.kontoId) et celui du bureau (glockeWer.kontoId) reçoivent.
-- CORRECTION, la plus petite :
--  ① les deux fonctions de déclencheur (bases : 20261118110000 pour le groupe,
--    20261118100000 pour Alle, mot pour mot) posent an = 'konto:<profil>' sur
--    LEUR ligne juste après notification_upsert, sous le même josan.intern = on,
--    et seulement si an diffère (une fois par ligne ; ensuite rien ne s'écrit) ;
--  ② reprise des lignes déjà écrites : UPDATE ciblé (typ team_nachricht,
--    quelle_id tgn:<gruppe>:konto:<empfaenger> ou tan:alle:konto:<empfaenger>,
--    an NULL, et le compte de la clé = le destinataire de la ligne). Rien d'autre :
--    ni lu, ni date, ni push, ni expéditeur ne changent. Aucun DELETE.
-- Défaut pur → pas d'interrupteur ; les interrupteurs glocke:team_gruppe /
--  glocke:team_alle restent ce qu'ils sont (AUS → rien ne s'écrit, comme avant).
-- Triggers de notifications touchés par l'UPDATE de « an » seul : trg_00_schutz
--  (josan.intern = on → admis), trg_05_dispo_dm_stumm (typ dispo_nachricht
--  seulement), trg_10_waechter_recht, trg_90_updated_at. trg_01_fremder_absender_fest
--  ne se déclenche pas (absender_id inchangé), trg_80_lesestand_folgt non plus
--  (gelesen_am inchangé).
-- Rejouable (create or replace ; l'UPDATE ne trouve plus rien la 2e fois).
-- ROLLBACK : rejouer les fonctions de 20261118110000 et 20261118100000 (les
--  lignes reprises gardent leur adresse : c'est la bonne).
-- Banc : src/__tests__/hotfix-team-glocke-an-1118/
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
      jsonb_build_object('dispoTeam', 'g:' || new.gruppe::text,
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
      jsonb_build_object('dispoTeam', 'alle', 'team', jsonb_build_object('art', 'alle'), 'nachricht', new.id),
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

-- ② reprise ciblée des lignes déjà écrites sans adresse (aucun DELETE)
do $$
declare v_alt text := coalesce(current_setting('josan.intern', true), '');
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set an = 'konto:' || n.empfaenger_id::text
   where n.an is null
     and n.typ = 'team_nachricht'
     and n.empfaenger_id is not null
     and (n.quelle_id like ('tgn:%:konto:' || n.empfaenger_id::text)
          or n.quelle_id = ('tan:alle:konto:' || n.empfaenger_id::text));
  perform set_config('josan.intern', v_alt, true);
end $$;
