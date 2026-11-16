-- =============================================================================
-- LAUF 4 · B.k5 · Team DISPO, part serveur — point 1 : ÉPINGLER UN MESSAGE
-- (08.11.2026, voie hotfix, lot A ubiu ; plage 20261108240000-240999 ; maquette
-- coord/uebergabe maquettes/kommunikation/p/team-app.html : « Anheften » /
-- « Loslösen », la barre « Angeheftet » en tête de conversation).
-- Décision de A (kvcf) : OUI au droit NEUF schreiben.chat_anheften, par défaut
-- master, chefin et teamleiter ; C.aud-droits le valide. Posée APRÈS 240300.
-- =============================================================================
-- QUOI : un porteur du droit épingle un message d'une conversation où il est :
--  · un DM (state:dispomsgs) dont il est l'expéditeur ou un destinataire ;
--  · le groupe « Dispo » (dispo_gruppe_nachrichten) dont il est membre.
--  L'épingle se voit de TOUS les membres de la conversation (dispo_chat_angeheftet_lesen).
--
-- OÙ : une table à part, dispo_chat_angeheftet. Ni la liste state:dispomsgs, ni
--  sa garde (20261106150400), ni dispo_nachricht_senden (210000/240300), ni
--  dispo_gruppe_nachrichten ne sont réécrites.
--  La conversation d'un DM = l'ensemble de ses participants (expéditeur,
--  destinataires, copie), ramenés à leur id de profil quand l'e-mail en a un ;
--  la clé stockée en est l'empreinte md5 (« dm:<md5> ») : jamais un e-mail en clair.
--
-- RÈGLES :
--  · ÉPINGLER / LOSLÖSEN : membre actif de la Disposition (dispo_gruppe_mitglied)
--    ET schreiben.chat_anheften ; sinon 42501 ;
--  · le message doit exister ET être lu par l'appelant (DM : beteiligt ; groupe :
--    membre) — un message absent et un message d'autrui reçoivent la MÊME
--    réponse 42501 (pas d'oracle) ;
--  · un message retiré (DM : zurueckgezogen ; groupe : zurueckgezogen_am) ne
--    s'épingle pas (22023) et son épingle ne se lit plus ni ne compte ;
--  · 3 épingles vivantes au plus par conversation (22023) ; un verrou par
--    conversation empêche deux appels simultanés d'en poser une quatrième ;
--  · épingler l'épinglé, loslösen le non-épinglé : sans effet (geste rejoué) ;
--  · pas de DELETE : loslösen pose geloest_am / geloest_von, la ligne reste.
-- DROITS : table RLS sans policy, tout révoqué ; RPC SECURITY DEFINER,
--  search_path '', authenticated seulement (jamais anon). Aucun rappel, aucune cloche.
-- LE DROIT : catalogue + semis au PREMIER passage seulement (modèle 203200 /
--  20261031138100) : administrator (master), geschaeftsfuehrung (chefin),
--  teamleiter. Un second passage ne rend rien de ce qu'un administrateur aurait retiré.
-- Rejouable (if not exists / create or replace / on conflict).
-- ROLLBACK :
--   drop function if exists public.dispo_chat_angeheftet_lesen();
--   drop function if exists public.dispo_gruppe_anheften(text, boolean);
--   drop function if exists public.dispo_nachricht_anheften(text, boolean);
--   drop function if exists public._dispo_anheften(text, text, boolean);
--   drop function if exists public._dispo_anheft_faden(jsonb);
--   delete from public.tabellen_klassen where tabelle = 'dispo_chat_angeheftet';
--   drop table if exists public.dispo_chat_angeheftet;
--   delete from public.role_permissions where permission = 'schreiben.chat_anheften';
--   delete from public.rechte_katalog where recht = 'schreiben.chat_anheften';
-- Banc : src/__tests__/team-dispo-server/anheften-pglite.test.js
-- =============================================================================

create table if not exists public.dispo_chat_angeheftet (
  nr             bigint generated always as identity primary key,
  quelle         text not null check (quelle in ('dm', 'gruppe')),
  nachricht_id   text not null check (char_length(nachricht_id) between 1 and 200),
  faden          text not null check (faden ~ '^(dm:[0-9a-f]{32}|gruppe)$'),
  angeheftet_von uuid not null references public.profiles (id) on delete cascade,
  angeheftet_am  timestamptz not null default now(),
  geloest_von    uuid references public.profiles (id) on delete set null,
  geloest_am     timestamptz
);
create unique index if not exists dispo_chat_angeheftet_lebend
  on public.dispo_chat_angeheftet (quelle, nachricht_id) where geloest_am is null;
create index if not exists dispo_chat_angeheftet_faden
  on public.dispo_chat_angeheftet (faden) where geloest_am is null;
alter table public.dispo_chat_angeheftet enable row level security;
revoke all on public.dispo_chat_angeheftet from public, anon, authenticated;
comment on table public.dispo_chat_angeheftet is
  'B.k5 (08.11.2026, point 1) : les messages épinglés des conversations de la Disposition (DM, groupe Dispo). '
  'RLS sans policy : seules dispo_nachricht_anheften / dispo_gruppe_anheften / dispo_chat_angeheftet_lesen (security definer) y touchent.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('dispo_chat_angeheftet', 'betrieb',
   'B.k5 (08.11.2026, point 1) : quel message est épinglé en tête d''une conversation de la Disposition. '
   'Réglage du quotidien, sans effet sur la paie ni sur le plan.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- Le droit schreiben.chat_anheften : catalogue, et semis au premier passage seulement.
-- ------------------------------------------------------------
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'schreiben.chat_anheften');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('schreiben.chat_anheften', 'schreiben', 'Kommunikation', 'Nachrichten anheften (Team-Chat der Disposition)',
       'Darf im Team-Chat der Disposition eine Nachricht oben anheften und wieder loslösen — in den Unterhaltungen, an denen er beteiligt ist. Ohne dieses Recht sieht er angeheftete Nachrichten nur.',
       array['master', 'chefin', 'teamleiter']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('administrator',      'schreiben.chat_anheften'),
      ('geschaeftsfuehrung', 'schreiben.chat_anheften'),
      ('teamleiter',         'schreiben.chat_anheften')
    on conflict do nothing;
  end if;
end
$do$;

-- ------------------------------------------------------------
-- La conversation d'un DM : l'empreinte de l'ensemble de ses participants.
-- ------------------------------------------------------------
create or replace function public._dispo_anheft_faden(p_m jsonb)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  with roh as (
    select nullif(btrim(p_m ->> 'fromId'), '') as id, lower(btrim(coalesce(p_m ->> 'from', ''))) as mail
    union all
    select nullif(btrim(x), ''), null
      from jsonb_array_elements_text(case when jsonb_typeof(p_m -> 'toIds') = 'array' then p_m -> 'toIds' else '[]'::jsonb end) x
    union all
    select null, lower(btrim(x))
      from jsonb_array_elements_text(
             (case when jsonb_typeof(p_m -> 'to') = 'array' then p_m -> 'to' else '[]'::jsonb end)
          || (case when jsonb_typeof(p_m -> 'cc') = 'array' then p_m -> 'cc' else '[]'::jsonb end)) x
  ), wer as (
    select distinct coalesce(r.id, (select p.id::text from public.profiles p where lower(p.email) = r.mail limit 1), r.mail) as k
      from roh r
     where coalesce(r.id, nullif(r.mail, '')) is not null
  )
  select 'dm:' || md5(coalesce(string_agg(k, ',' order by k), '')) from wer;
$$;
revoke execute on function public._dispo_anheft_faden(jsonb) from public, anon, authenticated;

-- ------------------------------------------------------------
-- Le geste commun (interne) : p_quelle 'dm' | 'gruppe'.
-- ------------------------------------------------------------
create or replace function public._dispo_anheften(p_quelle text, p_id text, p_an boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich    uuid := auth.uid();
  v_id   text := btrim(coalesce(p_id, ''));
  v_m    jsonb;
  v_weg  boolean;
  v_fad  text;
  r      public.dispo_chat_angeheftet;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich)
     or not public.hat_recht_fuer(ich, 'schreiben.chat_anheften') then
    raise exception 'Keine Berechtigung — Nachrichten anheften (schreiben.chat_anheften)' using errcode = '42501';
  end if;
  if p_an is null or v_id = '' or char_length(v_id) > 200 or p_quelle not in ('dm', 'gruppe') then
    raise exception 'Anheften: Angaben ungültig' using errcode = '22023';
  end if;

  -- Le message : existe ET lu par l'appelant ; sinon la même réponse (pas d'oracle).
  if p_quelle = 'dm' then
    select x into v_m
      from jsonb_array_elements(public._dispo_nachrichten_lesen()) x
     where x ->> 'id' = v_id
     limit 1;
    if v_m is null or not public._dispo_nachricht_beteiligt(v_m, ich, (select o_email from public._dispo_nachricht_ich()), 'beide') then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    v_weg := coalesce((v_m ->> 'zurueckgezogen')::boolean, false);
    v_fad := public._dispo_anheft_faden(v_m);
  else
    select n.zurueckgezogen_am is not null into v_weg from public.dispo_gruppe_nachrichten n where n.id = v_id;
    if v_weg is null then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
    v_fad := 'gruppe';
  end if;

  -- Une conversation à la fois : la limite de 3 ne se double pas.
  perform pg_advisory_xact_lock(hashtext('dispo_anheften'), hashtext(v_fad));
  select * into r from public.dispo_chat_angeheftet a
   where a.quelle = p_quelle and a.nachricht_id = v_id and a.geloest_am is null;

  if p_an then
    if v_weg then
      raise exception 'Eine zurückgezogene Nachricht wird nicht angeheftet' using errcode = '22023';
    end if;
    if r.nr is null then
      if (select count(*) from public.dispo_chat_angeheftet a
           where a.faden = v_fad and a.geloest_am is null
             and not (case a.quelle
                        when 'gruppe' then exists (select 1 from public.dispo_gruppe_nachrichten n
                                                    where n.id = a.nachricht_id and n.zurueckgezogen_am is not null)
                        else exists (select 1 from jsonb_array_elements(public._dispo_nachrichten_lesen()) x
                                      where x ->> 'id' = a.nachricht_id and coalesce((x ->> 'zurueckgezogen')::boolean, false))
                      end)) >= 3 then
        raise exception 'Höchstens 3 angeheftete Nachrichten je Unterhaltung' using errcode = '22023';
      end if;
      insert into public.dispo_chat_angeheftet (quelle, nachricht_id, faden, angeheftet_von)
      values (p_quelle, v_id, v_fad, ich)
      returning * into r;
    end if;
    return jsonb_build_object('id', v_id, 'angeheftet', jsonb_build_object(
      'am', r.angeheftet_am,
      'von', (select public.dispo_anzeige_vorname(p.name, p.email) from public.profiles p where p.id = r.angeheftet_von)));
  end if;

  if r.nr is not null then   -- loslösen : la ligne reste
    update public.dispo_chat_angeheftet a set geloest_am = now(), geloest_von = ich where a.nr = r.nr;
  end if;
  return jsonb_build_object('id', v_id, 'angeheftet', null);
end;
$$;
revoke execute on function public._dispo_anheften(text, text, boolean) from public, anon, authenticated;

create or replace function public.dispo_nachricht_anheften(p_id text, p_an boolean)
returns jsonb
language sql
volatile
security definer
set search_path = ''
as $$ select public._dispo_anheften('dm', p_id, p_an); $$;
revoke execute on function public.dispo_nachricht_anheften(text, boolean) from public, anon;
grant execute on function public.dispo_nachricht_anheften(text, boolean) to authenticated, service_role;

create or replace function public.dispo_gruppe_anheften(p_id text, p_an boolean)
returns jsonb
language sql
volatile
security definer
set search_path = ''
as $$ select public._dispo_anheften('gruppe', p_id, p_an); $$;
revoke execute on function public.dispo_gruppe_anheften(text, boolean) from public, anon;
grant execute on function public.dispo_gruppe_anheften(text, boolean) to authenticated, service_role;

-- ------------------------------------------------------------
-- LIRE les épingles vivantes des conversations où je suis (tout membre de la
-- Disposition, avec ou sans le droit). Jamais un e-mail ; la clé de
-- conversation n'est pas rendue (le client range par message).
-- ------------------------------------------------------------
create or replace function public.dispo_chat_angeheftet_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich  uuid := auth.uid();
  mail text;
  v    text;
  l    jsonb := '[]'::jsonb;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select lower(btrim(p.email)) into mail from public.profiles p where p.id = ich;
  select a.value into v from public.app_state a where a.key = 'state:dispomsgs';
  begin
    if v is not null and btrim(v) <> '' and jsonb_typeof(v::jsonb) = 'array' then l := v::jsonb; end if;
  exception when others then l := '[]'::jsonb;
  end;
  return coalesce((
    select jsonb_agg(jsonb_build_object('quelle', a.quelle, 'id', a.nachricht_id, 'am', a.angeheftet_am,
                                        'von', public.dispo_anzeige_vorname(p.name, p.email))
                     order by a.angeheftet_am desc)
      from public.dispo_chat_angeheftet a
      join public.profiles p on p.id = a.angeheftet_von
     where a.geloest_am is null
       and case a.quelle
             when 'gruppe' then exists (select 1 from public.dispo_gruppe_nachrichten n
                                         where n.id = a.nachricht_id and n.zurueckgezogen_am is null)
             else exists (select 1 from jsonb_array_elements(l) x
                           where x ->> 'id' = a.nachricht_id
                             and not coalesce((x ->> 'zurueckgezogen')::boolean, false)
                             and public._dispo_nachricht_beteiligt(x, ich, mail, 'beide'))
           end), '[]'::jsonb);
end;
$$;
revoke execute on function public.dispo_chat_angeheftet_lesen() from public, anon;
grant execute on function public.dispo_chat_angeheftet_lesen() to authenticated, service_role;
