-- =============================================================================
-- LAUF 4 · B.ks2 · lot komm-serveur-2 (commande A jin9, inventaire b8cddd0ba5
-- B10) — LES PASTILLES ROUGES DES GROUPES TEAM : « dringend non lu » par
-- groupe. 08.11.2026, plage PROVISOIRE 270000-270999 (A donne le numéro
-- définitif). Rien n'est appliqué.
-- =============================================================================
-- CONSTAT : team_gruppen_nachrichten n'a PAS de notion de « dringend » (Alle en
--  a une depuis 260600, les fils Dispo dans inhalt depuis 260500). Sans source,
--  pas de compte. Cette migration pose la source, puis le compte.
-- QUOI (rejouable) :
--  ① team_gruppen_nachrichten.dringend boolean not null default false (les
--    messages d'avant : false).
--  ② team_gruppe_dringend_senden(p_gruppe, p_id, p_text) : comme
--    team_gruppe_senden (membre, 1-4000 caractères, idempotent par id, un id
--    d'autrui refusé), mais réservé au VERWALTER du groupe
--    (team_gruppe_darf_verwalten) et posé dringend = true. Pas de cloche (le
--    lot ne pose aucun rappel). team_gruppe_senden n'est PAS touchée.
--  ③ team_gruppen_meine : version 260950 + UNE clé, dringend_ungelesen (nombre)
--    = parmi les non-lus (mêmes conditions que « ungelesen » : d'autrui, non
--    retirés, après mon repère et mon entrée), ceux qui sont dringend. AUCUNE
--    clé retirée ni changée.
--  ④ team_gruppe_lesen : version 260200 + UNE clé par message, dringend.
--    AUCUNE clé retirée ni changée.
-- DROITS : inchangés (mêmes portes) ; une RPC neuve (②), authenticated.
--  Aucune table neuve, pas de DELETE, pas de trigger.
-- Banc : src/__tests__/komm-serveur-2/gruppen-dringend-pglite.test.js (KS2_ROT=1 : rouge).
-- ROLLBACK : rejouer team_gruppen_meine de 20261108260950 et team_gruppe_lesen de
--   20261108260200 ; drop function if exists public.team_gruppe_dringend_senden(uuid, text, text) ;
--   alter table public.team_gruppen_nachrichten drop column if exists dringend (perd la marque).
-- =============================================================================

alter table public.team_gruppen_nachrichten add column if not exists dringend boolean not null default false;

create or replace function public.team_gruppe_dringend_senden(p_gruppe uuid, p_id text, p_text text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  t   text := btrim(coalesce(p_text, ''));
  alt public.team_gruppen_nachrichten;
begin
  if not public.team_gruppe_mitglied(p_gruppe, ich) or not public.team_gruppe_darf_verwalten(p_gruppe, ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if char_length(t) not between 1 and 4000 then
    raise exception 'Text fehlt oder ist zu lang' using errcode = '22023';
  end if;
  select * into alt from public.team_gruppen_nachrichten n where n.id = p_id;
  if found then
    if alt.von is distinct from ich or alt.gruppe <> p_gruppe then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    return;                                         -- dieselbe Nachricht, schon da
  end if;
  insert into public.team_gruppen_nachrichten (id, gruppe, von, text, bestaetigung, dringend)
  values (p_id, p_gruppe, ich, t, false, true);
end;
$$;
revoke execute on function public.team_gruppe_dringend_senden(uuid, text, text) from public, anon;
grant execute on function public.team_gruppe_dringend_senden(uuid, text, text) to authenticated, service_role;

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
               -- 270300 (B10) : parmi les NON-LUS ci-dessus, ceux marqués dringend (mêmes conditions, + n.dringend).
               'dringend_ungelesen', (select count(*) from public.team_gruppen_nachrichten n
                              where n.gruppe = g.id and n.dringend and n.zurueckgezogen is null and n.von is distinct from ich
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
                 -- 270300 (B10) : le message marqué « dringend » par le Verwalter.
                 'dringend', n.dringend,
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
grant execute on function public.team_gruppe_lesen(uuid) to authenticated, service_role;
