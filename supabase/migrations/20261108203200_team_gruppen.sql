-- ============================================================
--  07.11.2026 · TEAM-CHAT · ÉTAPE 5 — DIE GRUPPEN (Team v36/v39)
--  (JETON A u0l3 : 20261108203200). Autor B.dispo, Relecture C.aud-droits
--  (droits) und C.rel-dt (écran), Pose A (staging, dann prod).
--
--  Eine Gruppe hat einen Namen, einen Typ (Allgemein / Unterweisung / Projekt),
--  optional ein Bild, Mitglieder (davon mindestens ein Verwalter) und einen
--  eigenen Faden. In einer Gruppe vom Typ Unterweisung kann ein Verwalter
--  eine Nachricht « mit Lesebestätigung » senden ; jedes Mitglied bestätigt
--  SELBST, und die Bestätigung ist sein Nachweis (team_gruppen_meine_nachweise,
--  im Profil).
--
--  RECHTE (Modell 20261106150100 / 20261108203000 / 20261108203100) :
--    · RLS ohne Policy, alles REVOKED : nur die SECURITY-DEFINER-RPC lesen
--      und schreiben ; nie für anon ; immer ein AKTIVES Konto, kein Testkonto
--      (team_dispo_konto / team_ma_konto).
--    · ANLEGEN : neues Recht schreiben.chat_gruppen (Katalog + Saat unten).
--    · VERWALTEN (umbenennen, Bild, Mitglieder, Nachricht mit Lesebestätigung) :
--      Verwalter DIESER Gruppe UND schreiben.chat_gruppen — wer das Recht
--      verliert, verwaltet nichts mehr, auch die eigene Gruppe nicht.
--    · LESEN / SCHREIBEN im Faden : nur Mitglieder. Kein Mitglied liest nichts
--      (auch keine Namen). `von` / `profil` ist IMMER auth.uid().
--    · BESTÄTIGEN : nur die EIGENE, nur auf eine Nachricht, die sie verlangt,
--      nicht zurückgezogen, nicht die eigene.
--    · Der letzte Verwalter kann nicht entfernt werden ; Mitglieder nur aktive
--      Konten (Dispo oder Mitarbeiter, kein Testkonto).
--  Kein Wortlaut zum Standard des Rechts in ANFORDERUNGEN-WORTLAUT.md :
--  Vorschlag master, chefin, teamleiter, einsatzleiter (DEMANDE ghbb).
--
--  Wiederholbar (if not exists / create or replace / on conflict).
--  Zurück : drop function team_gruppe_*(…), team_gruppen_*(…) ;
--  delete from role_permissions where permission = 'schreiben.chat_gruppen' ;
--  delete from rechte_katalog where recht = 'schreiben.chat_gruppen' ;
--  delete from tabellen_klassen where tabelle like 'team_gruppen%' ;
--  drop table team_gruppen_bestaetigungen, team_gruppen_nachrichten,
--  team_gruppen_mitglieder, team_gruppen.
-- ============================================================

create table if not exists public.team_gruppen (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(btrim(name)) between 1 and 80),
  typ          text not null check (typ in ('allgemein', 'unterweisung', 'projekt')),
  bild         text check (bild is null or (bild ~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$' and char_length(bild) <= 400000)),
  erstellt_von uuid references public.profiles (id) on delete set null,
  erstellt_am  timestamptz not null default now(),
  geaendert_am timestamptz not null default now()
);

create table if not exists public.team_gruppen_mitglieder (
  gruppe    uuid not null references public.team_gruppen (id) on delete cascade,
  profil    uuid not null references public.profiles (id) on delete cascade,
  verwalter boolean not null default false,
  seit      timestamptz not null default now(),
  primary key (gruppe, profil)
);
create index if not exists team_gruppen_mitglieder_profil on public.team_gruppen_mitglieder (profil);

create table if not exists public.team_gruppen_nachrichten (
  id              text primary key check (id ~ '^[A-Za-z0-9_-]{6,80}$'),
  gruppe          uuid not null references public.team_gruppen (id) on delete cascade,
  von             uuid references public.profiles (id) on delete set null,
  text            text not null check (char_length(btrim(text)) between 1 and 4000),
  bestaetigung    boolean not null default false,
  am              timestamptz not null default now(),
  zurueckgezogen  timestamptz
);
create index if not exists team_gruppen_nachrichten_gruppe on public.team_gruppen_nachrichten (gruppe, am);

create table if not exists public.team_gruppen_bestaetigungen (
  nachricht text not null references public.team_gruppen_nachrichten (id) on delete cascade,
  profil    uuid not null references public.profiles (id) on delete cascade,
  am        timestamptz not null default now(),
  primary key (nachricht, profil)
);
create index if not exists team_gruppen_bestaetigungen_profil on public.team_gruppen_bestaetigungen (profil);

alter table public.team_gruppen enable row level security;
alter table public.team_gruppen_mitglieder enable row level security;
alter table public.team_gruppen_nachrichten enable row level security;
alter table public.team_gruppen_bestaetigungen enable row level security;
revoke all on public.team_gruppen from public, anon, authenticated;
revoke all on public.team_gruppen_mitglieder from public, anon, authenticated;
revoke all on public.team_gruppen_nachrichten from public, anon, authenticated;
revoke all on public.team_gruppen_bestaetigungen from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_gruppen', 'betrieb',
   'Team-Chat Etappe 5 (07.11.2026) : eine Chat-Gruppe (Name, Typ, Bild). Saisie du quotidien : part avec la sortie d usine.',
   null, 1),
  ('team_gruppen_mitglieder', 'betrieb',
   'Team-Chat Etappe 5 : wer in welcher Gruppe ist, wer sie verwaltet. Suit sa gruppe.', null, 2),
  ('team_gruppen_nachrichten', 'betrieb',
   'Team-Chat Etappe 5 : der Faden einer Gruppe. Suit sa gruppe.', null, 2),
  ('team_gruppen_bestaetigungen', 'betrieb',
   'Team-Chat Etappe 5 : die Lesebestätigung einer Unterweisungs-Nachricht, Nachweis im Profil. Suit sa nachricht.', null, 3)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- Das Recht schreiben.chat_gruppen (Modell 20261031138100) : die Katalogzeile,
-- und die Saat NUR beim ersten Mal (eine spätere Änderung der Verwaltung bleibt).
-- ------------------------------------------------------------
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'schreiben.chat_gruppen');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('schreiben.chat_gruppen', 'schreiben', 'Kommunikation', 'Chat-Gruppen (anlegen, umbenennen, Mitglieder)',
       'Darf im Team-Chat Gruppen anlegen und die Gruppen, die er verwaltet, umbenennen, ihr Bild setzen, Mitglieder hinzufügen oder entfernen und Unterweisungen mit Lesebestätigung senden. Ohne dieses Recht nur in seinen Gruppen lesen und schreiben.',
       array['master', 'chefin', 'teamleiter', 'einsatzleiter']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('administrator',      'schreiben.chat_gruppen'),
      ('geschaeftsfuehrung', 'schreiben.chat_gruppen'),
      ('teamleiter',         'schreiben.chat_gruppen'),
      ('einsatzleiter',      'schreiben.chat_gruppen')
    on conflict do nothing;
  end if;
end
$do$;

-- ------------------------------------------------------------
-- Die Türen (intern, nie vom Client).
-- ------------------------------------------------------------
create or replace function public.team_gruppe_konto(p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.team_dispo_konto(p_profil) or public.team_ma_konto(p_profil);
$$;
revoke execute on function public.team_gruppe_konto(uuid) from public, anon, authenticated;
grant execute on function public.team_gruppe_konto(uuid) to service_role;

create or replace function public.team_gruppe_mitglied(p_gruppe uuid, p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.team_gruppen_mitglieder m where m.gruppe = p_gruppe and m.profil = p_profil);
$$;
revoke execute on function public.team_gruppe_mitglied(uuid, uuid) from public, anon, authenticated;
grant execute on function public.team_gruppe_mitglied(uuid, uuid) to service_role;

create or replace function public.team_gruppe_darf_verwalten(p_gruppe uuid, p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.hat_recht_fuer(p_profil, 'schreiben.chat_gruppen')
     and exists (select 1 from public.team_gruppen_mitglieder m
                  where m.gruppe = p_gruppe and m.profil = p_profil and m.verwalter);
$$;
revoke execute on function public.team_gruppe_darf_verwalten(uuid, uuid) from public, anon, authenticated;
grant execute on function public.team_gruppe_darf_verwalten(uuid, uuid) to service_role;

-- Der Einlass jeder RPC : ein aktives Konto, sonst 42501.
create or replace function public.team_gruppe_ich()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.team_gruppe_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return ich;
end;
$$;
revoke execute on function public.team_gruppe_ich() from public, anon, authenticated;
grant execute on function public.team_gruppe_ich() to service_role;

-- ------------------------------------------------------------
-- ANLEGEN : Name, Typ, Mitglieder (aktive Konten). Wer anlegt, ist Verwalter.
-- ------------------------------------------------------------
create or replace function public.team_gruppe_anlegen(p_name text, p_typ text, p_mitglieder uuid[] default '{}')
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  g   uuid;
  n   text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
begin
  if not public.hat_recht_fuer(ich, 'schreiben.chat_gruppen') then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if char_length(n) not between 1 and 80 then
    raise exception 'Name fehlt oder ist zu lang' using errcode = '22023';
  end if;
  if p_typ is null or p_typ not in ('allgemein', 'unterweisung', 'projekt') then
    raise exception 'Unbekannter Gruppentyp' using errcode = '22023';
  end if;
  if exists (select 1 from unnest(coalesce(p_mitglieder, '{}')) x where not public.team_gruppe_konto(x)) then
    raise exception 'Mitglied nicht erlaubt' using errcode = '22023';
  end if;
  insert into public.team_gruppen (name, typ, erstellt_von) values (n, p_typ, ich) returning id into g;
  insert into public.team_gruppen_mitglieder (gruppe, profil, verwalter) values (g, ich, true);
  insert into public.team_gruppen_mitglieder (gruppe, profil)
    select distinct g, x from unnest(coalesce(p_mitglieder, '{}')) x where x <> ich
  on conflict do nothing;
  return g;
end;
$$;
revoke execute on function public.team_gruppe_anlegen(text, text, uuid[]) from public, anon;
grant execute on function public.team_gruppe_anlegen(text, text, uuid[]) to authenticated, service_role;

-- ------------------------------------------------------------
-- VERWALTEN : umbenennen, Bild, Mitglieder.
-- ------------------------------------------------------------
create or replace function public.team_gruppe_umbenennen(p_gruppe uuid, p_name text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  n   text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
begin
  if not public.team_gruppe_darf_verwalten(p_gruppe, ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if char_length(n) not between 1 and 80 then
    raise exception 'Name fehlt oder ist zu lang' using errcode = '22023';
  end if;
  update public.team_gruppen set name = n, geaendert_am = now() where id = p_gruppe;
end;
$$;
revoke execute on function public.team_gruppe_umbenennen(uuid, text) from public, anon;
grant execute on function public.team_gruppe_umbenennen(uuid, text) to authenticated, service_role;

create or replace function public.team_gruppe_bild_setzen(p_gruppe uuid, p_bild text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  b   text := nullif(btrim(coalesce(p_bild, '')), '');
begin
  if not public.team_gruppe_darf_verwalten(p_gruppe, ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if b is not null and (b !~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$' or char_length(b) > 400000) then
    raise exception 'Bild nicht erlaubt' using errcode = '22023';
  end if;
  update public.team_gruppen set bild = b, geaendert_am = now() where id = p_gruppe;
end;
$$;
revoke execute on function public.team_gruppe_bild_setzen(uuid, text) from public, anon;
grant execute on function public.team_gruppe_bild_setzen(uuid, text) to authenticated, service_role;

-- p_hinzu : neue Mitglieder (aktive Konten) ; p_weg : entfernen ;
-- p_verwalter : wer (nach dem Schritt) Verwalter ist, null = unverändert.
create or replace function public.team_gruppe_mitglieder_setzen(p_gruppe uuid, p_hinzu uuid[] default '{}',
  p_weg uuid[] default '{}', p_verwalter uuid[] default null)
returns void
language plpgsql
volatile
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
  insert into public.team_gruppen_mitglieder (gruppe, profil)
    select distinct p_gruppe, x from unnest(coalesce(p_hinzu, '{}')) x
  on conflict do nothing;
  delete from public.team_gruppen_mitglieder m where m.gruppe = p_gruppe and m.profil = any (coalesce(p_weg, '{}'));
  if p_verwalter is not null then
    update public.team_gruppen_mitglieder m set verwalter = (m.profil = any (p_verwalter)) where m.gruppe = p_gruppe;
  end if;
  if not exists (select 1 from public.team_gruppen_mitglieder m where m.gruppe = p_gruppe and m.verwalter) then
    raise exception 'Eine Gruppe braucht mindestens einen Verwalter' using errcode = '22023';
  end if;
  update public.team_gruppen set geaendert_am = now() where id = p_gruppe;
end;
$$;
revoke execute on function public.team_gruppe_mitglieder_setzen(uuid, uuid[], uuid[], uuid[]) from public, anon;
grant execute on function public.team_gruppe_mitglieder_setzen(uuid, uuid[], uuid[], uuid[]) to authenticated, service_role;

-- ------------------------------------------------------------
-- LESEN : meine Gruppen ; eine Gruppe (nur Mitglieder) ; wen ich hinzufügen kann.
-- Namen über team_anzeige_name : nie eine Adresse.
-- ------------------------------------------------------------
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
               'mitglieder', (select count(*) from public.team_gruppen_mitglieder x where x.gruppe = g.id),
               'letzte', (select jsonb_build_object('text', case when n.zurueckgezogen is null then left(n.text, 160) end, 'am', n.am)
                            from public.team_gruppen_nachrichten n where n.gruppe = g.id order by n.am desc limit 1),
               'offen', (select count(*) from public.team_gruppen_nachrichten n
                          where n.gruppe = g.id and n.bestaetigung and n.zurueckgezogen is null and n.von is distinct from ich
                            and not exists (select 1 from public.team_gruppen_bestaetigungen b where b.nachricht = n.id and b.profil = ich)))
             order by g.name)
        from public.team_gruppen g
        join public.team_gruppen_mitglieder m on m.gruppe = g.id and m.profil = ich), '[]'::jsonb));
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
         where m.gruppe = g.id), '[]'::jsonb),
      'nachrichten', coalesce((
        select jsonb_agg(jsonb_build_object(
                 'id', n.id, 'am', n.am, 'mein', n.von = ich,
                 'wer', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = n.von), 'Kollege'),
                 'text', case when n.zurueckgezogen is null then n.text end,
                 'zurueckgezogen', n.zurueckgezogen is not null,
                 'bestaetigung', n.bestaetigung,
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

-- Wen ein Verwalter hinzufügen kann : aktive Konten, nur Name und id.
create or replace function public.team_gruppe_kandidaten(p_gruppe uuid default null)
returns table (id uuid, name text, seite text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
begin
  if not (case when p_gruppe is null then public.hat_recht_fuer(ich, 'schreiben.chat_gruppen')
               else public.team_gruppe_darf_verwalten(p_gruppe, ich) end) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return query
    select p.id, public.team_anzeige_name(p.name, p.email),
           case when p.role = 'disposition' then 'dispo' else 'baustelle' end
      from public.profiles p
     where public.team_gruppe_konto(p.id) and p.id <> ich
       and (p_gruppe is null or not public.team_gruppe_mitglied(p_gruppe, p.id))
     order by 2;
end;
$$;
revoke execute on function public.team_gruppe_kandidaten(uuid) from public, anon;
grant execute on function public.team_gruppe_kandidaten(uuid) to authenticated, service_role;

-- ------------------------------------------------------------
-- SCHREIBEN im Faden (Mitglieder) ; mit Lesebestätigung nur Verwalter einer
-- Unterweisungs-Gruppe. Die id kommt vom Client (Wiederholung = derselbe Eintrag).
-- ------------------------------------------------------------
create or replace function public.team_gruppe_senden(p_gruppe uuid, p_id text, p_text text, p_bestaetigung boolean default false)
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
  if not public.team_gruppe_mitglied(p_gruppe, ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if coalesce(p_bestaetigung, false) and not (
       public.team_gruppe_darf_verwalten(p_gruppe, ich)
       and exists (select 1 from public.team_gruppen g where g.id = p_gruppe and g.typ = 'unterweisung')) then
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
  insert into public.team_gruppen_nachrichten (id, gruppe, von, text, bestaetigung)
  values (p_id, p_gruppe, ich, t, coalesce(p_bestaetigung, false));
end;
$$;
revoke execute on function public.team_gruppe_senden(uuid, text, text, boolean) from public, anon;
grant execute on function public.team_gruppe_senden(uuid, text, text, boolean) to authenticated, service_role;

create or replace function public.team_gruppe_zurueckziehen(p_id text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
begin
  update public.team_gruppen_nachrichten n set zurueckgezogen = coalesce(n.zurueckgezogen, now())
   where n.id = p_id and n.von = ich and public.team_gruppe_mitglied(n.gruppe, ich);
  if not found then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function public.team_gruppe_zurueckziehen(text) from public, anon;
grant execute on function public.team_gruppe_zurueckziehen(text) to authenticated, service_role;

-- ------------------------------------------------------------
-- BESTÄTIGEN : die eigene Lesebestätigung (einmal ; Wiederholung ändert nichts).
-- ------------------------------------------------------------
create or replace function public.team_gruppe_bestaetigen(p_nachricht text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  n   public.team_gruppen_nachrichten;
begin
  select * into n from public.team_gruppen_nachrichten x where x.id = p_nachricht;
  if not found or not public.team_gruppe_mitglied(n.gruppe, ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if not n.bestaetigung or n.zurueckgezogen is not null or n.von = ich then
    raise exception 'Keine Bestätigung möglich' using errcode = '22023';
  end if;
  insert into public.team_gruppen_bestaetigungen (nachricht, profil) values (p_nachricht, ich)
  on conflict do nothing;
end;
$$;
revoke execute on function public.team_gruppe_bestaetigen(text) from public, anon;
grant execute on function public.team_gruppe_bestaetigen(text) to authenticated, service_role;

-- ------------------------------------------------------------
-- NACHWEIS : meine Lesebestätigungen (fürs Profil). Nur die EIGENEN ; bleibt,
-- auch wenn ich die Gruppe verlasse (der Nachweis gehört der Person).
-- ------------------------------------------------------------
create or replace function public.team_gruppen_meine_nachweise()
returns table (nachricht_id text, gruppe text, text text, gesendet timestamptz, bestaetigt timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
begin
  return query
    select n.id, g.name, left(n.text, 300), n.am, b.am
      from public.team_gruppen_bestaetigungen b
      join public.team_gruppen_nachrichten n on n.id = b.nachricht
      join public.team_gruppen g on g.id = n.gruppe
     where b.profil = ich
     order by b.am desc;
end;
$$;
revoke execute on function public.team_gruppen_meine_nachweise() from public, anon;
grant execute on function public.team_gruppen_meine_nachweise() to authenticated, service_role;
