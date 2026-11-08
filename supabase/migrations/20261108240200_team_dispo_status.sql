-- =============================================================================
-- LAUF 4 · B.k5 · Team DISPO, part serveur — point 4 (P2-6) : LE STATUS 24 H
-- (08.11.2026, voie hotfix, lot A ubiu ; plage 20261108240000-240999 ; maquette
-- coord/uebergabe maquettes/kommunikation/p/team-app.html : onglet « Status »,
-- « Status erstellen », un texte sur une couleur, « Ein Status ist nur 24 Stunden
-- sichtbar und verschwindet danach automatisch », anneau vu / pas vu).
-- Côté DISPO seulement : le statut court du Mitarbeiter (ma_chat_status,
-- 20261108220000) est une autre chose et n'est pas touché.
-- =============================================================================
-- QUOI : un membre de la Disposition publie un Status (un texte de 1 à 200 signes
--  sur une des 8 couleurs de la maquette). Les membres de la Disposition le
--  voient 24 h, marquent « vu » ; l'auteur voit QUI l'a vu ; il peut le retirer.
--  Après 24 h il ne se lit plus (filtré à la lecture) ; la ligne reste.
--
-- DROITS :
--  · tables dispo_chat_status / dispo_chat_status_gesehen : RLS active, AUCUNE
--    policy, tout révoqué (public, anon, authenticated) ; seules les RPC
--    SECURITY DEFINER lisent et écrivent ;
--  · tout appel : membre actif de la Disposition (dispo_gruppe_mitglied : actif,
--    rôle disposition, jamais un Testkonto) ; un Mitarbeiter ne lit rien ;
--  · SETZEN : l'auteur est auth.uid() ; 10 Status vivants au plus par personne,
--    30 publications par 24 h (retirées comprises), un verrou par auteur ;
--    l'id rejoué par le même auteur ne crée rien (geste rejoué) ;
--  · GESEHEN : le Status d'un AUTRE, vivant ; SON « vu » seulement ;
--  · ZURÜCKZIEHEN : l'auteur seulement ; la ligne reste (zurueckgezogen_am) ;
--  · LESEN : les Status vivants des membres ACTIFS de la Disposition ; la liste
--    des « vu » n'est rendue qu'à l'auteur ; le nom affiché est le prénom
--    (dispo_anzeige_vorname, jamais un e-mail) ;
--  · pas de DELETE.
--  Donnée de santé (Art. 9 DSGVO, remarque C.aud-droits 8nvr sur le statut MA,
--  garde de 220150 étendue, remarque B.k7) : un texte qui porte un emoji de
--  maladie ou de soin (🤒 🤕 😷 🤧 🤮 🤢 🏥 💊 🩺 🩹 🩼 🦠 💉) est refusé (22023).
--  La couleur se compare en minuscules (lower/btrim), CHECK de la table en minuscules.
-- Rejouable (if not exists / create or replace).
-- ROLLBACK :
--   drop function if exists public.dispo_chat_status_setzen(text, text, text);
--   drop function if exists public.dispo_chat_status_lesen();
--   drop function if exists public.dispo_chat_status_gesehen(text);
--   drop function if exists public.dispo_chat_status_zurueckziehen(text);
--   delete from public.tabellen_klassen where tabelle in ('dispo_chat_status', 'dispo_chat_status_gesehen');
--   drop table if exists public.dispo_chat_status_gesehen; drop table if exists public.dispo_chat_status;
-- Banc : src/__tests__/team-dispo-server/status-pglite.test.js (mutant STATUS24_MUTANT=1).
-- =============================================================================

create table if not exists public.dispo_chat_status (
  id                text primary key check (id ~ '^[A-Za-z0-9_-]{6,80}$'),
  profil            uuid not null references public.profiles (id) on delete cascade,
  text              text not null check (char_length(text) between 1 and 200 and text !~ '[[:cntrl:]]'),
  farbe             text not null check (farbe in ('#a8822f', '#4e5d94', '#b7832f', '#9b2c2c', '#029d8f', '#6b4e8c', '#3e6680', '#b5651d')),
  erstellt_am       timestamptz not null default now(),
  ablauf_am         timestamptz not null default (now() + interval '24 hours'),
  zurueckgezogen_am timestamptz,
  check (ablauf_am = erstellt_am + interval '24 hours')
);
create index if not exists dispo_chat_status_profil_ablauf on public.dispo_chat_status (profil, ablauf_am);
alter table public.dispo_chat_status enable row level security;
revoke all on public.dispo_chat_status from public, anon, authenticated;
comment on table public.dispo_chat_status is
  'B.k5 (08.11.2026, P2-6) : le Status 24 h d''un membre de la Disposition (texte sur une couleur). '
  'RLS sans policy : seules les RPC dispo_chat_status_* (security definer) y touchent. Échu = filtré à la lecture ; pas de DELETE.';

create table if not exists public.dispo_chat_status_gesehen (
  status_id text not null references public.dispo_chat_status (id) on delete cascade,
  profil    uuid not null references public.profiles (id) on delete cascade,
  am        timestamptz not null default now(),
  primary key (status_id, profil)
);
alter table public.dispo_chat_status_gesehen enable row level security;
revoke all on public.dispo_chat_status_gesehen from public, anon, authenticated;
comment on table public.dispo_chat_status_gesehen is
  'B.k5 (08.11.2026, P2-6) : qui a vu quel Status (pour l''anneau « vu » et la liste de l''auteur). RLS sans policy.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('dispo_chat_status', 'betrieb',
   'B.k5 (08.11.2026, P2-6) : le Status 24 h que la Disposition montre à ses membres. Saisie du quotidien, sans effet sur la paie ni sur le plan.',
   null, 1),
  ('dispo_chat_status_gesehen', 'betrieb',
   'B.k5 (08.11.2026, P2-6) : la marque « vu » d''un Status 24 h. Trace de lecture du quotidien.',
   null, 2)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- PUBLIER un Status.
-- ------------------------------------------------------------
create or replace function public.dispo_chat_status_setzen(p_id text, p_text text, p_farbe text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  t   text := nullif(btrim(regexp_replace(coalesce(p_text, ''), '[[:space:]]+', ' ', 'g')), '');
  f   text := lower(btrim(coalesce(p_farbe, '')));
  r   public.dispo_chat_status;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  -- Un auteur à la fois : le quota ci-dessous ne se double pas par deux appels
  -- simultanés (remarque B.k7).
  perform pg_advisory_xact_lock(hashtext('dispo_chat_status_setzen'), hashtext(ich::text));
  if p_id is null or p_id !~ '^[A-Za-z0-9_-]{6,80}$' then
    raise exception 'Status-Id ungültig' using errcode = '22023';
  end if;
  select * into r from public.dispo_chat_status s where s.id = p_id;
  if found then
    if r.profil <> ich then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    return jsonb_build_object('id', r.id, 'ablauf_am', r.ablauf_am, 'neu', false);   -- geste rejoué
  end if;
  if t is null or char_length(t) > 200 or t ~ '[[:cntrl:]]' then
    raise exception 'Status-Text ungültig' using errcode = '22023';
  end if;
  -- Donnée de santé (Art. 9 DSGVO ; C.aud-droits 8nvr sur le statut MA, 220150) : aucun emoji
  -- de maladie ou de soin dans un Status (remarque B.k7).
  if t ~ '(🤒|🤕|😷|🤧|🤮|🤢|🏥|💊|🩺|🩹|🩼|🦠|💉)' then
    raise exception 'Status: keine Gesundheitsangaben' using errcode = '22023';
  end if;
  if f not in ('#a8822f', '#4e5d94', '#b7832f', '#9b2c2c', '#029d8f', '#6b4e8c', '#3e6680', '#b5651d') then
    raise exception 'Status-Farbe nicht erlaubt' using errcode = '22023';
  end if;
  if (select count(*) from public.dispo_chat_status s
       where s.profil = ich and s.ablauf_am > now() and s.zurueckgezogen_am is null) >= 10 then
    raise exception 'Zu viele Status' using errcode = '22023';
  end if;
  -- Publier/retirer en boucle : 30 publications par 24 h au plus, retirées comprises.
  if (select count(*) from public.dispo_chat_status s
       where s.profil = ich and s.erstellt_am > now() - interval '24 hours') >= 30 then
    raise exception 'Zu viele Status heute' using errcode = '22023';
  end if;
  insert into public.dispo_chat_status (id, profil, text, farbe, erstellt_am, ablauf_am)
  values (p_id, ich, t, f, now(), now() + interval '24 hours')
  returning * into r;
  return jsonb_build_object('id', r.id, 'ablauf_am', r.ablauf_am, 'neu', true);
end;
$$;
revoke execute on function public.dispo_chat_status_setzen(text, text, text) from public, anon;
grant execute on function public.dispo_chat_status_setzen(text, text, text) to authenticated, service_role;

-- ------------------------------------------------------------
-- LIRE les Status vivants de la Disposition (les miens d'abord).
-- ------------------------------------------------------------
create or replace function public.dispo_chat_status_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'profil', x.profil, 'vorname', x.vorname, 'ich', x.profil = ich,
             'gesehen', x.alle_gesehen, 'items', x.items)
           order by (x.profil = ich) desc, x.alle_gesehen, x.letzter desc)
      from (
        select s.profil,
               public.dispo_anzeige_vorname(p.name, p.email) as vorname,
               max(s.erstellt_am) as letzter,
               bool_and(s.profil = ich or exists (select 1 from public.dispo_chat_status_gesehen g where g.status_id = s.id and g.profil = ich)) as alle_gesehen,
               jsonb_agg(jsonb_build_object(
                 'id', s.id, 'text', s.text, 'farbe', s.farbe, 'erstellt_am', s.erstellt_am, 'ablauf_am', s.ablauf_am,
                 'gesehen', s.profil = ich or exists (select 1 from public.dispo_chat_status_gesehen g where g.status_id = s.id and g.profil = ich),
                 'gesehen_von', case when s.profil = ich then
                   coalesce((select jsonb_agg(public.dispo_anzeige_vorname(q.name, q.email) order by g.am)
                               from public.dispo_chat_status_gesehen g join public.profiles q on q.id = g.profil
                              where g.status_id = s.id and public.dispo_gruppe_mitglied(q.id)), '[]'::jsonb)
                   else null end)
                 order by s.erstellt_am) as items
          from public.dispo_chat_status s
          join public.profiles p on p.id = s.profil
         where s.ablauf_am > now() and s.zurueckgezogen_am is null
           and public.dispo_gruppe_mitglied(s.profil)
         group by s.profil, p.name, p.email
      ) x), '[]'::jsonb);
end;
$$;
revoke execute on function public.dispo_chat_status_lesen() from public, anon;
grant execute on function public.dispo_chat_status_lesen() to authenticated, service_role;

-- ------------------------------------------------------------
-- MARQUER VU le Status d'un collègue.
-- ------------------------------------------------------------
create or replace function public.dispo_chat_status_gesehen(p_id text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  r   public.dispo_chat_status;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into r from public.dispo_chat_status s
   where s.id = p_id and s.ablauf_am > now() and s.zurueckgezogen_am is null and public.dispo_gruppe_mitglied(s.profil);
  if not found then raise exception 'Status nicht gefunden' using errcode = '22023'; end if;
  if r.profil = ich then return; end if;   -- le sien : rien à marquer
  insert into public.dispo_chat_status_gesehen (status_id, profil, am) values (p_id, ich, now())
  on conflict (status_id, profil) do nothing;
end;
$$;
revoke execute on function public.dispo_chat_status_gesehen(text) from public, anon;
grant execute on function public.dispo_chat_status_gesehen(text) to authenticated, service_role;

-- ------------------------------------------------------------
-- RETIRER son Status (la ligne reste, datée).
-- ------------------------------------------------------------
create or replace function public.dispo_chat_status_zurueckziehen(p_id text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  update public.dispo_chat_status s set zurueckgezogen_am = coalesce(s.zurueckgezogen_am, now())
   where s.id = p_id and s.profil = ich;
  if not found then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
end;
$$;
revoke execute on function public.dispo_chat_status_zurueckziehen(text) from public, anon;
grant execute on function public.dispo_chat_status_zurueckziehen(text) to authenticated, service_role;
