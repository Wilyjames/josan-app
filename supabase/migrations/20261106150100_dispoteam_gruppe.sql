-- ============================================================
--  06.11.2026 · DISPO-TEAM — DIE GRUPPE « Dispo » (Wilfrid, über die Koordination).
--
--  EIN fester Gruppen-Faden, den jede und jeder der Disposition liest und
--  beschreibt. Mitglieder = jedes AKTIVE Dispo-Konto, kein Testkonto
--  (public.ist_testkonto, 20261106140000) — zur Laufzeit berechnet, keine Liste.
--  Wer neu dazukommt, sieht die Geschichte ; ein deaktiviertes Konto sieht nichts.
--
--  RECHTE : die Tabellen haben RLS ohne Policy für authenticated — nur die
--  SECURITY-DEFINER-Funktionen unten lesen und schreiben, und jede prüft
--  zuerst die Mitgliedschaft. Ein Mitarbeiter liest nichts. KEIN DELETE :
--  eine zurückgezogene Nachricht wird markiert (zurueckgezogen_am), nie gelöscht.
--  ARTEN (Entscheid 06.11) : Nachricht, Sprachnachricht, Empfehlung, Verweis ;
--  Aufgabe, Frage, Erinnerung werden von dispo_gruppe_senden abgewiesen.
--
--  PUSH : jede Nachricht klingelt bei allen Mitgliedern außer dem Autor —
--  « Dispo · <Vorname> », nie der Text — über notification_upsert (die
--  bestehende Kette). « Gruppe stummschalten » (je Person) nimmt den Push,
--  nicht die Pastille (die rechnet der Client aus den Vermerken).
--  Wiederholbar.
-- ============================================================

create table if not exists public.dispo_gruppe_nachrichten (
  id                text primary key check (char_length(id) between 1 and 80),
  von               uuid not null references public.profiles (id),
  ts                timestamptz not null default now(),
  inhalt            jsonb not null check (jsonb_typeof(inhalt) = 'object' and pg_column_size(inhalt) <= 16384),
  zurueckgezogen_am timestamptz null
);
create index if not exists dispo_gruppe_nachrichten_ts on public.dispo_gruppe_nachrichten (ts);

create table if not exists public.dispo_gruppe_vermerke (
  nachricht_id text not null references public.dispo_gruppe_nachrichten (id),
  profil       uuid not null references public.profiles (id),
  zugestellt_am timestamptz not null default now(),
  gelesen_am    timestamptz null,
  primary key (nachricht_id, profil)
);

create table if not exists public.dispo_gruppe_reaktionen (
  nachricht_id text not null references public.dispo_gruppe_nachrichten (id),
  profil       uuid not null references public.profiles (id),
  emoji        text not null check (char_length(emoji) between 1 and 16),
  am           timestamptz not null default now(),
  primary key (nachricht_id, profil, emoji)
);

create table if not exists public.dispo_gruppe_stumm (
  profil uuid primary key references public.profiles (id),
  stumm  boolean not null default false
);

alter table public.dispo_gruppe_nachrichten enable row level security;
alter table public.dispo_gruppe_vermerke   enable row level security;
alter table public.dispo_gruppe_reaktionen enable row level security;
alter table public.dispo_gruppe_stumm      enable row level security;
revoke all on public.dispo_gruppe_nachrichten, public.dispo_gruppe_vermerke, public.dispo_gruppe_reaktionen, public.dispo_gruppe_stumm
  from public, anon, authenticated;

-- Mitglied : aktives Dispo-Konto, kein Testkonto.
create or replace function public.dispo_gruppe_mitglied(p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p
                  where p.id = p_profil and p.role = 'disposition' and coalesce(p.aktiv, false)
                    and not public.ist_testkonto(p.email));
$$;
revoke execute on function public.dispo_gruppe_mitglied(uuid) from public, anon, authenticated;
grant execute on function public.dispo_gruppe_mitglied(uuid) to service_role;

-- Lesen : die ganze Gruppe (oder seit p_seit), mit Vermerken, Reaktionen,
-- Mitgliedern (id, email, name) und meinem Stumm-Stand. Nicht-Mitglied : null.
create or replace function public.dispo_gruppe_lesen(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid();
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then return null; end if;
  return jsonb_build_object(
    'nachrichten', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'von', n.von, 'ts', n.ts, 'inhalt', n.inhalt,
        'zurueckgezogen_am', n.zurueckgezogen_am) order by n.ts)
      from public.dispo_gruppe_nachrichten n where p_seit is null or n.ts > p_seit), '[]'::jsonb),
    'vermerke', coalesce((select jsonb_agg(jsonb_build_object('n', v.nachricht_id, 'p', v.profil, 'z', v.zugestellt_am, 'g', v.gelesen_am))
      from public.dispo_gruppe_vermerke v join public.dispo_gruppe_nachrichten n on n.id = v.nachricht_id
      where p_seit is null or n.ts > p_seit or v.gelesen_am > p_seit or v.zugestellt_am > p_seit), '[]'::jsonb),
    'reaktionen', coalesce((select jsonb_agg(jsonb_build_object('n', r.nachricht_id, 'p', r.profil, 'e', r.emoji))
      from public.dispo_gruppe_reaktionen r), '[]'::jsonb),
    'mitglieder', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'email', lower(btrim(p.email)), 'name', p.name, 'drole', p.drole))
      from public.profiles p where public.dispo_gruppe_mitglied(p.id)), '[]'::jsonb),
    'stumm', coalesce((select s.stumm from public.dispo_gruppe_stumm s where s.profil = ich), false));
end $$;
revoke execute on function public.dispo_gruppe_lesen(timestamptz) from public, anon;
grant execute on function public.dispo_gruppe_lesen(timestamptz) to authenticated, service_role;

-- Senden : als ICH (auth.uid()), nie als jemand anderes ; idempotent je id.
-- Danach die Glocke an jedes andere Mitglied, das nicht stumm ist.
-- MJ-A (relecture finale 06.11) : LA règle des noms du client (roles.js personName), côté
-- serveur, pour le titre du push : nom propre (un « nom » qui contient @ est VIDE) → nom tiré
-- de l'adresse (« anna.meier » → « Anna Meier », initiale « P. », coupé au +) → « Kollege » ;
-- une adresse de fonction ou un rôle n'est jamais un nom : « Gemeinsames Konto ». JAMAIS
-- l'e-mail. Le titre prend le premier mot (« Dispo · Anna »), sauf une initiale (« P. Nom »).
create or replace function public.dispo_anzeige_vorname(p_name text, p_email text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_n    text := btrim(coalesce(p_name, ''));
  v_a    text := '';
  v_src  text;
  v_tok  text;
  v_teil text[];
  v_f    text;
  v_w    text;
  v_fw   text[] := array['dispo','admin','master','info','office','kontakt','buero','service','test','chef','team','zentrale','disposition',
    'chefin','teamleiter','einsatzleiter','statistiker','kraftstoff','fuhrpark','verwaltung','lohn','material','lnb','projektmanager',
    'unterkunft','fahrgemeinschaft','qm','administrator','geschaeftsfuehrung','einsatzleitung','lohnbuchhaltung','materialwirtschaft',
    'ln-management','qualitaetsmanagement'];
begin
  if position('@' in v_n) > 0 then v_n := ''; end if;
  if v_n <> '' then
    v_w := split_part(regexp_replace(v_n, '\s+', ' ', 'g'), ' ', 1);
    return case when v_w ~ '^.\.$' then regexp_replace(v_n, '\s+', ' ', 'g') else v_w end;
  end if;
  foreach v_src in array array[coalesce(p_email, ''), coalesce(p_name, '')] loop
    exit when v_a <> '';
    v_teil := '{}';
    foreach v_tok in array regexp_split_to_array(split_part(split_part(btrim(v_src), '@', 1), '+', 1), '[._[:space:]]+') loop
      v_tok := regexp_replace(regexp_replace(v_tok, '[^[:alpha:]''’-]', '', 'g'), '^[''’-]+|[''’-]+$', '', 'g');
      continue when v_tok = '';
      v_teil := v_teil || case when length(v_tok) = 1 then upper(v_tok) || '.' else initcap(v_tok) end;
    end loop;
    v_a := coalesce(array_to_string(v_teil, ' '), '');
  end loop;
  if v_a = '' then return 'Kollege'; end if;
  foreach v_src in array array[v_a, split_part(v_a, ' ', 1)] loop
    v_f := btrim(replace(replace(replace(replace(lower(v_src), 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss'));
    if v_f = any (v_fw) then return 'Gemeinsames Konto'; end if;
  end loop;
  v_w := split_part(v_a, ' ', 1);
  return case when v_w ~ '^.\.$' then v_a else v_w end;
end;
$$;
grant execute on function public.dispo_anzeige_vorname(text, text) to authenticated, service_role;

create or replace function public.dispo_gruppe_senden(p_id text, p_inhalt jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_vorname text;
  v_neu boolean;
  m record;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_inhalt is null or jsonb_typeof(p_inhalt) <> 'object' then raise exception 'Inhalt fehlt' using errcode = '22023'; end if;
  -- Décision 06.11 : Nachricht, Sprachnachricht, Empfehlung, Verweis — jamais Aufgabe, Frage, Erinnerung.
  if coalesce(nullif(p_inhalt ->> 'art', ''), 'nachricht') not in ('nachricht', 'audio', 'empfehlung', 'verweis') then
    raise exception 'In der Gruppe nicht möglich' using errcode = '22023';
  end if;
  insert into public.dispo_gruppe_nachrichten (id, von, inhalt)
  -- m5 : liste blanche — der Absender kommt NUR aus auth.uid() ; Vermerke und Reaktionen NUR aus ihren Tabellen.
  values (p_id, ich, (select coalesce(jsonb_object_agg(e.k, e.v), '{}'::jsonb) from jsonb_each(p_inhalt) as e(k, v)
                       where e.k in ('text', 'art', 'titel', 'verweis', 'zitat', 'audio')))
  on conflict (id) do nothing
  returning true into v_neu;
  if not coalesce(v_neu, false) then
    return jsonb_build_object('id', p_id, 'neu', false);
  end if;
  insert into public.dispo_gruppe_vermerke (nachricht_id, profil, zugestellt_am, gelesen_am) values (p_id, ich, now(), now())
  on conflict do nothing;
  select public.dispo_anzeige_vorname(p.name, p.email) into v_vorname   -- MJ-A : jamais un e-mail
    from public.profiles p where p.id = ich;
  for m in select p.id from public.profiles p
            where public.dispo_gruppe_mitglied(p.id) and p.id <> ich
              and not coalesce((select s.stumm from public.dispo_gruppe_stumm s where s.profil = p.id), false) loop
    perform public.notification_upsert(m.id, 'dispo_nachricht', 'wichtig'::public.notification_prioritaet,
      'Dispo · ' || v_vorname, 'Im Dispo-Team öffnen, um sie zu lesen.', jsonb_build_object('dispoTeam', 'gruppe:dispo'),
      'dg:' || p_id || ':konto:' || m.id::text, ich);
  end loop;
  return jsonb_build_object('id', p_id, 'neu', true);
end $$;
revoke execute on function public.dispo_gruppe_senden(text, jsonb) from public, anon;
grant execute on function public.dispo_gruppe_senden(text, jsonb) to authenticated, service_role;

-- Vermerken : zugestellt (Empfang) oder gelesen — EINE Schreibung für viele Ids, nur für MICH.
create or replace function public.dispo_gruppe_vermerken(p_ids text[], p_gelesen boolean default false)
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid(); v_zahl integer;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  insert into public.dispo_gruppe_vermerke (nachricht_id, profil, zugestellt_am, gelesen_am)
  select n.id, ich, now(), case when p_gelesen then now() end
    from public.dispo_gruppe_nachrichten n where n.id = any (coalesce(p_ids, '{}'))
  on conflict (nachricht_id, profil) do update
    set gelesen_am = coalesce(public.dispo_gruppe_vermerke.gelesen_am, excluded.gelesen_am)
  where p_gelesen and public.dispo_gruppe_vermerke.gelesen_am is null;
  get diagnostics v_zahl = row_count;
  return v_zahl;
end $$;
revoke execute on function public.dispo_gruppe_vermerken(text[], boolean) from public, anon;
grant execute on function public.dispo_gruppe_vermerken(text[], boolean) to authenticated, service_role;

-- Reagieren : meine Reaktion umschalten (da → weg, sonst dazu).
create or replace function public.dispo_gruppe_reagieren(p_id text, p_emoji text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid(); v_weg integer;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  delete from public.dispo_gruppe_reaktionen where nachricht_id = p_id and profil = ich and emoji = p_emoji;
  get diagnostics v_weg = row_count;
  if v_weg > 0 then return false; end if;
  insert into public.dispo_gruppe_reaktionen (nachricht_id, profil, emoji) values (p_id, ich, p_emoji);
  return true;
end $$;
revoke execute on function public.dispo_gruppe_reagieren(text, text) from public, anon;
grant execute on function public.dispo_gruppe_reagieren(text, text) to authenticated, service_role;

-- Stumm : nur mein eigener Stand.
create or replace function public.dispo_gruppe_stumm_setzen(p_stumm boolean)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid();
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  insert into public.dispo_gruppe_stumm (profil, stumm) values (ich, coalesce(p_stumm, false))
  on conflict (profil) do update set stumm = excluded.stumm;
  return coalesce(p_stumm, false);
end $$;
revoke execute on function public.dispo_gruppe_stumm_setzen(boolean) from public, anon;
grant execute on function public.dispo_gruppe_stumm_setzen(boolean) to authenticated, service_role;

-- Zurückziehen : nur die eigene Nachricht, markiert, nie gelöscht.
create or replace function public.dispo_gruppe_zurueckziehen(p_id text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid(); v_zahl integer;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  update public.dispo_gruppe_nachrichten set zurueckgezogen_am = now()
   where id = p_id and von = ich and zurueckgezogen_am is null;
  get diagnostics v_zahl = row_count;
  return v_zahl > 0;
end $$;
revoke execute on function public.dispo_gruppe_zurueckziehen(text) from public, anon;
grant execute on function public.dispo_gruppe_zurueckziehen(text) to authenticated, service_role;

comment on table public.dispo_gruppe_nachrichten is
  '06.11.2026 · Dispo-Team, Gruppe « Dispo » : nur über die SECURITY-DEFINER-Funktionen dispo_gruppe_* (Mitglied = aktives Dispo-Konto, kein Testkonto). Kein DELETE.';

-- ============================================================
--  MJ-B (relecture finale 06.11) : « X schreibt… » und das Signal « gruppe »
--  gehen als BROADCAST über den privaten Kanal `dispo-praesenz` (hooks.js).
--  20261103140000 öffnet ihn nur für `presence` ; ext04 hat keine
--  INSERT-Policy für Broadcast. Ohne die zwei Policies unten weist Realtime
--  beide Signale still ab (keine Echtzeit für die Gruppe, nie « schreibt »).
--  Begrenzt : nur dieses Topic, nur `broadcast`, nur ein AKTIVES Dispo-Konto,
--  nie ein Testkonto, nie eine Mitarbeiter-Sitzung.
--  m3 (dieselbe Relecture) : ein Testkonto tritt auch der Presence nicht bei.
-- ============================================================
create or replace function public.dispo_praesenz_broadcast_darf()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1 from public.profiles p
     where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, false)
       and not public.ist_testkonto(p.email));
$$;
revoke all on function public.dispo_praesenz_broadcast_darf() from public, anon;
grant execute on function public.dispo_praesenz_broadcast_darf() to authenticated;

-- m3 : die Presence-Tür (20261103140000) — dieselbe, ohne Testkonto.
create or replace function public.dispo_praesenz_kanal_darf()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select auth.uid() is not null and not public.app_state_ma_sitzung()
     and not exists (select 1 from public.profiles p where p.id = auth.uid() and public.ist_testkonto(p.email));
$$;
revoke all on function public.dispo_praesenz_kanal_darf() from public, anon;
grant execute on function public.dispo_praesenz_kanal_darf() to authenticated;

do $$
begin
  if to_regclass('realtime.messages') is null then return; end if;
  execute 'drop policy if exists dispo_praesenz_broadcast_lesen on realtime.messages';
  execute $p$create policy dispo_praesenz_broadcast_lesen on realtime.messages for select to authenticated
    using ((select realtime.topic()) = 'dispo-praesenz' and extension = 'broadcast'
           and public.dispo_praesenz_broadcast_darf())$p$;
  execute 'drop policy if exists dispo_praesenz_broadcast_senden on realtime.messages';
  execute $p$create policy dispo_praesenz_broadcast_senden on realtime.messages for insert to authenticated
    with check ((select realtime.topic()) = 'dispo-praesenz' and extension = 'broadcast'
                and public.dispo_praesenz_broadcast_darf())$p$;
end $$;
