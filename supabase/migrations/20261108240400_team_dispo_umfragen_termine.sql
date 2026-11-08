-- =============================================================================
--  08.11.2026 · LAUF 4 · B.k7 — TEAM DISPO, PART SERVEUR · point 5 : UMFRAGE ET
--  TERMIN DANS LES CONVERSATIONS DE LA DISPOSITION (DM, groupe « Dispo », groupes
--  team_gruppen). Voie hotfix ; lot A ubiu, plan B.k5 vode, contrat
--  TEAM-DISPO-SERVER-VERTRAG.md (coord/team-dispo-server-k5) ; plage 240000-240999.
-- =============================================================================
--  ORDRE DE POSE (A, kvcf) : APRÈS 20261108220100 (ma_chat_umfragen, prod) et
--  20261108220300 (ma_chat_termine, B.ma2, coord/ma-chat-termin, pas encore en
--  prod), et après 220400 (B.ma2, archivage des vocaux : ne touche aucune des
--  quatre tables d'ici). Sans 220300, cette migration s'arrête net (garde ①).
--
--  QUOI : les MÊMES tables que le chat MA (ma_chat_umfragen / _stimmen,
--  ma_chat_termine / _zusagen) reçoivent des sondages et des Termine posés dans
--  un fil Dispo. Seul le CHECK de `schluessel` s'élargit, aux trois formes :
--    · 'dispo:dm:<uuid>:<uuid>'  (les deux profils, ids TRIÉS : a < b) ;
--    · 'dispo:gruppe'            (le groupe « Dispo », 20261106150100) ;
--    · 'team:gruppe:<uuid>'      (un groupe team_gruppen, 20261108203200).
--  Les fonctions ma_chat_* ne sont PAS réécrites. Elles exigent un fil
--  chat:konv: et un compte MA : elles ne lisent, ne votent ni ne ferment rien
--  d'un fil Dispo. Les dispo_chat_* ci-dessous n'agissent que sur ces trois
--  formes : un sondage MA leur est fermé (même réponse qu'un inconnu).
--
--  LA PORTE DU FIL : _dispo_chat_faden_mitglied(faden, profil, schreiben) —
--    · DM : l'appelant est l'un des deux, membre Dispo actif (dispo_gruppe_mitglied) ;
--      pour ÉCRIRE, l'autre l'est aussi ;
--    · groupe Dispo : membre Dispo actif ;
--    · groupe team : compte actif (team_gruppe_konto) ET membre de CE groupe.
--  Refus : un fil hors des trois formes → 22023 ; tout le reste (pas membre,
--  sondage ou Termin inconnu, ou d'un autre fil) → 42501, UNE réponse : pas d'oracle.
--  Quota : 20 sondages et 20 Termine par auteur et par 24 h (tous fils confondus,
--  comme ma_chat_*), sous verrou consultatif. Pas de DELETE : fermer / annuler
--  date la ligne. Pas de cloche, pas de déclencheur. Aucune table neuve (les
--  quatre ont déjà leur ligne tabellen_klassen, 220100 / 220300).
--  Rejouable (drop constraint if exists / create or replace).
--  Banc : src/__tests__/team-dispo-k7/umfragen-termine-pglite.test.js.
--  ROLLBACK : drop des fonctions dispo_chat_* et _dispo_chat_faden_mitglied ; puis,
--    SEULEMENT si aucune ligne n'a de clé Dispo, remettre les deux CHECK de 220100 / 220300.
-- =============================================================================

-- ① les deux tables doivent exister (220100 et 220300 posées avant)
do $do$
begin
  if to_regclass('public.ma_chat_umfragen') is null or to_regclass('public.ma_chat_termine') is null then
    raise exception '240400 : ma_chat_umfragen (220100) et ma_chat_termine (220300) doivent être posées avant'
      using errcode = 'P0001';
  end if;
end
$do$;

-- ② le CHECK de `schluessel` s'élargit (la forme MA reste, mot pour mot)
alter table public.ma_chat_umfragen drop constraint if exists ma_chat_umfragen_schluessel_check;
alter table public.ma_chat_umfragen add constraint ma_chat_umfragen_schluessel_check check (
  schluessel ~ '^([a-z0-9_-]{1,40}:)?chat:konv:[^[:space:]]{1,200}$'
  or schluessel ~ '^dispo:dm:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  or schluessel = 'dispo:gruppe'
  or schluessel ~ '^team:gruppe:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');
alter table public.ma_chat_termine drop constraint if exists ma_chat_termine_schluessel_check;
alter table public.ma_chat_termine add constraint ma_chat_termine_schluessel_check check (
  schluessel ~ '^([a-z0-9_-]{1,40}:)?chat:konv:[^[:space:]]{1,200}$'
  or schluessel ~ '^dispo:dm:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  or schluessel = 'dispo:gruppe'
  or schluessel ~ '^team:gruppe:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');

-- ------------------------------------------------------------
--  La forme d'un fil Dispo (sans juger le membre).
-- ------------------------------------------------------------
create or replace function public._dispo_chat_faden_form(p_faden text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_faden is not null and (
       p_faden = 'dispo:gruppe'
    or (p_faden ~ '^dispo:dm:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        and split_part(p_faden, ':', 3) < split_part(p_faden, ':', 4))
    or p_faden ~ '^team:gruppe:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');
$$;
revoke execute on function public._dispo_chat_faden_form(text) from public, anon, authenticated;
grant execute on function public._dispo_chat_faden_form(text) to service_role;

-- ------------------------------------------------------------
--  LA PORTE : p_profil est-il membre du fil (et, pour écrire, le fil est-il vivant) ?
-- ------------------------------------------------------------
create or replace function public._dispo_chat_faden_mitglied(p_faden text, p_profil uuid, p_schreiben boolean default false)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  a uuid;
  b uuid;
begin
  if p_profil is null or not public._dispo_chat_faden_form(p_faden) then return false; end if;
  if p_faden = 'dispo:gruppe' then
    return public.dispo_gruppe_mitglied(p_profil);
  end if;
  if p_faden like 'dispo:dm:%' then
    a := split_part(p_faden, ':', 3)::uuid;
    b := split_part(p_faden, ':', 4)::uuid;
    if p_profil <> a and p_profil <> b then return false; end if;
    if not public.dispo_gruppe_mitglied(p_profil) then return false; end if;
    return not coalesce(p_schreiben, false)
        or public.dispo_gruppe_mitglied(case when p_profil = a then b else a end);
  end if;
  -- team:gruppe:<uuid>
  a := split_part(p_faden, ':', 3)::uuid;
  return public.team_gruppe_konto(p_profil) and public.team_gruppe_mitglied(a, p_profil);
end;
$$;
revoke execute on function public._dispo_chat_faden_mitglied(text, uuid, boolean) from public, anon, authenticated;
grant execute on function public._dispo_chat_faden_mitglied(text, uuid, boolean) to service_role;

-- =============================================================================
--  UMFRAGE
-- =============================================================================
create or replace function public.dispo_chat_umfrage_anlegen(p_faden text, p_id text, p_frage text, p_optionen text[], p_mehrfach boolean default false)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich  uuid := auth.uid();
  f    text := nullif(btrim(regexp_replace(coalesce(p_frage, ''), '[[:space:]]+', ' ', 'g')), '');
  opts text[];
  alt  public.ma_chat_umfragen;
begin
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public._dispo_chat_faden_form(p_faden) then raise exception 'Kein Chat-Faden' using errcode = '22023'; end if;
  if not public._dispo_chat_faden_mitglied(p_faden, ich, true) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_-]{6,80}$' then raise exception 'Umfrage-Id ungültig' using errcode = '22023'; end if;
  if f is null or char_length(f) > 200 or f ~ '[[:cntrl:]]' then
    raise exception 'Frage fehlt oder zu lang' using errcode = '22023';
  end if;
  select coalesce(array_agg(o order by n), '{}') into opts
    from (select nullif(btrim(regexp_replace(x, '[[:space:]]+', ' ', 'g')), '') o, n
            from unnest(coalesce(p_optionen, '{}'::text[])) with ordinality u(x, n)) q
   where o is not null;
  if cardinality(opts) < 2 or cardinality(opts) > 10 then
    raise exception 'Zwei bis zehn Antworten' using errcode = '22023';
  end if;
  if exists (select 1 from unnest(opts) o where char_length(o) > 80 or o ~ '[[:cntrl:]]') then
    raise exception 'Antwort zu lang' using errcode = '22023';
  end if;
  if (select count(distinct lower(o)) from unnest(opts) o) <> cardinality(opts) then
    raise exception 'Antworten doppelt' using errcode = '22023';
  end if;
  select * into alt from public.ma_chat_umfragen u where u.id = p_id;
  if found then
    if alt.von = ich and alt.schluessel = p_faden then return alt.id; end if;
    raise exception 'Umfrage-Id vergeben' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('dispo_chat_umfrage:' || ich::text));
  if (select count(*) from public.ma_chat_umfragen u where u.von = ich and u.am > now() - interval '24 hours') >= 20 then
    raise exception 'Zu viele Umfragen heute' using errcode = '54000';
  end if;
  insert into public.ma_chat_umfragen (id, schluessel, frage, optionen, mehrfach, von)
  values (p_id, p_faden, f, opts, coalesce(p_mehrfach, false), ich);
  return p_id;
end;
$$;
revoke execute on function public.dispo_chat_umfrage_anlegen(text, text, text, text[], boolean) from public, anon;
grant execute on function public.dispo_chat_umfrage_anlegen(text, text, text, text[], boolean) to authenticated, service_role;

create or replace function public.dispo_chat_umfrage_abstimmen(p_id text, p_optionen int[])
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich  uuid := auth.uid();
  u    public.ma_chat_umfragen;
  wahl int[];
begin
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  select * into u from public.ma_chat_umfragen x where x.id = p_id;
  -- inconnu, fil MA, ou fil dont l'appelant n'est pas : la même réponse
  if not found or not public._dispo_chat_faden_mitglied(u.schluessel, ich, true) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if u.geschlossen_am is not null then raise exception 'Umfrage beendet' using errcode = '22023'; end if;
  select coalesce(array_agg(distinct x order by x), '{}') into wahl from unnest(coalesce(p_optionen, '{}'::int[])) x where x is not null;
  if exists (select 1 from unnest(wahl) x where x < 0 or x >= cardinality(u.optionen)) then
    raise exception 'Antwort unbekannt' using errcode = '22023';
  end if;
  if not u.mehrfach and cardinality(wahl) > 1 then raise exception 'Nur eine Antwort' using errcode = '22023'; end if;
  insert into public.ma_chat_umfrage_stimmen as s (umfrage, profil, optionen, am)
  values (u.id, ich, wahl, now())
  on conflict (umfrage, profil) do update set optionen = excluded.optionen, am = now();
end;
$$;
revoke execute on function public.dispo_chat_umfrage_abstimmen(text, int[]) from public, anon;
grant execute on function public.dispo_chat_umfrage_abstimmen(text, int[]) to authenticated, service_role;

create or replace function public.dispo_chat_umfrage_schliessen(p_id text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  u   public.ma_chat_umfragen;
begin
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  select * into u from public.ma_chat_umfragen x where x.id = p_id;
  if not found or u.von <> ich or not public._dispo_chat_faden_mitglied(u.schluessel, ich, false) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  update public.ma_chat_umfragen x set geschlossen_am = coalesce(x.geschlossen_am, now()) where x.id = u.id;
end;
$$;
revoke execute on function public.dispo_chat_umfrage_schliessen(text) from public, anon;
grant execute on function public.dispo_chat_umfrage_schliessen(text) to authenticated, service_role;

create or replace function public.dispo_chat_umfragen_lesen(p_faden text)
returns table (id text, frage text, optionen text[], mehrfach boolean, von_name text, eigene boolean,
               am timestamptz, geschlossen boolean, stimmen integer[], meine integer[], waehler integer, namen jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public._dispo_chat_faden_form(p_faden) then raise exception 'Kein Chat-Faden' using errcode = '22023'; end if;
  if not public._dispo_chat_faden_mitglied(p_faden, ich, false) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return query
    select u.id, u.frage, u.optionen, u.mehrfach,
           public.team_anzeige_name(pv.name, pv.email),
           u.von = ich, u.am, u.geschlossen_am is not null,
           (select array_agg((select count(*)::integer from public.ma_chat_umfrage_stimmen s
                               where s.umfrage = u.id and (i - 1) = any (s.optionen)) order by i)
              from generate_series(1, cardinality(u.optionen)) i),
           coalesce((select s.optionen from public.ma_chat_umfrage_stimmen s where s.umfrage = u.id and s.profil = ich), '{}'::int[]),
           (select count(*)::integer from public.ma_chat_umfrage_stimmen s where s.umfrage = u.id and cardinality(s.optionen) > 0),
           (select coalesce(jsonb_agg(coalesce((select jsonb_agg(public.team_anzeige_name(p.name, p.email) order by s.am)
                                                  from public.ma_chat_umfrage_stimmen s join public.profiles p on p.id = s.profil
                                                 where s.umfrage = u.id and (i - 1) = any (s.optionen)), '[]'::jsonb) order by i), '[]'::jsonb)
              from generate_series(1, cardinality(u.optionen)) i)
      from public.ma_chat_umfragen u
      left join public.profiles pv on pv.id = u.von
     where u.schluessel = p_faden
     order by u.am, u.id;
end;
$$;
revoke execute on function public.dispo_chat_umfragen_lesen(text) from public, anon;
grant execute on function public.dispo_chat_umfragen_lesen(text) to authenticated, service_role;

-- =============================================================================
--  TERMIN
-- =============================================================================
create or replace function public.dispo_chat_termin_anlegen(p_faden text, p_id text, p_titel text, p_beginn timestamptz, p_ort text default null)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  t   text := nullif(btrim(regexp_replace(coalesce(p_titel, ''), '[[:space:]]+', ' ', 'g')), '');
  o   text := nullif(btrim(regexp_replace(coalesce(p_ort, ''), '[[:space:]]+', ' ', 'g')), '');
  alt public.ma_chat_termine;
begin
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public._dispo_chat_faden_form(p_faden) then raise exception 'Kein Chat-Faden' using errcode = '22023'; end if;
  if not public._dispo_chat_faden_mitglied(p_faden, ich, true) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_-]{6,80}$' then raise exception 'Termin-Id ungültig' using errcode = '22023'; end if;
  if t is null or char_length(t) > 80 or t ~ '[[:cntrl:]]' then
    raise exception 'Name des Termins fehlt oder zu lang' using errcode = '22023';
  end if;
  if o is not null and (char_length(o) > 60 or o ~ '[[:cntrl:]]') then raise exception 'Ort zu lang' using errcode = '22023'; end if;
  if p_beginn is null or p_beginn < now() - interval '1 day' or p_beginn > now() + interval '365 days' then
    raise exception 'Termin-Zeit ungültig' using errcode = '22023';
  end if;
  select * into alt from public.ma_chat_termine x where x.id = p_id;
  if found then
    if alt.von = ich and alt.schluessel = p_faden then return alt.id; end if;
    raise exception 'Termin-Id vergeben' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('dispo_chat_termin:' || ich::text));
  if (select count(*) from public.ma_chat_termine x where x.von = ich and x.am > now() - interval '24 hours') >= 20 then
    raise exception 'Zu viele Termine heute' using errcode = '54000';
  end if;
  insert into public.ma_chat_termine (id, schluessel, titel, beginn, ort, von)
  values (p_id, p_faden, t, p_beginn, o, ich);
  return p_id;
end;
$$;
revoke execute on function public.dispo_chat_termin_anlegen(text, text, text, timestamptz, text) from public, anon;
grant execute on function public.dispo_chat_termin_anlegen(text, text, text, timestamptz, text) to authenticated, service_role;

create or replace function public.dispo_chat_termin_zusagen(p_id text, p_ja boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  x   public.ma_chat_termine;
begin
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  select * into x from public.ma_chat_termine t where t.id = p_id;
  if not found or not public._dispo_chat_faden_mitglied(x.schluessel, ich, true) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if x.abgesagt_am is not null then raise exception 'Termin abgesagt' using errcode = '22023'; end if;
  insert into public.ma_chat_termin_zusagen as z (termin, profil, zugesagt, am)
  values (x.id, ich, coalesce(p_ja, false), now())
  on conflict (termin, profil) do update set zugesagt = excluded.zugesagt, am = now();
end;
$$;
revoke execute on function public.dispo_chat_termin_zusagen(text, boolean) from public, anon;
grant execute on function public.dispo_chat_termin_zusagen(text, boolean) to authenticated, service_role;

create or replace function public.dispo_chat_termin_absagen(p_id text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  x   public.ma_chat_termine;
begin
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  select * into x from public.ma_chat_termine t where t.id = p_id;
  if not found or x.von <> ich or not public._dispo_chat_faden_mitglied(x.schluessel, ich, false) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  update public.ma_chat_termine t set abgesagt_am = coalesce(t.abgesagt_am, now()) where t.id = x.id;
end;
$$;
revoke execute on function public.dispo_chat_termin_absagen(text) from public, anon;
grant execute on function public.dispo_chat_termin_absagen(text) to authenticated, service_role;

create or replace function public.dispo_chat_termine_lesen(p_faden text)
returns table (id text, titel text, beginn timestamptz, ort text, von_name text, eigene boolean,
               abgesagt boolean, zusagen integer, meine boolean, namen jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not public._dispo_chat_faden_form(p_faden) then raise exception 'Kein Chat-Faden' using errcode = '22023'; end if;
  if not public._dispo_chat_faden_mitglied(p_faden, ich, false) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return query
    select t.id, t.titel, t.beginn, t.ort,
           public.team_anzeige_name(pv.name, pv.email),
           t.von = ich, t.abgesagt_am is not null,
           (select count(*)::integer from public.ma_chat_termin_zusagen z where z.termin = t.id and z.zugesagt),
           coalesce((select z.zugesagt from public.ma_chat_termin_zusagen z where z.termin = t.id and z.profil = ich), false),
           coalesce((select jsonb_agg(public.team_anzeige_name(p.name, p.email) order by z.am)
                       from public.ma_chat_termin_zusagen z join public.profiles p on p.id = z.profil
                      where z.termin = t.id and z.zugesagt), '[]'::jsonb)
      from public.ma_chat_termine t
      left join public.profiles pv on pv.id = t.von
     where t.schluessel = p_faden
     order by t.beginn, t.id;
end;
$$;
revoke execute on function public.dispo_chat_termine_lesen(text) from public, anon;
grant execute on function public.dispo_chat_termine_lesen(text) to authenticated, service_role;
