-- =============================================================================
-- Q14c (Business-Audit 04.11.2026, Entscheidung des Eigentümers ~06:10 :
-- « OUI, archiver les 64 racines LNW doubles et versions identiques
-- consécutives, après sauvegarde, staging puis prod ») — AUD-D08-407 /
-- AUD-D08-415 : DAS WERKZEUG, NICHT DER LAUF.
-- =============================================================================
-- BEFUND (Staging, lesend, 04.11.2026, g3b) :
--  AUD-D08-407 : dieselbe Schicht (sid) wird von bis zu 7 LNW-Wurzeln
--    beansprucht (Postfach › Deckung : 64 Überschneidungen ; 64 geltende LNW
--    auf 51 Wurzeln) — der Kasten-Schlüssel war positionell
--    (`<KW>|<Blockindex>`) ; die Ursache ist im Client behoben (ablage.js
--    nachfuehren : gleicheSchichten), der BESTAND bleibt.
--  AUD-D08-415 : bis zu 58 Versionen einer LNW-Kette, viele inhaltsgleich mit
--    der folgenden (Nachführung ohne Inhaltsänderung).
--
-- WAS DIESE MIGRATION ANLEGT (sie ÄNDERT KEINE FICHE — der Lauf ist Sache der
-- Koordination, erst Staging, dann Prod) :
--  ① public.audit_q14c_laeufe / public.audit_q14c_sicherung : die Sicherung
--     (ganzer Wert des Schlüssels vor dem Lauf + jede berührte Fiche/Zeile, Text
--     zeichengenau). RLS an, KEINE Policy, kein Recht für anon/authenticated.
--  ② public.audit_q14c_lnw_plan(key) : die Kandidaten, nur lesend :
--     · « wurzel_dublette » : LNW-Wurzeln (vorlage LNW%), die über gemeinsame
--       sids zusammenhängen (Zusammenhangskomponente), ausser der BEHALTENEN :
--       die mit Unterschrift/Rückgabe (oder Zustand unterschrieben / zurück
--       erhalten), sonst die gesendete, sonst die zuletzt geänderte. Jede Fiche
--       einer solchen Wurzel, die nicht schon archiviert ist.
--       Eine Dublette, die SELBST Unterschrift/Rückgabe trägt oder gesendet
--       ist, wird NIE archiviert : « wurzel_gehalten » (nur gezählt).
--     · « version_kopie » : eine abgelöste LNW-Version (nicht die geltende,
--       ohne haltegrund der DOK-SCHLANK-Regel, nicht archiviert), deren Inhalt
--       (objekt.js#inhaltSpur : akte, zeitraum, felder, tabellen, zuErgaenzen)
--       gleich dem der FOLGENDEN Version der Kette ist — im Schlüssel
--       (quelle state) und in dokumente_versionen (quelle archiv).
--  ③ public.audit_q14c_lnw_aufraeumen(key, trocken DEFAULT TRUE, lauf,
--     erwartet) : trocken = zählt, schreibt NICHTS. Scharf (trocken = false) :
--     lauf Pflicht, erwartet = die Zahl des Trockenlaufs (sonst Abbruch,
--     P0001) ; sperrt die Zeile, zieht den Text nach (dokumente_blob_nachziehen),
--     sichert ALLES (①), dann ARCHIVIERT — nie DELETE :
--       state  : zustand « archiviert » + verlauf-Schritt (wie
--                ablage.js#archivieren / objekt.js#zustandSetzen), über die Tür
--                dokument_setzen (alle Wachen, Zeilen, Spiegel, Kopf-Stand) ;
--       archiv : Spalte zustand := 'archiviert' ; daten_text bleibt Byte für
--                Byte (der Rückweg von DOK-SCHLANK bleibt zeichengenau).
--     Keine Fiche verlässt die Liste : Notbremse (trg_19) und Papierkorb
--     (trg_93) werden nicht berührt.
--  ④ public.audit_q14c_lnw_rueckweg(lauf) : setzt jede Fiche/Zeile des Laufs
--     aus der Sicherung zurück (state über dokument_setzen, archiv die Spalte).
--  ②–④ : SECURITY INVOKER, execute NUR service_role.
--
-- NICHT GEÄNDERT : keine Fiche, keine Zeile von dokumente_versionen, kein
--  Recht, keine Policy der bestehenden Tabellen, kein Trigger.
--
-- LAUF (Koordination, Staging dann Prod, als service_role) :
--   select public.audit_q14c_lnw_aufraeumen('state:dokumente');               -- trocken : Zahlen
--   select public.audit_q14c_lnw_aufraeumen('state:dokumente', false,
--          'q14c-staging-1', <zu_archivieren aus dem Trockenlauf>);
-- ROLLBACK :
--   select public.audit_q14c_lnw_rueckweg('<lauf>');      -- je Lauf, Daten
--   drop function if exists public.audit_q14c_lnw_rueckweg(text);
--   drop function if exists public.audit_q14c_lnw_aufraeumen(text, boolean, text, integer);
--   drop function if exists public.audit_q14c_lnw_plan(text);
--   drop table if exists public.audit_q14c_sicherung;     -- erst nach dem Rückweg
--   drop table if exists public.audit_q14c_laeufe;
-- Bank : src/__tests__/audit-entscheid-20261104/q14c-lnw-dubletten-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.audit_q14c_laeufe (
  lauf        text primary key,
  key         text not null,
  kv_version  bigint,
  vorher_text text,                      -- der ganze Wert des Schlüssels vor dem Lauf
  ergebnis    jsonb,
  am          timestamptz not null default now()
);
create table if not exists public.audit_q14c_sicherung (
  lauf           text not null,
  quelle         text not null check (quelle in ('state', 'archiv')),
  key            text not null,
  id             text not null,
  wurzel         text,
  art            text not null,
  grund          text not null,
  daten_text     text not null,          -- die Fiche, zeichengenau, vor dem Lauf
  zustand_vorher text,
  gesichert_am   timestamptz not null default now(),
  primary key (lauf, quelle, key, id)
);
alter table public.audit_q14c_laeufe enable row level security;
alter table public.audit_q14c_sicherung enable row level security;
-- ZUG5-KOLLISION (04.11.2026) : leur classe, dans la migration qui les crée (garde wache1 ; comme backfill_sicherungen).
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('audit_q14c_laeufe', 'system', 'Audit Q14c 04.11.2026 : journal des passes d archivage des doublons LNW. Systeme, se garde.', null),
  ('audit_q14c_sicherung', 'system', 'Audit Q14c 04.11.2026 : sauvegarde des fiches archivees (rollback de 20261104100300). Systeme, se garde.', null)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung, quelle_key = excluded.quelle_key;
revoke all on table public.audit_q14c_laeufe from public, anon, authenticated;
revoke all on table public.audit_q14c_sicherung from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant select, insert on public.audit_q14c_laeufe, public.audit_q14c_sicherung to service_role;
  end if;
end $$;
comment on table public.audit_q14c_sicherung is
  'Q14c (04.11.2026) : Sicherung je Fiche vor audit_q14c_lnw_aufraeumen (AUD-D08-407/415). Kein Recht fuer Clients. Rueckweg : audit_q14c_lnw_rueckweg(lauf).';

-- ② ---------------------------------------------------------------------------
create or replace function public.audit_q14c_lnw_plan(p_key text default 'state:dokumente')
returns table (art text, quelle text, id text, wurzel text, gruppe text, behalten text,
               zustand text, grund text, daten_text text)
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_text text;
  v_alt  boolean := false;
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'audit_q14c_lnw_plan : clé non admise (%)', p_key using errcode = '22023';
  end if;
  -- LOT B : liegt der Text hinter den Zeilen, gilt die Liste der Zeilen.
  if to_regclass('public.dokumente_blob_stand') is not null then
    execute 'select coalesce(bool_or(veraltet), false) from public.dokumente_blob_stand where key = $1'
      into v_alt using p_key;
  end if;
  if v_alt and to_regprocedure('public.dokumente_blob_zusammensetzen(text)') is not null then
    execute 'select public.dokumente_blob_zusammensetzen($1)' into v_text using p_key;
  else
    select a.value into v_text from public.app_state a where a.key = p_key;
  end if;

  return query
  with recursive
  pl as (
    select x.id, x.wurzel, x.version, x.zustand, x.geltend, x.haltegrund, x.daten_text,
           x.daten_text::jsonb as j
      from public.dokumente_vorversionen_plan_text(v_text) x
  ),
  lnw as (select pl.* from pl where coalesce(pl.j ->> 'vorlage', '') like 'LNW%'),
  w as (
    select l.wurzel,
           bool_or(public.dokumente_versionen_etwas((l.daten_text::json) -> 'unterschriften')
                or public.dokumente_versionen_etwas((l.daten_text::json) -> 'rueckgabe')
                or l.zustand in ('unterschrieben', 'zurück erhalten')) as halt,
           bool_or(l.zustand = 'gesendet') as unterwegs,
           bool_and(l.zustand = 'archiviert') as tot,
           max(greatest(coalesce(l.j ->> 'geaendertAm', ''), coalesce(l.j ->> 'erstelltAm', ''))) as zuletzt,
           array_remove(array_agg(distinct s.sid), null) as sids
      from lnw l
      left join lateral (
        select nullif(btrim(e), '') as sid
          from jsonb_array_elements_text(case when jsonb_typeof(l.j -> 'sids') = 'array'
                                              then l.j -> 'sids' else '[]'::jsonb end) e
      ) s on true
     group by l.wurzel
  ),
  lebend as (select w.* from w where not w.tot and cardinality(w.sids) > 0),
  kante as (
    select a.wurzel as a, b.wurzel as b
      from lebend a join lebend b on a.wurzel <> b.wurzel and a.sids && b.sids
  ),
  erreich(start, ziel) as (
    select lebend.wurzel, lebend.wurzel from lebend
    union
    select e.start, k.b from erreich e join kante k on k.a = e.ziel
  ),
  komp as (
    select e.start as wurzel, min(e.ziel collate "C") as gruppe
      from erreich e group by e.start
  ),
  rang as (
    select k.wurzel, k.gruppe, lw.halt, lw.unterwegs,
           row_number() over (partition by k.gruppe
                              order by lw.halt desc, lw.unterwegs desc,
                                       lw.zuletzt collate "C" desc, k.wurzel collate "C" desc) as r,
           count(*) over (partition by k.gruppe) as groesse
      from komp k join lebend lw on lw.wurzel = k.wurzel
  ),
  kopf as (select rang.gruppe, rang.wurzel as behalten from rang where rang.r = 1),
  dublette as (
    select g.wurzel, g.gruppe, kp.behalten, (g.halt or g.unterwegs) as gehalten
      from rang g join kopf kp on kp.gruppe = g.gruppe
     where g.groesse > 1 and g.r > 1
  ),
  kette as (
    select 'state'::text as quelle, l.id, l.wurzel, l.version, coalesce(l.j ->> 'erstelltAm', '') as ea,
           jsonb_build_array(l.j -> 'akte', l.j -> 'zeitraum', l.j -> 'felder', l.j -> 'tabellen', l.j -> 'zuErgaenzen') as inh,
           l.zustand, l.geltend, l.haltegrund, l.daten_text
      from lnw l
    union all
    select 'archiv', v.id, v.wurzel, v.version, coalesce((v.daten_text::jsonb) ->> 'erstelltAm', ''),
           jsonb_build_array((v.daten_text::jsonb) -> 'akte', (v.daten_text::jsonb) -> 'zeitraum',
                             (v.daten_text::jsonb) -> 'felder', (v.daten_text::jsonb) -> 'tabellen',
                             (v.daten_text::jsonb) -> 'zuErgaenzen'),
           coalesce(nullif(v.zustand, ''), 'Entwurf'), false,
           case when public.dokumente_versionen_etwas((v.daten_text::json) -> 'unterschriften')
                  or public.dokumente_versionen_etwas((v.daten_text::json) -> 'rueckgabe') then 'halt' end,
           v.daten_text
      from public.dokumente_versionen v
     where v.key = p_key and coalesce(v.vorlage, '') like 'LNW%'
       and position('\u0000' in v.daten_text) = 0
  ),
  folge as (
    select k.*, lead(k.inh) over (partition by k.wurzel
                                  order by k.version, k.ea collate "C", k.id collate "C") as inh_folgend
      from kette k
  )
  select 'wurzel_dublette'::text, 'state'::text, l.id, l.wurzel, d.gruppe, d.behalten, l.zustand,
         'AUD-D08-407 · doppelte LNW-Wurzel (dieselben Schichten wie ' || d.behalten || ', die behalten wird)',
         l.daten_text
    from dublette d join lnw l on l.wurzel = d.wurzel
   where not d.gehalten and l.zustand <> 'archiviert'
  union all
  select 'wurzel_gehalten', 'state', d.wurzel, d.wurzel, d.gruppe, d.behalten, null,
         'AUD-D08-407 · doppelte LNW-Wurzel mit Unterschrift/Rückgabe oder gesendet — bleibt', null
    from dublette d where d.gehalten
  union all
  select 'version_kopie', f.quelle, f.id, f.wurzel, null, null, f.zustand,
         'AUD-D08-415 · Version inhaltsgleich mit der folgenden', f.daten_text
    from folge f
   where f.inh_folgend is not null and f.inh = f.inh_folgend
     and not f.geltend and f.haltegrund is null and f.zustand <> 'archiviert'
     and not exists (select 1 from dublette d where d.wurzel = f.wurzel and not d.gehalten);
end $$;
revoke all on function public.audit_q14c_lnw_plan(text) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.audit_q14c_lnw_plan(text) to service_role;
  end if;
end $$;

-- ③ ---------------------------------------------------------------------------
create or replace function public.audit_q14c_lnw_aufraeumen(
  p_key text default 'state:dokumente', p_trocken boolean default true,
  p_lauf text default null, p_erwartet integer default null)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  v_lauf  text := nullif(btrim(coalesce(p_lauf, '')), '');
  v_zahl  jsonb;
  v_n     integer;
  v_jetzt text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_ver   bigint;
  v_j     jsonb;
  v_res   jsonb;
  v_state integer := 0;
  v_arch  integer := 0;
  r       record;
begin
  if not coalesce(p_trocken, true) then
    if v_lauf is null then
      raise exception 'audit_q14c_lnw_aufraeumen : lauf obligatoire hors trocken' using errcode = '22023';
    end if;
    if exists (select 1 from public.audit_q14c_laeufe l where l.lauf = v_lauf) then
      raise exception 'audit_q14c_lnw_aufraeumen : lauf % déjà passé', v_lauf using errcode = '23505';
    end if;
    -- Personne n'écrit la clé pendant le passage ; puis le texte rejoint les lignes.
    perform 1 from public.app_state a where a.key = p_key for update;
    if to_regprocedure('public.dokumente_blob_nachziehen(text)') is not null then
      perform public.dokumente_blob_nachziehen(p_key);
    end if;
  end if;

  create temp table if not exists audit_q14c_plan_tmp on commit drop as
    select * from public.audit_q14c_lnw_plan(p_key) limit 0;
  truncate audit_q14c_plan_tmp;
  insert into audit_q14c_plan_tmp select * from public.audit_q14c_lnw_plan(p_key);

  select count(*) filter (where t.art in ('wurzel_dublette', 'version_kopie'))::int into v_n from audit_q14c_plan_tmp t;
  select jsonb_build_object(
           'key', p_key,
           'trocken', coalesce(p_trocken, true),
           'wurzel_dubletten', count(distinct t.wurzel) filter (where t.art = 'wurzel_dublette'),
           'wurzel_dubletten_fiches', count(*) filter (where t.art = 'wurzel_dublette'),
           'wurzel_gehalten', count(*) filter (where t.art = 'wurzel_gehalten'),
           'gruppen', count(distinct t.gruppe) filter (where t.art in ('wurzel_dublette', 'wurzel_gehalten')),
           'version_kopien_schluessel', count(*) filter (where t.art = 'version_kopie' and t.quelle = 'state'),
           'version_kopien_archiv', count(*) filter (where t.art = 'version_kopie' and t.quelle = 'archiv'),
           'zu_archivieren', v_n)
    into v_zahl from audit_q14c_plan_tmp t;

  if coalesce(p_trocken, true) then
    return v_zahl;
  end if;
  if p_erwartet is distinct from v_n then
    raise exception 'audit_q14c_lnw_aufraeumen : erwartet %, gefunden % — nichts geschrieben', p_erwartet, v_n
      using errcode = 'P0001';
  end if;

  -- La sauvegarde d'abord : la clé entière, puis chaque fiche / ligne touchée.
  insert into public.audit_q14c_laeufe (lauf, key, kv_version, vorher_text)
    select v_lauf, p_key, a.version, a.value from public.app_state a where a.key = p_key;
  insert into public.audit_q14c_sicherung (lauf, quelle, key, id, wurzel, art, grund, daten_text, zustand_vorher)
    select v_lauf, t.quelle, p_key, t.id, t.wurzel, t.art, t.grund, t.daten_text, t.zustand
      from audit_q14c_plan_tmp t where t.art in ('wurzel_dublette', 'version_kopie');

  for r in select * from audit_q14c_plan_tmp t where t.art in ('wurzel_dublette', 'version_kopie')
                                            order by t.quelle, t.wurzel, t.id loop
    if r.quelle = 'state' then
      v_j := r.daten_text::jsonb;
      v_j := v_j || jsonb_build_object(
        'zustand', 'archiviert',
        'geaendertAm', v_jetzt,
        'verlauf', (case when jsonb_typeof(v_j -> 'verlauf') = 'array' then v_j -> 'verlauf' else '[]'::jsonb end)
                   || jsonb_build_array(jsonb_build_object('von', r.zustand, 'nach', 'archiviert', 'am', v_jetzt,
                                                           'wer', 'Koordination (Audit Q14c)', 'grund', r.grund)));
      select a.version into v_ver from public.app_state a where a.key = p_key;
      v_res := public.dokument_setzen(p_key, v_j::text, v_ver);
      if not coalesce((v_res ->> 'ok')::boolean, false) then
        raise exception 'audit_q14c_lnw_aufraeumen : dokument_setzen % → % — rien n''est gardé', r.id, v_res
          using errcode = 'P0001';
      end if;
      v_state := v_state + 1;
    else
      update public.dokumente_versionen v set zustand = 'archiviert'
       where v.key = p_key and v.id = r.id and coalesce(v.zustand, '') <> 'archiviert';
      v_arch := v_arch + 1;
    end if;
  end loop;

  v_zahl := v_zahl || jsonb_build_object('lauf', v_lauf, 'archiviert_schluessel', v_state, 'archiviert_archiv', v_arch);
  update public.audit_q14c_laeufe set ergebnis = v_zahl where lauf = v_lauf;
  return v_zahl;
end $$;
revoke all on function public.audit_q14c_lnw_aufraeumen(text, boolean, text, integer) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.audit_q14c_lnw_aufraeumen(text, boolean, text, integer) to service_role;
  end if;
end $$;

-- ④ ---------------------------------------------------------------------------
create or replace function public.audit_q14c_lnw_rueckweg(p_lauf text)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  r      record;
  v_ver  bigint;
  v_res  jsonb;
  v_n    integer := 0;
begin
  for r in select s.* from public.audit_q14c_sicherung s where s.lauf = p_lauf order by s.quelle, s.id loop
    if r.quelle = 'state' then
      perform 1 from public.app_state a where a.key = r.key for update;
      if to_regprocedure('public.dokumente_blob_nachziehen(text)') is not null then
        perform public.dokumente_blob_nachziehen(r.key);
      end if;
      select a.version into v_ver from public.app_state a where a.key = r.key;
      v_res := public.dokument_setzen(r.key, r.daten_text, v_ver);
      if not coalesce((v_res ->> 'ok')::boolean, false) then
        raise exception 'audit_q14c_lnw_rueckweg : % → %', r.id, v_res using errcode = 'P0001';
      end if;
    else
      update public.dokumente_versionen v set zustand = r.zustand_vorher where v.key = r.key and v.id = r.id;
    end if;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('lauf', p_lauf, 'zurueck', v_n);
end $$;
revoke all on function public.audit_q14c_lnw_rueckweg(text) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.audit_q14c_lnw_rueckweg(text) to service_role;
  end if;
end $$;
