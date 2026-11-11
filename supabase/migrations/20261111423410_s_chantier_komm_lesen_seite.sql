-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-KOMM-30 (gefunden von M2.s-komm) : Listen OHNE
-- Grenze und ohne Seiten. NEUE, ADDITIVE RPCs « …_seite » ; die alten bleiben
-- UNVERÄNDERT (kein Recht, kein Ergebnis eines bestehenden Aufrufs ändert sich).
-- =============================================================================
-- BEFUND (Messungen M2.s-komm) : team_gruppe_lesen (10 000 : 339 ms, 3,1 Mo),
--  team_alle_lesen(null) (5 000 : 148 ms, 1,3 Mo — der Client schickt immer null),
--  dispo_gruppe_lesen (20 000 : 2,2 s, 30 Mo), team_tausch_lesen (20 000 : 1,7 s,
--  9 Mo), team_anforderungen_lesen (5 000 : 800 ms, 5 Mo) bauen IMMER die ganze Liste.
--  glocke_meldungen (Büro) : NICHT hier — ihr Körper wird von 20261111423100
--  (M2.s-komm, noch in keinem Zug) ersetzt ; die Seite folgt, wenn er im Zug ist.
--
-- WAS : je Lesung eine Schwester « …_seite » mit DEMSELBEN Pförtner (null / 42501
--  wie die alte), DENSELBEN Schlüsseln und Ausdrücken je Eintrag (Körper aus der
--  geltenden Definition übernommen), nur auf einem FENSTER von p_anzahl Einträgen
--  (Vorgabe 200, höchstens 500) :
--   · Nachrichten (team_gruppe, team_alle, dispo_gruppe) : die p_anzahl jüngsten VOR
--     dem Zeiger (p_vor, p_vor_id), aufsteigend wie bisher ; dispo_gruppe : Vermerke
--     und Reaktionen nur der Nachrichten des Fensters ;
--   · team_tausch : die p_anzahl jüngsten vor dem Zeiger, absteigend wie bisher ;
--   · team_anforderungen : die p_anzahl nächsten NACH dem Zeiger (p_nach, p_nach_id)
--     in der Ordnung (frist, id) wie bisher.
--  Zusätzlicher Schlüssel 'seite' = { mehr, vor_ts/vor_id (bzw. nach_frist/nach_id),
--  anzahl } : der Zeiger für die nächste Seite. Bei gleicher Zeit entscheidet id.
--  ACHTUNG für die Zukunft : ändert sich ein Eintrag der alten Lesung, diese
--  Schwester mitändern (die Bank vergleicht beide Eintrag für Eintrag).
-- INDEX : team_tausch (erstellt_am, id) für die Dispo-Sicht (bisher kein Index).
-- RECHTE : neue Funktionen, execute nur authenticated + service_role. Nichts entzogen.
--  Kein Schalter nötig (nichts Bestehendes wird enger). Danach FAUTE an die Bildschirme
--  (M1.t-dispoteam, M1.t-chat, M1.t-mateam), die auf …_seite umstellen.
-- SPERRE : create index (kurz, team_tausch klein). Keine Daten. REJOUABLE : ja.
-- ROLLBACK : drop function der fünf …_seite ; drop index team_tausch_erstellt.
-- Bank : src/__tests__/m2-s-chantier/komm-lesen-seite-pglite.test.js
-- =============================================================================

create index if not exists team_tausch_erstellt on public.team_tausch (erstellt_am, id);

-- ---------------------------------------------------------------------------
-- 1) team_gruppe_lesen_seite — Körper von team_gruppe_lesen (20261108270300).
-- ---------------------------------------------------------------------------
create or replace function public.team_gruppe_lesen_seite(
  p_gruppe uuid, p_vor timestamptz default null, p_vor_id text default null, p_anzahl integer default 200)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  ich    uuid := public.team_gruppe_ich();
  v      boolean;
  v_lim  integer := least(greatest(coalesce(p_anzahl, 200), 1), 500);
  v_ab   timestamptz;
  v_abid text;
  v_mehr boolean := false;
begin
  if not public.team_gruppe_mitglied(p_gruppe, ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  v := public.team_gruppe_darf_verwalten(p_gruppe, ich);
  select w.am, w.id into v_ab, v_abid from (
    select n.am, n.id from public.team_gruppen_nachrichten n
     where n.gruppe = p_gruppe and (p_vor is null or (n.am, n.id) < (p_vor, coalesce(p_vor_id, '')))
     order by n.am desc, n.id desc limit v_lim) w
   order by w.am, w.id limit 1;
  if not found then v_ab := 'infinity'; v_abid := '';
  else v_mehr := exists (select 1 from public.team_gruppen_nachrichten n where n.gruppe = p_gruppe and (n.am, n.id) < (v_ab, v_abid));
  end if;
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
                 'dringend', n.dringend,
                 'bestaetigt', exists (select 1 from public.team_gruppen_bestaetigungen b where b.nachricht = n.id and b.profil = ich),
                 'bestaetigt_zahl', (select count(*) from public.team_gruppen_bestaetigungen b where b.nachricht = n.id),
                 'bestaetigt_von', case when v or n.von = ich then coalesce((
                     select jsonb_agg(public.team_anzeige_name(p.name, p.email) order by b.am)
                       from public.team_gruppen_bestaetigungen b join public.profiles p on p.id = b.profil
                      where b.nachricht = n.id), '[]'::jsonb) end)
               order by n.am, n.id)
          from public.team_gruppen_nachrichten n
         where n.gruppe = g.id and (n.am, n.id) >= (v_ab, v_abid)
           and (p_vor is null or (n.am, n.id) < (p_vor, coalesce(p_vor_id, '')))), '[]'::jsonb),
      'seite', jsonb_build_object('mehr', v_mehr, 'vor_ts', case when v_abid <> '' then v_ab end,
                                  'vor_id', nullif(v_abid, ''), 'anzahl', v_lim))
    from public.team_gruppen g where g.id = p_gruppe);
end;
$function$;

-- ---------------------------------------------------------------------------
-- 2) team_alle_lesen_seite — Körper von team_alle_lesen (20261108260900 ff.).
-- ---------------------------------------------------------------------------
create or replace function public.team_alle_lesen_seite(
  p_vor timestamptz default null, p_vor_id text default null, p_anzahl integer default 200)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  ich    uuid := auth.uid();
  v_sd   jsonb;
  v_lim  integer := least(greatest(coalesce(p_anzahl, 200), 1), 500);
  v_ab   timestamptz;
  v_abid text;
  v_mehr boolean := false;
begin
  if ich is null or not public.team_alle_mitglied(ich) then return null; end if;
  begin
    select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  if jsonb_typeof(v_sd -> 'mitarbeiter') is distinct from 'array' then v_sd := jsonb_build_object('mitarbeiter', '[]'::jsonb); end if;
  select w.ts, w.id into v_ab, v_abid from (
    select n.ts, n.id from public.team_alle_nachrichten n
     where p_vor is null or (n.ts, n.id) < (p_vor, coalesce(p_vor_id, ''))
     order by n.ts desc, n.id desc limit v_lim) w
   order by w.ts, w.id limit 1;
  if not found then v_ab := 'infinity'; v_abid := '';
  else v_mehr := exists (select 1 from public.team_alle_nachrichten n where (n.ts, n.id) < (v_ab, v_abid));
  end if;
  return jsonb_build_object(
    'nachrichten', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', n.id, 'ts', n.ts,
               'wer', public.dispo_anzeige_vorname(p.name, p.email),
               'seite', case when p.role::text = 'disposition' then 'dispo' else 'baustelle' end,
               'mein', n.von = ich,
               'text', case when n.zurueckgezogen_am is null then n.text end,
               'zurueckgezogen', n.zurueckgezogen_am is not null,
               'gelesen', n.von = ich or exists (select 1 from public.team_alle_gelesen g where g.nachricht_id = n.id and g.profil = ich))
             || case when n.art = 'erinnerung' then jsonb_build_object(
                  'art', n.art,
                  'frist', case when n.zurueckgezogen_am is null then to_char(n.frist, 'YYYY-MM-DD') end,
                  'erledigt', exists (select 1 from public.team_alle_erledigt e where e.nachricht_id = n.id and e.profil = ich))
                else '{}'::jsonb end
             || case when n.dringend then jsonb_build_object('dringend', true) else '{}'::jsonb end
             || case when p.role::text = 'disposition' and btrim(coalesce(p.drole, '')) ~ '^[a-z_]{1,40}$'
                       then jsonb_build_object('drole', btrim(p.drole))
                     when p.role::text = 'mitarbeiter' and f.funktion is not null
                       then jsonb_build_object('funktion', f.funktion)
                     else '{}'::jsonb end
             || case when n.von = ich then jsonb_build_object('leser',
                  (select count(*)::int from public.team_alle_gelesen g where g.nachricht_id = n.id and g.profil <> n.von))
                else '{}'::jsonb end
             order by n.ts, n.id)
        from public.team_alle_nachrichten n join public.profiles p on p.id = n.von
        left join lateral (
          select left(btrim(e -> 'funktionen' ->> 0), 40) as funktion
            from jsonb_array_elements(v_sd -> 'mitarbeiter') e
           where jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'funktionen') = 'array'
             and jsonb_typeof(e -> 'funktionen' -> 0) = 'string' and btrim(e -> 'funktionen' ->> 0) <> ''
             and btrim(coalesce(e ->> 'id', '')) = nullif(btrim(coalesce(p.mitarbeiter_id, '')), '')
           limit 1) f on true
       where (n.ts, n.id) >= (v_ab, v_abid)
         and (p_vor is null or (n.ts, n.id) < (p_vor, coalesce(p_vor_id, '')))), '[]'::jsonb),
    'zaehler', jsonb_build_object(
      'dispo',     (select count(*) from public.profiles p where p.role::text = 'disposition' and public.team_alle_mitglied(p.id)),
      'baustelle', (select count(*) from public.profiles p where p.role::text = 'mitarbeiter' and public.team_alle_mitglied(p.id))),
    'seite', jsonb_build_object('mehr', v_mehr, 'vor_ts', case when v_abid <> '' then v_ab end,
                                'vor_id', nullif(v_abid, ''), 'anzahl', v_lim));
end $function$;

-- ---------------------------------------------------------------------------
-- 3) dispo_gruppe_lesen_seite — Körper von dispo_gruppe_lesen (20261109100000).
-- ---------------------------------------------------------------------------
create or replace function public.dispo_gruppe_lesen_seite(
  p_vor timestamptz default null, p_vor_id text default null, p_anzahl integer default 200)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  ich    uuid := auth.uid();
  v_lim  integer := least(greatest(coalesce(p_anzahl, 200), 1), 500);
  v_ab   timestamptz;
  v_abid text;
  v_mehr boolean := false;
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then return null; end if;
  select w.ts, w.id into v_ab, v_abid from (
    select n.ts, n.id from public.dispo_gruppe_nachrichten n
     where p_vor is null or (n.ts, n.id) < (p_vor, coalesce(p_vor_id, ''))
     order by n.ts desc, n.id desc limit v_lim) w
   order by w.ts, w.id limit 1;
  if not found then v_ab := 'infinity'; v_abid := '';
  else v_mehr := exists (select 1 from public.dispo_gruppe_nachrichten n where (n.ts, n.id) < (v_ab, v_abid));
  end if;
  return jsonb_build_object(
    'nachrichten', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'von', n.von, 'ts', n.ts,
        'inhalt', case when n.zurueckgezogen_am is null then n.inhalt end,
        'zurueckgezogen_am', n.zurueckgezogen_am)
        || case when n.zurueckgezogen_am is null and n.inhalt ->> 'art' = 'erinnerung'
                then jsonb_build_object('erledigt', exists (select 1 from public.dispo_gruppe_erledigt e
                                                             where e.nachricht_id = n.id and e.profil = ich))
                else '{}'::jsonb end
        order by n.ts, n.id)
      from public.dispo_gruppe_nachrichten n
     where (n.ts, n.id) >= (v_ab, v_abid)
       and (p_vor is null or (n.ts, n.id) < (p_vor, coalesce(p_vor_id, '')))), '[]'::jsonb),
    'vermerke', coalesce((select jsonb_agg(jsonb_build_object('n', v.nachricht_id, 'p', v.profil, 'z', v.zugestellt_am, 'g', v.gelesen_am))
      from public.dispo_gruppe_vermerke v join public.dispo_gruppe_nachrichten n on n.id = v.nachricht_id
     where (n.ts, n.id) >= (v_ab, v_abid)
       and (p_vor is null or (n.ts, n.id) < (p_vor, coalesce(p_vor_id, '')))), '[]'::jsonb),
    'reaktionen', coalesce((select jsonb_agg(jsonb_build_object('n', r.nachricht_id, 'p', r.profil, 'e', r.emoji))
      from public.dispo_gruppe_reaktionen r join public.dispo_gruppe_nachrichten n on n.id = r.nachricht_id
     where (n.ts, n.id) >= (v_ab, v_abid)
       and (p_vor is null or (n.ts, n.id) < (p_vor, coalesce(p_vor_id, '')))), '[]'::jsonb),
    'mitglieder', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'email', lower(btrim(p.email)), 'name', p.name, 'drole', p.drole))
      from public.profiles p where public.dispo_gruppe_mitglied(p.id)), '[]'::jsonb),
    'gruppe', (select jsonb_build_object('name', g.name, 'beschreibung', g.beschreibung, 'bild', g.bild,
                                         'darf_verwalten', public.hat_recht('sonder.betriebsregeln'))
                 from public.dispo_gruppe_profil g where g.id = 'gruppe:dispo'),
    'stumm', coalesce((select s.stumm from public.dispo_gruppe_stumm s where s.profil = ich), false),
    'seite', jsonb_build_object('mehr', v_mehr, 'vor_ts', case when v_abid <> '' then v_ab end,
                                'vor_id', nullif(v_abid, ''), 'anzahl', v_lim));
end $function$;

-- ---------------------------------------------------------------------------
-- 4) team_tausch_lesen_seite — Körper von team_tausch_lesen (20261108200000).
-- ---------------------------------------------------------------------------
create or replace function public.team_tausch_lesen_seite(
  p_vor timestamptz default null, p_vor_id text default null, p_anzahl integer default 200)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  ich    uuid := auth.uid();
  v_ma   boolean;
  v_lim  integer := least(greatest(coalesce(p_anzahl, 200), 1), 500);
  v_ab   timestamptz;
  v_abid text;
  v_mehr boolean := false;
  v_seite jsonb;
begin
  v_ma := public.team_tausch_ma_konto(ich);
  if not v_ma and not public.team_tausch_dispo_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select w.erstellt_am, w.id into v_ab, v_abid from (
    select t.erstellt_am, t.id from public.team_tausch t
     where (not v_ma or t.von = ich or t.an = ich)
       and (p_vor is null or (t.erstellt_am, t.id) < (p_vor, coalesce(p_vor_id, '')))
     order by t.erstellt_am desc, t.id desc limit v_lim) w
   order by w.erstellt_am, w.id limit 1;
  if not found then v_ab := 'infinity'; v_abid := '';
  else v_mehr := exists (select 1 from public.team_tausch t where (not v_ma or t.von = ich or t.an = ich) and (t.erstellt_am, t.id) < (v_ab, v_abid));
  end if;
  v_seite := jsonb_build_object('mehr', v_mehr, 'vor_ts', case when v_abid <> '' then v_ab end,
                                'vor_id', nullif(v_abid, ''), 'anzahl', v_lim);
  if v_ma then
    return jsonb_build_object('sicht', 'ma', 'eintraege', coalesce((
      select jsonb_agg(public.team_tausch_json(t)
                       || jsonb_build_object('rolle', case when t.von = ich then 'von' else 'an' end,
                                             'fuer_dich', t.an = ich and t.status = 'vorgeschlagen')
                       order by t.erstellt_am desc, t.id desc)
        from public.team_tausch t
       where (t.von = ich or t.an = ich) and (t.erstellt_am, t.id) >= (v_ab, v_abid)
         and (p_vor is null or (t.erstellt_am, t.id) < (p_vor, coalesce(p_vor_id, '')))), '[]'::jsonb),
      'seite', v_seite);
  end if;
  return jsonb_build_object('sicht', 'dispo', 'eintraege', coalesce((
    select jsonb_agg(public.team_tausch_json(t) order by t.erstellt_am desc, t.id desc)
      from public.team_tausch t
     where (t.erstellt_am, t.id) >= (v_ab, v_abid)
       and (p_vor is null or (t.erstellt_am, t.id) < (p_vor, coalesce(p_vor_id, '')))), '[]'::jsonb),
    'seite', v_seite);
end;
$function$;

-- ---------------------------------------------------------------------------
-- 5) team_anforderungen_lesen_seite — Körper von team_anforderungen_lesen (20261108270500).
-- ---------------------------------------------------------------------------
create or replace function public.team_anforderungen_lesen_seite(
  p_mit_zurueckgezogenen boolean default false, p_nach timestamptz default null, p_nach_id text default null,
  p_anzahl integer default 200)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  ich    uuid := auth.uid();
  v_lim  integer := least(greatest(coalesce(p_anzahl, 200), 1), 500);
  v_bis  timestamptz;
  v_bisid text;
  v_mehr boolean := false;
begin
  if not public.team_dispo_konto(ich) then return null; end if;
  select w.frist, w.id into v_bis, v_bisid from (
    select a.frist, a.id from public.team_anforderung a
     where (p_mit_zurueckgezogenen or a.zurueckgezogen_am is null)
       and (p_nach is null or (a.frist, a.id) > (p_nach, coalesce(p_nach_id, '')))
     order by a.frist, a.id limit v_lim) w
   order by w.frist desc, w.id desc limit 1;
  if not found then v_bis := '-infinity'; v_bisid := '';
  else v_mehr := exists (select 1 from public.team_anforderung a
                          where (p_mit_zurueckgezogenen or a.zurueckgezogen_am is null) and (a.frist, a.id) > (v_bis, v_bisid));
  end if;
  return jsonb_build_object('jetzt', now(), 'anforderungen', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', a.id, 'typ', a.typ, 'fluss', public.team_anforderung_fluss(a.typ), 'details', public.team_anforderung_details_lesbar(a.details, ich),
      'frist', a.frist, 'erstellt_am', a.erstellt_am, 'zurueckgezogen_am', a.zurueckgezogen_am,
      'von', a.von, 'von_name', (select public.dispo_anzeige_vorname(p.name, p.email) from public.profiles p where p.id = a.von),
      'meine', a.von = ich,
      'faelligkeit', public.team_faelligkeit(a.frist),
      'gesamt', (select count(*) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id),
      'erledigt', (select count(*) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id and e.status = 'erledigt'),
      'ueberfaellig', (select count(*) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id and e.status = 'offen' and a.frist <= now()),
      'erinnert', (select coalesce(sum(e.erinnert_zahl), 0) from public.team_anforderung_empfaenger e where e.anforderung_id = a.id),
      'quelle', (select q || case when z.m > 0 then jsonb_build_object('n', z.n, 'm', z.m) else jsonb_build_object('n', null, 'm', null) end
        from (select public.team_anforderung_quelle(a.details -> 'bezug', ich) as q) s
        cross join lateral (select count(*) as m,
                 count(*) filter (where e.status = 'erledigt'
                   or (s.q ->> 'gruppe_typ' = 'unterweisung' and s.q ->> 'nachricht' is not null
                       and exists (select 1 from public.team_gruppen_bestaetigungen b
                                     join public.team_gruppen_nachrichten gn on gn.id = b.nachricht
                                    where b.nachricht = s.q ->> 'nachricht' and b.profil = e.profil
                                      and gn.gruppe::text = substr(s.q ->> 'konv', 8)
                                      and gn.bestaetigung and gn.zurueckgezogen is null))) as n
            from public.team_anforderung_empfaenger e
           where e.anforderung_id = a.id and public.team_ma_konto(e.profil)) z
        where q is not null),
      'empfaenger', (select coalesce(jsonb_agg(jsonb_build_object(
          'profil', e.profil, 'name', public.team_anzeige_name(p.name, p.email), 'mitarbeiter_id', p.mitarbeiter_id,
          'status', case when e.status = 'offen' and a.frist <= now() then 'ueberfaellig' else e.status end,
          'antwort', e.antwort, 'beantwortet_am', e.beantwortet_am,
          'erinnert_zahl', e.erinnert_zahl, 'zuletzt_erinnert_am', e.zuletzt_erinnert_am) order by p.name), '[]'::jsonb)
        from public.team_anforderung_empfaenger e join public.profiles p on p.id = e.profil where e.anforderung_id = a.id))
      order by a.frist, a.id)
    from public.team_anforderung a
   where (p_mit_zurueckgezogenen or a.zurueckgezogen_am is null)
     and (a.frist, a.id) <= (v_bis, v_bisid)
     and (p_nach is null or (a.frist, a.id) > (p_nach, coalesce(p_nach_id, '')))), '[]'::jsonb),
    'seite', jsonb_build_object('mehr', v_mehr, 'nach_frist', case when v_bisid <> '' then v_bis end,
                                'nach_id', nullif(v_bisid, ''), 'anzahl', v_lim));
end $function$;

revoke all on function public.team_gruppe_lesen_seite(uuid, timestamptz, text, integer) from public;
revoke all on function public.team_alle_lesen_seite(timestamptz, text, integer) from public;
revoke all on function public.dispo_gruppe_lesen_seite(timestamptz, text, integer) from public;
revoke all on function public.team_tausch_lesen_seite(timestamptz, text, integer) from public;
revoke all on function public.team_anforderungen_lesen_seite(boolean, timestamptz, text, integer) from public;
grant execute on function public.team_gruppe_lesen_seite(uuid, timestamptz, text, integer) to authenticated, service_role;
grant execute on function public.team_alle_lesen_seite(timestamptz, text, integer) to authenticated, service_role;
grant execute on function public.dispo_gruppe_lesen_seite(timestamptz, text, integer) to authenticated, service_role;
grant execute on function public.team_tausch_lesen_seite(timestamptz, text, integer) to authenticated, service_role;
grant execute on function public.team_anforderungen_lesen_seite(boolean, timestamptz, text, integer) to authenticated, service_role;
