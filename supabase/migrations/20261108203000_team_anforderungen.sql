-- ============================================================
--  07.11.2026 · TEAM-CHAT PHASE 2 · T2-k — DIE ANFORDERUNG (v13) UND DIE
--  FÄLLIGKEIT « FÜR DICH » (V12-4), VOM SERVER GETRAGEN (A, s6g1).
--
--  Die Disposition stellt im Chat eine « Anforderung an Mitarbeiter » :
--  sieben Typen (v13), Details, FRIST PFLICHT (Wilfrid : die Dispo setzt sie,
--  immer), Empfänger = Mitarbeiter-Konten. Jeder Empfänger antwortet für
--  SICH (eine Zeile je Empfänger) ; die Dispo sieht « X von Y erledigt »,
--  pro Person erledigt / offen / überfällig, und die Zahl der Relancen.
--
--  VERBUNDEN MIT DEN BESTEHENDEN FLÜSSEN : jeder Typ nennt seinen Fluss
--  (`fluss`) — bestaetigung (Schicht, Wochenplan), ln, kraftstoff
--  (Tankbeleg, an eine BESTEHENDE Kraftstoff-Anfrage gebunden, Q1),
--  anschlaege (Aushang, KV ANSCHLAEGE_KEY), verfuegbarkeit, checkliste.
--  Die Anforderung ERSETZT keinen Fluss : der Mitarbeiter reicht im Fluss
--  selbst ein, und seine Antwort trägt nur den VERWEIS (`beleg`, z. B. die
--  Datei-Id des LN, die Id der Kraftstoff-Anfrage, die Id des Aushangs) —
--  der Server prüft nicht das Objekt des Flusses (das lebt im KV), er
--  speichert den Verweis. Eine Checkliste ist erledigt, wenn ALLE Punkte
--  abgehakt sind ; jede andere Antwort (auch « nein » bei der Verfügbarkeit)
--  ist eine Antwort.
--
--  FÜR DICH : `team_fuer_dich_lesen()` rechnet die Fälligkeit JEDES offenen
--  Punktes zur Lesezeit (Europe/Berlin) : Dringend (überfällig oder < 6 h),
--  Heute & morgen, Später ; Etikett « Überfällig » / « in X Std. » /
--  « heute HH:MM » / « morgen » / « TT.MM. ». Der Client rät nichts.
--
--  ERINNERN : die Dispo (« Erinnern », « Alle Überfälligen erinnern »)
--  klingelt NUR bei Empfängern ohne Antwort, über notification_upsert (Glocke
--  + bestehende Push-Kette), « Die Disposition hat erinnert », zählt die
--  Relance ; dieselbe Person nicht zweimal in 10 Minuten (Doppelklick, zwei
--  Fenster). AUTO-ERINNERUNG : `team_anforderung_auto_erinnern()` (nur
--  service_role) — einmal 2 h vor der Frist, einmal nach der Frist. Die
--  geplante Aufgabe (cron) setzt A bei der Pose : diese Migration plant NICHTS.
--
--  NIE DAS WORT « AUFGABE » beim Mitarbeiter (Wilfrid, v23) : Glocke und
--  « Für dich » sagen « Anfrage », « Bitte … ». Nie der Text in der Glocke.
--
--  RECHTE (Modell 20261106150100) : RLS ohne Policy, alles REVOKED ; nur die
--  SECURITY-DEFINER-Funktionen lesen und schreiben, und jede prüft zuerst :
--    · STELLEN, ERINNERN, LESEN (alle) : aktives Dispo-Konto, kein Testkonto
--      (Q11, Wilfrid : der Panel zeigt ALLE Anforderungen der Disposition ;
--      « Meine Baustellen » filtert der Client über details.bezug) ;
--    · ZURÜCKZIEHEN : nur der Absender ;
--    · ANTWORTEN, FÜR DICH : nur ein AKTIVES Mitarbeiter-Konto, nur SEINE
--      Zeile — ein Mitarbeiter sieht nie die Antwort eines Kollegen, nie eine
--      Anforderung, deren Empfänger er nicht ist.
--  Kein DELETE : zurückgezogen wird markiert. Jede Geste hat ihre Zeile in
--  team_anforderung_verlauf — nie der Text. Wiederholbar.
-- ============================================================

create table if not exists public.team_anforderung (
  id                text primary key check (id ~ '^[A-Za-z0-9._:-]{1,80}$'),
  typ               text not null check (typ in ('schicht_bestaetigen', 'ln_anfordern', 'tankbeleg_anfordern',
                      'verfuegbarkeit_abfragen', 'aushang_lesebestaetigung', 'checkliste', 'wochenplan_senden')),
  von               uuid not null references public.profiles (id),
  erstellt_am       timestamptz not null default now(),
  frist             timestamptz not null,
  details           jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object' and pg_column_size(details) <= 16384),
  zurueckgezogen_am timestamptz null
);
create index if not exists team_anforderung_frist on public.team_anforderung (frist) where zurueckgezogen_am is null;

create table if not exists public.team_anforderung_empfaenger (
  anforderung_id      text not null references public.team_anforderung (id),
  profil              uuid not null references public.profiles (id),
  status              text not null default 'offen' check (status in ('offen', 'erledigt')),
  antwort             jsonb null check (antwort is null or (jsonb_typeof(antwort) = 'object' and pg_column_size(antwort) <= 4096)),
  beantwortet_am      timestamptz null,
  erinnert_zahl       integer not null default 0 check (erinnert_zahl >= 0),
  zuletzt_erinnert_am timestamptz null,
  auto_vor_am         timestamptz null,
  auto_nach_am        timestamptz null,
  primary key (anforderung_id, profil)
);
create index if not exists team_anforderung_empfaenger_profil on public.team_anforderung_empfaenger (profil);

create table if not exists public.team_anforderung_verlauf (
  id             bigserial primary key,
  anforderung_id text not null references public.team_anforderung (id),
  profil         uuid null references public.profiles (id),        -- null = der Server (Auto-Erinnerung)
  aktion         text not null check (aktion in ('gestellt', 'beantwortet', 'erinnert', 'auto_vor_frist', 'auto_nach_frist', 'zurueckgezogen')),
  zahl           integer null,
  am             timestamptz not null default now()
);
create index if not exists team_anforderung_verlauf_anf on public.team_anforderung_verlauf (anforderung_id);

alter table public.team_anforderung            enable row level security;
alter table public.team_anforderung_empfaenger enable row level security;
alter table public.team_anforderung_verlauf    enable row level security;
revoke all on public.team_anforderung, public.team_anforderung_empfaenger, public.team_anforderung_verlauf
  from public, anon, authenticated;
revoke all on sequence public.team_anforderung_verlauf_id_seq from public, anon, authenticated;

-- ------------------------------------------------------------
--  Die Türen : wer ist Dispo, wer ist Mitarbeiter (aktiv, kein Testkonto).
-- ------------------------------------------------------------
create or replace function public.team_dispo_konto(p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_profil is not null and exists (select 1 from public.profiles p
    where p.id = p_profil and p.role = 'disposition' and coalesce(p.aktiv, false) and not public.ist_testkonto(p.email));
$$;
revoke execute on function public.team_dispo_konto(uuid) from public, anon, authenticated;
grant execute on function public.team_dispo_konto(uuid) to service_role;

create or replace function public.team_ma_konto(p_profil uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_profil is not null and exists (select 1 from public.profiles p
    where p.id = p_profil and p.role = 'mitarbeiter' and coalesce(p.aktiv, false) and not public.ist_testkonto(p.email));
$$;
revoke execute on function public.team_ma_konto(uuid) from public, anon, authenticated;
grant execute on function public.team_ma_konto(uuid) to service_role;

-- Der Name des Typs, wie ihn der MITARBEITER liest (nie « Aufgabe »).
create or replace function public.team_anforderung_titel(p_typ text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_typ
    when 'schicht_bestaetigen'      then 'Schicht bestätigen'
    when 'ln_anfordern'             then 'Leistungsnachweis senden'
    when 'tankbeleg_anfordern'      then 'Tankbeleg senden'
    when 'verfuegbarkeit_abfragen'  then 'Verfügbarkeit angeben'
    when 'aushang_lesebestaetigung' then 'Aushang lesen & bestätigen'
    when 'checkliste'               then 'Baustellen-Checkliste'
    when 'wochenplan_senden'        then 'Wochenplan ansehen'
  end;
$$;
grant execute on function public.team_anforderung_titel(text) to authenticated, service_role;

-- Der bestehende Fluss je Typ.
create or replace function public.team_anforderung_fluss(p_typ text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_typ
    when 'schicht_bestaetigen'      then 'bestaetigung'
    when 'wochenplan_senden'        then 'bestaetigung'
    when 'ln_anfordern'             then 'ln'
    when 'tankbeleg_anfordern'      then 'kraftstoff'
    when 'verfuegbarkeit_abfragen'  then 'verfuegbarkeit'
    when 'aushang_lesebestaetigung' then 'anschlaege'
    when 'checkliste'               then 'checkliste'
  end;
$$;
grant execute on function public.team_anforderung_fluss(text) to authenticated, service_role;

-- m-k1 (C.rel-dt z1jn) : der Name eines Empfängers, NIE eine Adresse — der
-- Profilname, wenn er keine ist ; sonst aus dem lokalen Teil der Adresse
-- (« ben.bauer » → « Ben Bauer », bis zum +) ; sonst « Kollege ».
create or replace function public.team_anzeige_name(p_name text, p_email text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when btrim(coalesce(p_name, '')) <> '' and position('@' in p_name) = 0 then regexp_replace(btrim(p_name), '\s+', ' ', 'g')
    else coalesce(nullif(btrim(initcap(regexp_replace(split_part(split_part(btrim(coalesce(nullif(p_email, ''), p_name, '')), '@', 1), '+', 1),
                                                     '[._[:space:]]+', ' ', 'g'))), ''), 'Kollege')
  end;
$$;
revoke execute on function public.team_anzeige_name(text, text) from public, anon;
grant execute on function public.team_anzeige_name(text, text) to authenticated, service_role;

-- Die Frist, lesbar (Europe/Berlin) : « 08.11. 14:00 ».
create or replace function public.team_frist_text(p_frist timestamptz)
returns text
language sql
stable
set search_path = ''
as $$
  select to_char(p_frist at time zone 'Europe/Berlin', 'DD.MM. HH24:MI');
$$;
grant execute on function public.team_frist_text(timestamptz) to authenticated, service_role;

-- Die Fälligkeit (V12-4), zur Lesezeit gerechnet.
create or replace function public.team_faelligkeit(p_frist timestamptz, p_jetzt timestamptz default now())
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_rest  numeric := extract(epoch from (p_frist - p_jetzt));
  v_tag   date := (p_frist at time zone 'Europe/Berlin')::date;
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_gruppe text;
  v_etikett text;
begin
  if p_frist is null then return null; end if;
  v_gruppe := case when v_rest < 6 * 3600 then 'dringend'
                   when v_tag <= v_heute + 1 then 'heute_morgen'
                   else 'spaeter' end;
  v_etikett := case when v_rest <= 0 then 'Überfällig'
                    when v_rest < 6 * 3600 then 'in ' || greatest(1, floor(v_rest / 3600))::int || ' Std.'
                    when v_tag = v_heute then 'heute ' || to_char(p_frist at time zone 'Europe/Berlin', 'HH24:MI')
                    when v_tag = v_heute + 1 then 'morgen'
                    else to_char(p_frist at time zone 'Europe/Berlin', 'DD.MM.') end;
  return jsonb_build_object('gruppe', v_gruppe, 'ueberfaellig', v_rest <= 0, 'etikett', v_etikett,
    'frist', p_frist, 'rest_minuten', floor(v_rest / 60)::bigint);
end $$;
grant execute on function public.team_faelligkeit(timestamptz, timestamptz) to authenticated, service_role;

-- Liste blanche des Details (Absender) und der Antwort (Mitarbeiter).
create or replace function public.team_anforderung_details_rein(p_typ text, p_details jsonb)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  d jsonb := coalesce(p_details, '{}'::jsonb);
  aus jsonb := '{}'::jsonb;
  b jsonb;
  punkte jsonb;
begin
  if jsonb_typeof(d) <> 'object' then raise exception 'Details ungültig' using errcode = '22023'; end if;
  if jsonb_typeof(d -> 'text') = 'string' and btrim(d ->> 'text') <> '' then
    aus := aus || jsonb_build_object('text', left(btrim(d ->> 'text'), 2000));
  end if;
  if jsonb_typeof(d -> 'bezug') = 'object' then
    select coalesce(jsonb_object_agg(e.k, to_jsonb(left(e.v #>> '{}', 120))), '{}'::jsonb) into b
      from jsonb_each(d -> 'bezug') as e(k, v)
     where e.k in ('baustelle', 'schicht', 'datum', 'kw', 'konv', 'aushang_id', 'anfrage_id')
       and jsonb_typeof(e.v) in ('string', 'number');
    if b <> '{}'::jsonb then aus := aus || jsonb_build_object('bezug', b); end if;
  end if;
  if p_typ = 'checkliste' then
    if jsonb_typeof(d -> 'punkte') <> 'array' then raise exception 'Checkliste ohne Punkte' using errcode = '22023'; end if;
    select coalesce(jsonb_agg(to_jsonb(left(btrim(x #>> '{}'), 200)) order by o), '[]'::jsonb) into punkte
      from jsonb_array_elements(d -> 'punkte') with ordinality as t(x, o)
     where jsonb_typeof(x) = 'string' and btrim(x #>> '{}') <> '';
    if jsonb_array_length(punkte) not between 1 and 30 then raise exception 'Checkliste : 1 bis 30 Punkte' using errcode = '22023'; end if;
    aus := aus || jsonb_build_object('punkte', punkte);
  end if;
  return aus;
end $$;
revoke execute on function public.team_anforderung_details_rein(text, jsonb) from public, anon, authenticated;

-- ------------------------------------------------------------
--  STELLEN — als ICH (auth.uid()), idempotent je id.
--  p_an : Profil-Ids oder « ma:<mitarbeiter_id> ». Wer kein aktives
--  Mitarbeiter-Konto ist, kommt in ohne_konto zurück (keine Zeile, keine Glocke).
-- ------------------------------------------------------------
create or replace function public.team_anforderung_stellen(p_id text, p_typ text, p_frist timestamptz, p_an text[], p_details jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_details jsonb;
  v_neu boolean;
  v_ohne text[] := '{}';
  v_ids uuid[] := '{}';
  v_eintrag text;
  v_profil uuid;
  v_zahl integer;
begin
  if not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if public.team_anforderung_titel(p_typ) is null then raise exception 'Unbekannter Typ' using errcode = '22023'; end if;
  if p_frist is null then raise exception 'Frist ist Pflicht' using errcode = '22023'; end if;
  if p_frist <= now() then raise exception 'Frist liegt in der Vergangenheit' using errcode = '22023'; end if;
  if p_frist > now() + interval '366 days' then raise exception 'Frist zu weit' using errcode = '22023'; end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9._:-]{1,80}$' then raise exception 'Id ungültig' using errcode = '22023'; end if;
  v_details := public.team_anforderung_details_rein(p_typ, p_details);

  foreach v_eintrag in array coalesce(p_an, '{}') loop
    v_eintrag := btrim(coalesce(v_eintrag, ''));
    continue when v_eintrag = '';
    v_profil := null;
    if v_eintrag like 'ma:%' then
      select p.id into v_profil from public.profiles p
       where p.mitarbeiter_id = substr(v_eintrag, 4) and public.team_ma_konto(p.id)
       order by p.created_at limit 1;
    elsif v_eintrag ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      v_profil := v_eintrag::uuid;
      if not public.team_ma_konto(v_profil) then v_profil := null; end if;
    end if;
    if v_profil is null then v_ohne := v_ohne || v_eintrag;
    elsif not v_profil = any (v_ids) then v_ids := v_ids || v_profil; end if;
  end loop;
  if cardinality(v_ids) = 0 then raise exception 'Kein Empfänger mit Konto' using errcode = '22023'; end if;
  if cardinality(v_ids) > 200 then raise exception 'Zu viele Empfänger' using errcode = '22023'; end if;

  insert into public.team_anforderung (id, typ, von, frist, details)
  values (p_id, p_typ, ich, p_frist, v_details)
  on conflict (id) do nothing
  returning true into v_neu;
  if not coalesce(v_neu, false) then
    return jsonb_build_object('id', p_id, 'neu', false, 'empfaenger',
      (select count(*) from public.team_anforderung_empfaenger e where e.anforderung_id = p_id), 'ohne_konto', to_jsonb(v_ohne));
  end if;

  -- m-k2 (C.rel-dt z1jn) : Frist schon in < 2 h → « Neue Anfrage » IST die Vorwarnung ;
  -- die Stufe « Frist läuft bald ab » gilt als gesendet. « Frist abgelaufen » bleibt.
  insert into public.team_anforderung_empfaenger (anforderung_id, profil, auto_vor_am)
  select p_id, unnest(v_ids), case when p_frist <= now() + interval '2 hours' then now() end on conflict do nothing;
  get diagnostics v_zahl = row_count;
  insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion, zahl) values (p_id, ich, 'gestellt', v_zahl);

  foreach v_profil in array v_ids loop
    perform public.notification_upsert(v_profil, 'team_anforderung', 'wichtig'::public.notification_prioritaet,
      'Neue Anfrage der Disposition', public.team_anforderung_titel(p_typ) || ' · Frist ' || public.team_frist_text(p_frist),
      jsonb_build_object('team', 'fuer_dich', 'anforderung', p_id), 'anf:' || p_id || ':neu:' || v_profil::text, ich);
  end loop;
  return jsonb_build_object('id', p_id, 'neu', true, 'empfaenger', v_zahl, 'ohne_konto', to_jsonb(v_ohne));
end $$;
revoke execute on function public.team_anforderung_stellen(text, text, timestamptz, text[], jsonb) from public, anon;
grant execute on function public.team_anforderung_stellen(text, text, timestamptz, text[], jsonb) to authenticated, service_role;

-- ------------------------------------------------------------
--  ANTWORTEN — nur der Empfänger, nur seine Zeile ; die letzte Antwort gilt.
-- ------------------------------------------------------------
create or replace function public.team_anforderung_antworten(p_id text, p_antwort jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  a public.team_anforderung%rowtype;
  d jsonb := coalesce(p_antwort, '{}'::jsonb);
  v_antwort jsonb := '{}'::jsonb;
  v_punkte jsonb;
  v_status text := 'erledigt';
  v_n integer;
begin
  if not public.team_ma_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not exists (select 1 from public.team_anforderung_empfaenger e where e.anforderung_id = p_id and e.profil = ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into a from public.team_anforderung where id = p_id;
  if a.zurueckgezogen_am is not null then raise exception 'Zurückgezogen' using errcode = '22023'; end if;
  if jsonb_typeof(d) <> 'object' then raise exception 'Antwort ungültig' using errcode = '22023'; end if;
  if jsonb_typeof(d -> 'text') = 'string' and btrim(d ->> 'text') <> '' then
    v_antwort := v_antwort || jsonb_build_object('text', left(btrim(d ->> 'text'), 500));
  end if;
  if jsonb_typeof(d -> 'beleg') in ('string', 'number') and btrim(d ->> 'beleg') <> '' then
    v_antwort := v_antwort || jsonb_build_object('beleg', left(btrim(d ->> 'beleg'), 120));
  end if;
  if jsonb_typeof(d -> 'ja') = 'boolean' then
    v_antwort := v_antwort || jsonb_build_object('ja', (d ->> 'ja')::boolean);
  end if;
  if a.typ = 'checkliste' then
    v_n := jsonb_array_length(a.details -> 'punkte');
    select coalesce(jsonb_agg(distinct (x #>> '{}')::int), '[]'::jsonb) into v_punkte
      from jsonb_array_elements(case when jsonb_typeof(d -> 'punkte') = 'array' then d -> 'punkte' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'number' and (x #>> '{}') ~ '^[0-9]+$' and (x #>> '{}')::int < v_n;
    v_antwort := v_antwort || jsonb_build_object('punkte', v_punkte);
    if jsonb_array_length(v_punkte) < v_n then v_status := 'offen'; end if;
  end if;
  update public.team_anforderung_empfaenger
     set antwort = v_antwort, status = v_status, beantwortet_am = now()
   where anforderung_id = p_id and profil = ich;
  insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion) values (p_id, ich, 'beantwortet');
  return jsonb_build_object('id', p_id, 'status', v_status);
end $$;
revoke execute on function public.team_anforderung_antworten(text, jsonb) from public, anon;
grant execute on function public.team_anforderung_antworten(text, jsonb) to authenticated, service_role;

-- ------------------------------------------------------------
--  LESEN (Dispo) — alle Anforderungen der Disposition (Q11), nach Frist.
-- ------------------------------------------------------------
create or replace function public.team_anforderungen_lesen(p_mit_zurueckgezogenen boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid();
begin
  if not public.team_dispo_konto(ich) then return null; end if;
  return jsonb_build_object('jetzt', now(), 'anforderungen', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', a.id, 'typ', a.typ, 'fluss', public.team_anforderung_fluss(a.typ), 'details', a.details,
      'frist', a.frist, 'erstellt_am', a.erstellt_am, 'zurueckgezogen_am', a.zurueckgezogen_am,
      'von', a.von, 'von_name', (select public.dispo_anzeige_vorname(p.name, p.email) from public.profiles p where p.id = a.von),
      'meine', a.von = ich,
      'faelligkeit', public.team_faelligkeit(a.frist),
      'gesamt', (select count(*) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id),
      'erledigt', (select count(*) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id and e.status = 'erledigt'),
      'ueberfaellig', (select count(*) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id and e.status = 'offen' and a.frist <= now()),
      'erinnert', (select coalesce(sum(e.erinnert_zahl), 0) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id),
      'empfaenger', (select coalesce(jsonb_agg(jsonb_build_object(
          'profil', e.profil, 'name', public.team_anzeige_name(p.name, p.email), 'mitarbeiter_id', p.mitarbeiter_id,
          'status', case when e.status = 'offen' and a.frist <= now() then 'ueberfaellig' else e.status end,
          'antwort', e.antwort, 'beantwortet_am', e.beantwortet_am,
          'erinnert_zahl', e.erinnert_zahl, 'zuletzt_erinnert_am', e.zuletzt_erinnert_am) order by p.name), '[]'::jsonb)
        from public.team_anforderung_empfaenger e join public.profiles p on p.id = e.profil where e.anforderung_id = a.id))
      order by a.frist, a.id)
    from public.team_anforderung a
   where p_mit_zurueckgezogenen or a.zurueckgezogen_am is null), '[]'::jsonb));
end $$;
revoke execute on function public.team_anforderungen_lesen(boolean) from public, anon;
grant execute on function public.team_anforderungen_lesen(boolean) to authenticated, service_role;

-- ------------------------------------------------------------
--  FÜR DICH (Mitarbeiter) — nur MEINE Zeilen ; Fälligkeit vom Server.
-- ------------------------------------------------------------
create or replace function public.team_fuer_dich_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid();
begin
  if not public.team_ma_konto(ich) then return null; end if;
  return jsonb_build_object(
    'jetzt', now(),
    'offen', coalesce((select jsonb_agg(jsonb_build_object(
        'id', a.id, 'typ', a.typ, 'fluss', public.team_anforderung_fluss(a.typ), 'titel', public.team_anforderung_titel(a.typ),
        'details', a.details, 'frist', a.frist, 'faelligkeit', public.team_faelligkeit(a.frist),
        'von_name', (select public.dispo_anzeige_vorname(p.name, p.email) from public.profiles p where p.id = a.von),
        'antwort', e.antwort, 'erinnert_zahl', e.erinnert_zahl) order by a.frist, a.id)
      from public.team_anforderung_empfaenger e join public.team_anforderung a on a.id = e.anforderung_id
     where e.profil = ich and e.status = 'offen' and a.zurueckgezogen_am is null), '[]'::jsonb),
    'erledigt', coalesce((select jsonb_agg(jsonb_build_object(
        'id', a.id, 'typ', a.typ, 'titel', public.team_anforderung_titel(a.typ), 'frist', a.frist,
        'beantwortet_am', e.beantwortet_am) order by e.beantwortet_am desc)
      from public.team_anforderung_empfaenger e join public.team_anforderung a on a.id = e.anforderung_id
     where e.profil = ich and e.status = 'erledigt' and a.zurueckgezogen_am is null
       and e.beantwortet_am > now() - interval '14 days'), '[]'::jsonb),
    'ueberfaellig', (select count(*) from public.team_anforderung_empfaenger e join public.team_anforderung a on a.id = e.anforderung_id
     where e.profil = ich and e.status = 'offen' and a.zurueckgezogen_am is null and a.frist <= now()));
end $$;
revoke execute on function public.team_fuer_dich_lesen() from public, anon;
grant execute on function public.team_fuer_dich_lesen() to authenticated, service_role;

-- ------------------------------------------------------------
--  ERINNERN (Dispo) — eine oder viele Anforderungen ; nur die Offenen ;
--  nicht zweimal in 10 Minuten. Rückgabe : Zahl der Glocken.
-- ------------------------------------------------------------
create or replace function public.team_anforderung_erinnern(p_ids text[])
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  r record;
  v_zahl integer := 0;
begin
  if not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  for r in
    update public.team_anforderung_empfaenger e
       set erinnert_zahl = e.erinnert_zahl + 1, zuletzt_erinnert_am = now()
      from public.team_anforderung a
     where a.id = e.anforderung_id and a.id = any (coalesce(p_ids, '{}')) and a.zurueckgezogen_am is null
       and e.status = 'offen' and public.team_ma_konto(e.profil)
       and (e.zuletzt_erinnert_am is null or e.zuletzt_erinnert_am <= now() - interval '10 minutes')
    returning a.id, a.typ, a.frist, e.profil, e.erinnert_zahl
  loop
    perform public.notification_upsert(r.profil, 'team_anforderung', 'wichtig'::public.notification_prioritaet,
      'Die Disposition hat erinnert', public.team_anforderung_titel(r.typ) || ' · Frist ' || public.team_frist_text(r.frist),
      jsonb_build_object('team', 'fuer_dich', 'anforderung', r.id), 'anf:' || r.id || ':e' || r.erinnert_zahl || ':' || r.profil::text, ich);
    insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion, zahl) values (r.id, ich, 'erinnert', r.erinnert_zahl);
    v_zahl := v_zahl + 1;
  end loop;
  return v_zahl;
end $$;
revoke execute on function public.team_anforderung_erinnern(text[]) from public, anon;
grant execute on function public.team_anforderung_erinnern(text[]) to authenticated, service_role;

-- ------------------------------------------------------------
--  AUTO-ERINNERUNG — NUR der Server (service_role). 2 h vor der Frist
--  einmal, nach der Frist einmal. Die Planung (cron) setzt A.
-- ------------------------------------------------------------
create or replace function public.team_anforderung_auto_erinnern()
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r record;
  v_zahl integer := 0;
begin
  for r in
    update public.team_anforderung_empfaenger e set auto_vor_am = now()
      from public.team_anforderung a
     where a.id = e.anforderung_id and a.zurueckgezogen_am is null and e.status = 'offen' and e.auto_vor_am is null
       and a.frist > now() and a.frist <= now() + interval '2 hours' and public.team_ma_konto(e.profil)
    returning a.id, a.typ, a.frist, e.profil
  loop
    perform public.notification_upsert(r.profil, 'team_anforderung', 'wichtig'::public.notification_prioritaet,
      'Frist läuft bald ab', public.team_anforderung_titel(r.typ) || ' · Frist ' || public.team_frist_text(r.frist),
      jsonb_build_object('team', 'fuer_dich', 'anforderung', r.id), 'anf:' || r.id || ':vor:' || r.profil::text, null);
    insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion) values (r.id, null, 'auto_vor_frist');
    v_zahl := v_zahl + 1;
  end loop;
  for r in
    update public.team_anforderung_empfaenger e set auto_nach_am = now()
      from public.team_anforderung a
     where a.id = e.anforderung_id and a.zurueckgezogen_am is null and e.status = 'offen' and e.auto_nach_am is null
       and a.frist <= now() and public.team_ma_konto(e.profil)
    returning a.id, a.typ, a.frist, e.profil
  loop
    perform public.notification_upsert(r.profil, 'team_anforderung', 'wichtig'::public.notification_prioritaet,
      'Frist abgelaufen', public.team_anforderung_titel(r.typ) || ' · Frist ' || public.team_frist_text(r.frist),
      jsonb_build_object('team', 'fuer_dich', 'anforderung', r.id), 'anf:' || r.id || ':nach:' || r.profil::text, null);
    insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion) values (r.id, null, 'auto_nach_frist');
    v_zahl := v_zahl + 1;
  end loop;
  return v_zahl;
end $$;
revoke execute on function public.team_anforderung_auto_erinnern() from public, anon, authenticated;
grant execute on function public.team_anforderung_auto_erinnern() to service_role;

-- ------------------------------------------------------------
--  ZURÜCKZIEHEN — nur der Absender ; markiert, nie gelöscht ; die Glocken
--  der Anforderung werden zurückgezogen.
-- ------------------------------------------------------------
create or replace function public.team_anforderung_zurueckziehen(p_id text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid(); v_zahl integer;
begin
  if not public.team_dispo_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  update public.team_anforderung set zurueckgezogen_am = now()
   where id = p_id and von = ich and zurueckgezogen_am is null;
  get diagnostics v_zahl = row_count;
  if v_zahl = 0 then return false; end if;
  -- MJ-K1 (C.rel-dt z1jn, C.aud-droits s6i5) : EXACTEMENT les cloches de CETTE
  -- Anforderung, par l'id qu'elles portent dans `ziel` — jamais par préfixe de
  -- quelle_id (l'id admet « : » : retirer « x » emportait les cloches de « x:neu »).
  update public.notifications n set zurueckgezogen_am = now()
   where n.typ = 'team_anforderung' and n.ziel ->> 'anforderung' = p_id and n.zurueckgezogen_am is null;
  insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion) values (p_id, ich, 'zurueckgezogen');
  return true;
end $$;
revoke execute on function public.team_anforderung_zurueckziehen(text) from public, anon;
grant execute on function public.team_anforderung_zurueckziehen(text) to authenticated, service_role;

comment on table public.team_anforderung is
  '07.11.2026 · Team-Chat T2-k : Anforderung der Disposition an Mitarbeiter (7 Typen, Frist Pflicht). Nur über team_anforderung_* / team_fuer_dich_lesen (SECURITY DEFINER). Kein DELETE.';
