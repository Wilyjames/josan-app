-- =============================================================================
-- 20261224016100_komm_rueckweg_1224 · JUMEAU-2 (24.12.2026, COORD : « écris le Rückgängig dans la porte de chaque geste »).
-- CONSTAT : neuf gestes du chat d'équipe n'avaient aucun retour au serveur (erledigt markieren, Schulung archivieren, Gruppe verlassen, Umfrage
--   beenden, Nachricht löschen, Anforderung zurückziehen, Gruppe anlegen) : le Zwilling ne pouvait les faire qu'après un Ja, sans pouvoir défaire.
-- ICI : une table fermée et trois portes.
--   · komm_mit_rueckweg(art, objekt, text) : appelle LA fonction de toujours (mêmes droits, même effet) et note ce qu'elle vient de changer.
--     Rien changé (déjà fait) → pas de note, rien à reprendre.
--   · komm_gruppe_angelegt(gruppe)         : note une Gruppe que la personne vient de créer.
--   · komm_zurueck(nummer)                 : la même personne reprend CE geste, une fois, et seulement s'il est encore tel qu'elle l'a laissé ;
--     sinon « Inzwischen geändert » (PT409) et rien ne bouge. Une personne retirée d'une Gruppe par un autre n'y revient pas par ici.
-- Une Anforderung reprise rallume les cloches qu'elle avait éteintes, sans nouveau Push. Une Gruppe créée par erreur se vide seulement si
-- personne n'y a écrit ; rien n'est effacé.
-- CLÉ : aucune. INVERSE : supabase/rollback/20261224016100_komm_rueckweg_1224_inverse.sql · BANC : src/__tests__/jumeau2-1224/komm-rueckweg-pglite.test.js
-- =============================================================================
create table if not exists public.komm_rueckweg (
  id        uuid primary key default gen_random_uuid(),
  profil    uuid not null,
  art       text not null,
  objekt    text not null,
  am        timestamptz not null default now(),
  stand     jsonb not null default '{}'::jsonb,
  zurueck_am timestamptz
);
comment on table public.komm_rueckweg is 'JUMEAU-2 (24.12.2026) : ein Schritt im Team-Chat, den dieselbe Person zurücknehmen kann. Nur über komm_mit_rueckweg / komm_gruppe_angelegt / komm_zurueck.';
alter table public.komm_rueckweg enable row level security;
revoke all on table public.komm_rueckweg from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
    ('komm_rueckweg', 'betrieb', 'JUMEAU-2 (24.12.2026) : was ein Schritt im Team-Chat geändert hat, damit dieselbe Person ihn zurücknehmen kann (Kennungen, keine Texte).', null, 0)
  on conflict (tabelle) do nothing;
end $kl$;

create or replace function public.komm_mit_rueckweg(p_art text, p_objekt text, p_text text default null)
returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare
  ich     uuid := (select auth.uid());
  v_getan boolean;
  v_stand jsonb := '{}'::jsonb;
  v_id    uuid;
begin
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  -- la fonction appelée juge le droit ; ici on relit seulement si CE geste a changé quelque chose
  case p_art
    when 'alle_erledigt' then v_getan := public.team_alle_erledigt_setzen(p_objekt);
    when 'gruppe_erledigt' then v_getan := public.dispo_gruppe_erledigt_setzen(p_objekt);
    when 'schulung_archiviert' then
      perform public.team_schulung_archivieren(p_objekt);
      v_getan := exists (select 1 from public.team_schulungen s where s.id = p_objekt and s.archiviert_am = now() and s.archiviert_von = ich);
    when 'umfrage_beendet' then
      perform public.dispo_chat_umfrage_schliessen(p_objekt);
      v_getan := exists (select 1 from public.ma_chat_umfragen u where u.id = p_objekt and u.von = ich and u.geschlossen_am = now());
    when 'gruppe_verlassen' then
      select jsonb_build_object('verwalter', m.verwalter) into v_stand from public.team_gruppen_mitglieder m
       where m.gruppe = p_objekt::uuid and m.profil = ich and m.ausgetreten_am is null;
      v_getan := public.team_gruppe_verlassen(p_objekt::uuid);
    when 'alle_geloescht' then v_getan := public.team_alle_zurueckziehen(p_objekt);
    when 'alle_entfernt' then
      select jsonb_build_object('vorher', n.zurueckgezogen_am) into v_stand from public.team_alle_nachrichten n where n.id = p_objekt;
      v_getan := public.team_alle_entfernen(p_objekt, p_text);
    when 'gruppe_nachricht_geloescht' then
      perform public.team_gruppe_zurueckziehen(p_objekt);
      v_getan := exists (select 1 from public.team_gruppen_nachrichten n where n.id = p_objekt and n.von = ich and n.zurueckgezogen = now());
    when 'anforderung_zurueckgezogen' then v_getan := public.team_anforderung_zurueckziehen(p_objekt);
    else raise exception 'Unbekannter Schritt' using errcode = '22023';
  end case;
  if v_getan is not true then return null; end if;
  insert into public.komm_rueckweg (profil, art, objekt, stand) values (ich, p_art, p_objekt, coalesce(v_stand, '{}'::jsonb)) returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.komm_gruppe_angelegt(p_gruppe uuid)
returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare
  ich  uuid := public.team_gruppe_ich();
  v_id uuid;
begin
  if not exists (select 1 from public.team_gruppen g where g.id = p_gruppe and g.erstellt_von = ich and g.erstellt_am > now() - interval '1 hour') then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  insert into public.komm_rueckweg (profil, art, objekt) values (ich, 'gruppe_angelegt', p_gruppe::text) returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.komm_zurueck(p_id uuid)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := (select auth.uid());
  r   public.komm_rueckweg;
  n   integer := 0;
begin
  select * into r from public.komm_rueckweg x where x.id = p_id and x.profil = ich for update;
  if ich is null or not found then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if r.zurueck_am is not null then return true; end if;   -- le même appel, rejoué
  case r.art
    when 'alle_erledigt' then delete from public.team_alle_erledigt e where e.nachricht_id = r.objekt and e.profil = ich;
    when 'gruppe_erledigt' then delete from public.dispo_gruppe_erledigt e where e.nachricht_id = r.objekt and e.profil = ich;
    when 'schulung_archiviert' then
      if not public.team_schulung_buero(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
      update public.team_schulungen s set archiviert_am = null, archiviert_von = null where s.id = r.objekt and s.archiviert_am = r.am;
    when 'umfrage_beendet' then update public.ma_chat_umfragen u set geschlossen_am = null where u.id = r.objekt and u.von = ich and u.geschlossen_am = r.am;
    when 'gruppe_verlassen' then
      update public.team_gruppen_mitglieder m set ausgetreten_am = null, verwalter = coalesce((r.stand ->> 'verwalter')::boolean, false)
       where m.gruppe = r.objekt::uuid and m.profil = ich and m.ausgetreten_am = r.am;
    when 'alle_geloescht' then
      update public.team_alle_nachrichten x set zurueckgezogen_am = null where x.id = r.objekt and x.von = ich and x.zurueckgezogen_am = r.am and x.entfernt_am is null;
    when 'alle_entfernt' then
      if not public.hat_recht('sonder.vollzugriff') then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
      update public.team_alle_nachrichten x set entfernt_am = null, entfernt_von = null, zurueckgezogen_am = (r.stand ->> 'vorher')::timestamptz
       where x.id = r.objekt and x.entfernt_am = r.am and x.entfernt_von = ich;
    when 'gruppe_nachricht_geloescht' then
      update public.team_gruppen_nachrichten x set zurueckgezogen = null
       where x.id = r.objekt and x.von = ich and x.zurueckgezogen = r.am and public.team_gruppe_mitglied(x.gruppe, ich);
    when 'anforderung_zurueckgezogen' then
      if exists (select 1 from public.team_anforderung a where a.id = r.objekt and a.frist <= now()) then
        raise exception 'Die Frist ist vorbei. Nichts zurückgenommen.' using errcode = 'PT409';
      end if;
      update public.team_anforderung a set zurueckgezogen_am = null where a.id = r.objekt and a.von = ich and a.zurueckgezogen_am = r.am;
      get diagnostics n = row_count;
      if n > 0 then
        update public.notifications x set zurueckgezogen_am = null
         where x.typ = 'team_anforderung' and x.ziel ->> 'anforderung' = r.objekt and x.zurueckgezogen_am = r.am;
        insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion) values (r.objekt, ich, 'gestellt');
        n := 1;
      end if;
    when 'gruppe_angelegt' then
      if exists (select 1 from public.team_gruppen_nachrichten x where x.gruppe = r.objekt::uuid) then
        raise exception 'In der Gruppe wurde schon geschrieben. Sie bleibt.' using errcode = 'PT409';
      end if;
      update public.team_gruppen_mitglieder m set ausgetreten_am = now(), verwalter = false
       where m.gruppe = r.objekt::uuid and m.ausgetreten_am is null and exists (select 1 from public.team_gruppen g where g.id = m.gruppe and g.erstellt_von = ich);
    else raise exception 'Unbekannter Schritt' using errcode = '22023';
  end case;
  if r.art <> 'anforderung_zurueckgezogen' then get diagnostics n = row_count; end if;
  if n = 0 then raise exception 'Inzwischen geändert: nichts zurückgenommen.' using errcode = 'PT409'; end if;
  update public.komm_rueckweg x set zurueck_am = now() where x.id = p_id;
  perform public.log_event('komm.zurueckgenommen', 'komm_rueckweg', p_id, jsonb_build_object('art', r.art, 'objekt', r.objekt));
  return true;
end;
$$;
revoke all on function public.komm_mit_rueckweg(text, text, text) from public, anon;
revoke all on function public.komm_gruppe_angelegt(uuid) from public, anon;
revoke all on function public.komm_zurueck(uuid) from public, anon;
grant execute on function public.komm_mit_rueckweg(text, text, text) to authenticated, service_role;
grant execute on function public.komm_gruppe_angelegt(uuid) to authenticated, service_role;
grant execute on function public.komm_zurueck(uuid) to authenticated, service_role;
