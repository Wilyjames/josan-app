-- =============================================================================
-- LAUF 4 · B.k7-s · Team DISPO, part serveur — lot y6dp (A), point f :
-- la ligne de liste d'un groupe Team (08.11.2026 ; manque n° 6 de KOMM-DESIGN-4 :
-- « MA-4: » et la pastille rouge ; plage 260500-260999).
-- =============================================================================
-- QUOI (rejouable) :
--  ① team_gruppen_meine — version 260200 + letzte.wer (règle des noms de
--     team_gruppe_lesen : team_anzeige_name, sinon « Kollege ») et letzte.mein ;
--     + ungelesen = messages d'autrui, non retirés, après greatest(MON repère de
--     lecture, mon entrée m.seit) — un membre revenu ne compte pas son absence. « offen » ne change pas :
--     il reste le nombre de confirmations dues.
--  ② table team_gruppen_gelesen (gruppe, profil, bis) : UN repère par membre,
--     avancé, jamais reculé ; RLS sans policy, tout révoqué ; classe betrieb
--     (suit sa gruppe, ordnung 2, comme team_gruppen_bestaetigungen).
--     Pas de cascade : on n'efface pas de groupe (on archive).
--  ③ team_gruppe_gelesen_setzen(p_gruppe) : membre actif seulement (team_gruppe_
--     mitglied) sinon 42501 ; pose bis = now() (greatest avec l'ancien) ; rend bis.
-- DÉCIDÉ (pas demandé) : un repère « lu jusqu'à » par groupe plutôt qu'une ligne
--  par message : la pastille compte, personne ne lit qui a lu (aucune lecture de
--  ce repère n'est rendue à un autre que moi).
-- DROITS : team_gruppen_meine inchangée en droits ; objets neufs fermés.
--  Aucun DELETE, aucun trigger.
-- ROLLBACK : rejouer team_gruppen_meine de 20261108260200 ;
--   drop function if exists public.team_gruppe_gelesen_setzen(uuid);
--   drop table if exists public.team_gruppen_gelesen ;
--   et retirer sa ligne de tabellen_klassen.
-- Banc : src/__tests__/team-dispo-server-k7/gruppen-liste-pglite.test.js.
-- =============================================================================

create table if not exists public.team_gruppen_gelesen (
  gruppe uuid not null references public.team_gruppen (id),
  profil uuid not null references public.profiles (id),
  bis    timestamptz not null default now(),
  primary key (gruppe, profil)
);
alter table public.team_gruppen_gelesen enable row level security;
revoke all on public.team_gruppen_gelesen from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_gruppen_gelesen', 'betrieb',
   'y6dp f (08.11.2026) : le repère « lu jusqu à » d un membre dans un groupe Team (la pastille des non-lus). Suit sa gruppe.',
   null, 2)
on conflict (tabelle) do nothing;

create or replace function public.team_gruppe_gelesen_setzen(p_gruppe uuid)
returns timestamptz
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  v_bis timestamptz;
begin
  if ich is null or not public.team_gruppe_mitglied(p_gruppe, ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  insert into public.team_gruppen_gelesen (gruppe, profil, bis) values (p_gruppe, ich, now())
  on conflict (gruppe, profil) do update set bis = greatest(public.team_gruppen_gelesen.bis, excluded.bis)
  returning bis into v_bis;
  return v_bis;
end;
$$;
revoke execute on function public.team_gruppe_gelesen_setzen(uuid) from public, anon;
grant execute on function public.team_gruppe_gelesen_setzen(uuid) to authenticated, service_role;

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
               -- 260950 (y6dp f) : la dernière ligne dit QUI (« MA-4: ») et si c'est moi.
               'letzte', (select jsonb_build_object('text', case when n.zurueckgezogen is null then left(n.text, 160) end, 'am', n.am,
                                   'wer', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = n.von), 'Kollege'),
                                   'mein', n.von = ich)
                            from public.team_gruppen_nachrichten n where n.gruppe = g.id order by n.am desc limit 1),
               -- 260950 : les NON-LUS (distincts de « offen » = confirmations) : messages d'autrui, non retirés,
               -- après le plus récent de MON repère (team_gruppen_gelesen) et de mon entrée (m.seit) :
               -- un membre revenu ne voit pas les messages de son absence comme non lus (remarque C, 9p9o).
               'ungelesen', (select count(*) from public.team_gruppen_nachrichten n
                              where n.gruppe = g.id and n.zurueckgezogen is null and n.von is distinct from ich
                                and n.am > greatest((select l.bis from public.team_gruppen_gelesen l where l.gruppe = g.id and l.profil = ich), m.seit)),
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
