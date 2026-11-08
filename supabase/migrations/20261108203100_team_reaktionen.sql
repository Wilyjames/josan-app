-- ============================================================
--  07.11.2026 · TEAM-CHAT · ÉTAPE 4 — DIE REAKTION AUF EINE NACHRICHT
--  (Team v37, JETON A p0wt : 20261108203100). Autor B.dispo, Relecture
--  C.aud-droits, Pose A (staging, dann prod).
--
--  Ein Faden lebt im KV (`chat:konv:<id>`, auch `demo:chat:konv:<id>`) ; ein
--  Teilnehmer schreibt den GANZEN Faden. Eine Reaktion darf NICHT in diesem
--  Blob leben : wer reagiert, würde die Nachricht eines anderen neu schreiben,
--  und « nur der Autor ändert SEINE Reaktion » wäre nicht zu halten. Also eine
--  Zeile je (Faden, Nachricht, Person) — EINE Reaktion pro Person und
--  Nachricht ; eine neue ersetzt die alte, null nimmt sie zurück.
--
--  DIE TÜR IST DIE DES FADENS, KEINE NEUE (C1.b, Inhaber 30.10. : chat:konv
--  ohne Beteiligungs-Prüfung) :
--    · LESEN  : wer den Faden lesen darf (`app_state_lesbar(key)`) ;
--    · SETZEN : wer in den Faden schreiben darf (`app_state_schreibbar(key)`),
--      und nur auf eine Nachricht, die im Faden STEHT.
--  Dazu : ein AKTIVES Konto (Disposition oder Mitarbeiter), kein Testkonto
--  (team_dispo_konto / team_ma_konto, 20261108203000). Nie für anon.
--
--  RECHTE (Modell 20261106150100 / 20261108203000) : RLS ohne Policy, alles
--  REVOKED ; nur die zwei SECURITY-DEFINER-Funktionen lesen und schreiben.
--  `profil` ist IMMER auth.uid() : niemand setzt oder nimmt die Reaktion
--  eines anderen. Sechs feste Emojis (👍 ❤️ 😂 😮 😢 🙏) — kein freier Text,
--  also nichts, was ein Mensch in die Tabelle schreiben könnte.
--
--  m-E1 (C.rel-dt, Relecture T2-k) : die vier reinen Helfer von 20261108203000
--  waren für PUBLIC (also anon) ausführbar. Sie lesen keine Tabelle ; der
--  Entzug schließt die Lücke trotzdem, wie überall.
--
--  Wiederholbar (if not exists / create or replace / on conflict).
--  Zurück : drop function team_reaktion_setzen(text,text,text),
--  team_reaktionen_lesen(text) ; delete from tabellen_klassen where
--  tabelle = 'team_reaktionen' ; drop table team_reaktionen.
-- ============================================================

create table if not exists public.team_reaktionen (
  schluessel   text not null check (schluessel ~ '^([a-z0-9_-]{1,40}:)?chat:konv:[^[:space:]]{1,200}$'),
  nachricht_id text not null check (char_length(nachricht_id) between 1 and 160 and nachricht_id !~ '[[:space:]]'),
  profil       uuid not null references public.profiles (id) on delete cascade,
  emoji        text not null check (emoji in ('👍', '❤️', '😂', '😮', '😢', '🙏')),
  am           timestamptz not null default now(),
  primary key (schluessel, nachricht_id, profil)
);
create index if not exists team_reaktionen_profil on public.team_reaktionen (profil);

alter table public.team_reaktionen enable row level security;
revoke all on public.team_reaktionen from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_reaktionen', 'betrieb',
   'Team-Chat Etappe 4 (07.11.2026) : eine Reaktion je Person und Nachricht eines KV-Fadens (chat:konv:<id>). '
   'Saisie du quotidien : part avec la sortie d usine, comme les fils qu elle commente.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- Die Nachricht steht im Faden ? (intern, nie vom Client)
-- ------------------------------------------------------------
create or replace function public.team_reaktion_nachricht_da(p_schluessel text, p_nachricht text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.app_state s
     cross join lateral jsonb_array_elements(
       case when jsonb_typeof(public.app_state_ma_json(s.value) -> 'messages') = 'array'
            then public.app_state_ma_json(s.value) -> 'messages' else '[]'::jsonb end) n
     where s.key = p_schluessel
       and n ->> 'id' = p_nachricht);
$$;
revoke execute on function public.team_reaktion_nachricht_da(text, text) from public, anon, authenticated;
grant execute on function public.team_reaktion_nachricht_da(text, text) to service_role;

-- ------------------------------------------------------------
-- SETZEN : p_emoji null oder '' = zurücknehmen. Nur die EIGENE Reaktion.
-- ------------------------------------------------------------
create or replace function public.team_reaktion_setzen(p_schluessel text, p_nachricht text, p_emoji text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  e   text := nullif(btrim(coalesce(p_emoji, '')), '');
begin
  if ich is null or not (public.team_dispo_konto(ich) or public.team_ma_konto(ich)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_schluessel is null or public.app_state_grundschluessel(p_schluessel) not like 'chat:konv:%' then
    raise exception 'Kein Chat-Faden' using errcode = '22023';
  end if;
  if not public.app_state_schreibbar(p_schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_nachricht is null or not public.team_reaktion_nachricht_da(p_schluessel, p_nachricht) then
    raise exception 'Nachricht nicht gefunden' using errcode = '22023';
  end if;
  if e is null then
    delete from public.team_reaktionen r
     where r.schluessel = p_schluessel and r.nachricht_id = p_nachricht and r.profil = ich;
    return;
  end if;
  if e not in ('👍', '❤️', '😂', '😮', '😢', '🙏') then
    raise exception 'Reaktion nicht erlaubt' using errcode = '22023';
  end if;
  insert into public.team_reaktionen (schluessel, nachricht_id, profil, emoji)
  values (p_schluessel, p_nachricht, ich, e)
  on conflict (schluessel, nachricht_id, profil) do update set emoji = excluded.emoji, am = now();
end;
$$;
revoke execute on function public.team_reaktion_setzen(text, text, text) from public, anon;
grant execute on function public.team_reaktion_setzen(text, text, text) to authenticated, service_role;

-- ------------------------------------------------------------
-- LESEN : je Nachricht und Emoji die Zahl, ob ICH so reagiert habe, und die
-- Namen (wer den Faden liest, liest auch, wer darin schreibt).
-- ------------------------------------------------------------
create or replace function public.team_reaktionen_lesen(p_schluessel text)
returns table (nachricht_id text, emoji text, anzahl integer, meine boolean, namen text[])
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not (public.team_dispo_konto(ich) or public.team_ma_konto(ich)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_schluessel is null or public.app_state_grundschluessel(p_schluessel) not like 'chat:konv:%' then
    raise exception 'Kein Chat-Faden' using errcode = '22023';
  end if;
  if not exists (select 1 from public.app_state s where s.key = p_schluessel)
     or not public.app_state_lesbar(p_schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return query
    select r.nachricht_id, r.emoji, count(*)::integer, bool_or(r.profil = ich),
           array_agg(public.team_anzeige_name(p.name, p.email) order by r.am)
      from public.team_reaktionen r
      join public.profiles p on p.id = r.profil
     where r.schluessel = p_schluessel
     group by r.nachricht_id, r.emoji
     order by r.nachricht_id, min(r.am);
end;
$$;
revoke execute on function public.team_reaktionen_lesen(text) from public, anon;
grant execute on function public.team_reaktionen_lesen(text) to authenticated, service_role;

-- ------------------------------------------------------------
-- m-E1 : die vier reinen Helfer von 20261108203000, nie für anon.
-- ------------------------------------------------------------
revoke execute on function public.team_anforderung_titel(text) from public, anon;
revoke execute on function public.team_anforderung_fluss(text) from public, anon;
revoke execute on function public.team_frist_text(timestamptz) from public, anon;
revoke execute on function public.team_faelligkeit(timestamptz, timestamptz) from public, anon;
