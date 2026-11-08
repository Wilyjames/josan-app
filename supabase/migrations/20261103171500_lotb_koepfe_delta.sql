-- =============================================================================
-- LOT B2 03.11.2026 « têtes des Dokumente : lecture delta et rapide » — DIE
-- KÖPFE SEIT EINEM ZUG : der Client behält seine Köpfe und bekommt nur die
-- Fiches, die sich seit seinem Zug geändert haben oder entfernt wurden ; die
-- ganze Lesung ohne neue Serialisierung (Text je Kopf, beim Schreiben gerechnet).
-- =============================================================================

-- BEFUND (Lot B, Bank lot-b, Prod lesend 03.11.) :
--  · dokumente_koepfe_stand_lesen (Prod Ø 155 ms vor Lot B) : nach Lot B (Kopf je
--    Fiche, 20261103171000) in PGlite 50–67 ms statt 13–22 ms — jsonb_agg über
--    339 Zeilen (jeder Kopf wird detoastet, in einen jsonb-Baum zerlegt und neu
--    serialisiert) ; die Antwort ist IMMER die ganze Liste (765 Ko), auch wenn
--    sich eine einzige Fiche geändert hat.
--  · Jede Schreibung in dokumente_kopf_zeile geschieht unter der Sperre der
--    KV-Zeile state:dokumente (Auslöser trg_97 der Zeile oder die Tür
--    dokumente_fiches_direkt nach « for update ») : die Schreibungen eines
--    Schlüssels sind in Reihe — ein Zähler, nach der Sperre gezogen, steigt in
--    der Reihenfolge der Commits.
--
-- WAS :
--  ① dokumente_kopf_zug (Sequenz) ; dokumente_kopf_zeile bekommt
--    seit (Zug der letzten Kopf-Änderung), ord_seit (Zug der letzten Stellen-
--    Änderung oder Anlage), kopf_t (der Kopf als Text = kopf::text) — gesetzt vom
--    Auslöser trg_dokumente_kopf_zeile_zug (BEFORE INSERT/UPDATE), keine Änderung
--    an den Schreibern ; eine Zeile, deren Kopf gleich bleibt, behält ihren Zug.
--  ② dokumente_kopf_weg (key, id, seit) : die entfernten Fiches (AFTER DELETE) ;
--    eine wieder angelegte Fiche verlässt die Liste. RLS an, KEIN Recht für Clients.
--  ③ dokumente_kopf_ausgabe(key, version, am, laenge, zug) (SECURITY DEFINER,
--    dieselbe Wache wie dokumente_kopf_liste : app_state_lesbar + Stand je Fiche
--    DIESER Version) : json, als Text aus kopf_t zusammengesetzt (string_agg über
--    den Index (key, pos), keine jsonb-Zerlegung) ;
--    zug NULL / unbekannt / grösser als der jetzige → ganz :
--      {ganz:true, liste, n, version, am, zug} ;
--    sonst → {ganz:false, neu:[{id,pos,kopf}] (Kopf geändert oder neu seit zug),
--      weg:[ids] (entfernt seit zug), ids:[…] (die ganze Reihenfolge, NUR wenn
--      sich seit zug eine Stelle geändert hat, eine Fiche kam oder ging),
--      laenge, n, version, am, zug}.
--  ④ dokumente_koepfe_stand_seit(p_zug bigint) (SECURITY INVOKER, die Zeile
--    unter der RLS des Aufrufers wie dokumente_koepfe_stand_lesen) : ③ ; ist der
--    Stand nicht je Fiche oder nicht frisch → die Antwort von
--    dokumente_koepfe_stand_lesen() (ganz, zug NULL : nächste Lesung wieder ganz).
--    Liste, n, version, am = dokumente_koepfe_stand_lesen() (Bank lot-b2).
--    MA-Sitzung bei e16_01 EIN : die Zeile ist verborgen → NULL (wie heute ;
--    die MA liest ihre Köpfe über dokumente_ma_koepfe_lesen).
--  ⑤ dokumente_kopf_liste('kopf') : derselbe Wert aus kopf_t (Text → jsonb
--    einmal) statt jsonb_agg der Köpfe — dokumente_koepfe_stand_lesen bleibt
--    Wort für Wort, antwortet gleich (Bank ext17 : Text gleich) und schneller.
--
-- NICHT GEÄNDERT : die Schreiber (dokumente_kopf_stand_setzen,
--  dokumente_kopf_zeile_setzen, die Tür, der Nachzug), der Blob, die Stände, die
--  RLS, dokumente_koepfe_stand_lesen (Körper), die Rechte bestehender Funktionen.
--  Keine Daten gelöscht (kopf_t/seit sind abgeleitet ; die Liste ② beginnt leer).
-- REJOUABLE : create … if not exists, add column if not exists, create or replace,
--  drop trigger if exists ; die Nachführung von ① trifft nur Zeilen ohne kopf_t.
-- ROLLBACK :
--   dokumente_kopf_liste aus 20261103171000 (create or replace) ;
--   drop function if exists public.dokumente_koepfe_stand_seit(bigint);
--   drop function if exists public.dokumente_kopf_ausgabe(text, bigint, timestamptz, bigint, bigint);
--   drop trigger if exists trg_dokumente_kopf_zeile_zug on public.dokumente_kopf_zeile;
--   drop trigger if exists trg_dokumente_kopf_zeile_weg on public.dokumente_kopf_zeile;
--   (Spalten, dokumente_kopf_weg und die Sequenz dürfen liegen bleiben.)
--   Der Client (kopfStand.js) fällt bei fehlender Tür (PGRST202/404/42883) auf
--   dokumente_koepfe_stand_lesen zurück.
-- =============================================================================

set check_function_bodies = off;

-- ① ---------------------------------------------------------------------------
create sequence if not exists public.dokumente_kopf_zug as bigint;
revoke all on sequence public.dokumente_kopf_zug from public, anon, authenticated;

alter table public.dokumente_kopf_zeile add column if not exists seit bigint;
alter table public.dokumente_kopf_zeile add column if not exists ord_seit bigint;
alter table public.dokumente_kopf_zeile add column if not exists kopf_t text;

-- ② ---------------------------------------------------------------------------
create table if not exists public.dokumente_kopf_weg (
  key  text   not null,
  id   text   not null,
  seit bigint not null,
  primary key (key, id)
);
comment on table public.dokumente_kopf_weg is
  'LOT B2 03.11.2026 : die aus dokumente_kopf_zeile entfernten Fiches mit dem Zug der Entfernung (Delta-Lesung der Koepfe) ; abgeleitet.';
alter table public.dokumente_kopf_weg enable row level security;
revoke all on table public.dokumente_kopf_weg from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('dokumente_kopf_weg', 'system',
  'LOT B2 03.11.2026 : entfernte Koepfe von state:dokumente mit ihrem Zug (abgeleitet, vom Ausloeser trg_dokumente_kopf_zeile_weg gehalten).',
  null)
on conflict (tabelle) do nothing;

create or replace function public.dokumente_kopf_zeile_zug()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'INSERT' then
    new.seit := nextval('public.dokumente_kopf_zug');
    new.ord_seit := new.seit;
    new.kopf_t := new.kopf::text;
    delete from public.dokumente_kopf_weg w where w.key = new.key and w.id = new.id;
    return new;
  end if;
  if new.kopf is distinct from old.kopf or old.kopf_t is null or old.seit is null then
    new.seit := nextval('public.dokumente_kopf_zug');
    new.kopf_t := new.kopf::text;
  else
    new.seit := old.seit;
    new.kopf_t := old.kopf_t;
  end if;
  if new.pos is distinct from old.pos or old.ord_seit is null then
    new.ord_seit := nextval('public.dokumente_kopf_zug');
  else
    new.ord_seit := old.ord_seit;
  end if;
  return new;
end;
$$;
revoke all on function public.dokumente_kopf_zeile_zug() from public, anon, authenticated;

create or replace function public.dokumente_kopf_zeile_weg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.dokumente_kopf_weg as w (key, id, seit)
  values (old.key, old.id, nextval('public.dokumente_kopf_zug'))
  on conflict (key, id) do update set seit = excluded.seit;
  return null;
end;
$$;
revoke all on function public.dokumente_kopf_zeile_weg() from public, anon, authenticated;

drop trigger if exists trg_dokumente_kopf_zeile_zug on public.dokumente_kopf_zeile;
create trigger trg_dokumente_kopf_zeile_zug
  before insert or update on public.dokumente_kopf_zeile
  for each row execute function public.dokumente_kopf_zeile_zug();
drop trigger if exists trg_dokumente_kopf_zeile_weg on public.dokumente_kopf_zeile;
create trigger trg_dokumente_kopf_zeile_weg
  after delete on public.dokumente_kopf_zeile
  for each row execute function public.dokumente_kopf_zeile_weg();

-- Nachführung (nur Zeilen ohne Text/Zug ; der Auslöser setzt beides)
update public.dokumente_kopf_zeile z set pos = z.pos
 where z.kopf_t is null or z.seit is null or z.ord_seit is null;

-- ③ ---------------------------------------------------------------------------
create or replace function public.dokumente_kopf_ausgabe(p_key text, p_version bigint, p_am timestamptz, p_laenge bigint, p_zug bigint)
returns json
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_n    bigint;
  v_zug  bigint;
  v_kopf text;
  v_t    text;
  v_neu  text;
  v_weg  text;
  v_ids  text;
  v_anz  bigint;
begin
  if p_key is distinct from 'state:dokumente' then return null; end if;
  if not coalesce(public.app_state_lesbar(p_key), false) then return null; end if;
  select s.n into v_n from public.dokumente_kopf_stand s
   where s.key = p_key and s.gueltig and s.je_fiche and s.eindeutig is true
     and s.version = p_version and s.am is not distinct from p_am and s.laenge = p_laenge;
  if not found then return null; end if;
  select greatest(coalesce((select max(greatest(z.seit, z.ord_seit)) from public.dokumente_kopf_zeile z where z.key = p_key), 0),
                  coalesce((select max(w.seit) from public.dokumente_kopf_weg w where w.key = p_key), 0))
    into v_zug;
  v_kopf := ',"n":' || v_n || ',"version":' || p_version || ',"am":' || to_json(p_am)::text || ',"zug":' || v_zug;
  if p_zug is null or p_zug < 0 or p_zug > v_zug then
    -- ganz : der Text der Köpfe, in der Reihenfolge des Index (key, pos)
    select '{"ganz":true,"liste":[' || coalesce(string_agg(z.kopf_t, ','), '') || ']'
      into v_t
      from (select k.kopf_t from public.dokumente_kopf_zeile k where k.key = p_key order by k.pos) z;
    return (v_t || v_kopf || '}')::json;
  end if;
  select coalesce(string_agg('{"id":' || to_json(z.id)::text || ',"pos":' || z.pos || ',"kopf":' || z.kopf_t || '}', ','), '')
    into v_neu
    from (select k.id, k.pos, k.kopf_t from public.dokumente_kopf_zeile k where k.key = p_key and k.seit > p_zug order by k.pos) z;
  select coalesce(string_agg(to_json(w.id)::text, ','), '') into v_weg
    from public.dokumente_kopf_weg w where w.key = p_key and w.seit > p_zug;
  select count(*) into v_anz from public.dokumente_kopf_zeile k where k.key = p_key;
  if v_weg <> '' or exists (select 1 from public.dokumente_kopf_zeile k where k.key = p_key and k.ord_seit > p_zug) then
    select ',"ids":[' || coalesce(string_agg(to_json(z.id)::text, ','), '') || ']' into v_ids
      from (select k.id from public.dokumente_kopf_zeile k where k.key = p_key order by k.pos) z;
  else
    v_ids := '';
  end if;
  return ('{"ganz":false,"neu":[' || v_neu || '],"weg":[' || v_weg || ']' || v_ids || ',"laenge":' || v_anz || v_kopf || '}')::json;
end;
$$;
comment on function public.dokumente_kopf_ausgabe(text, bigint, timestamptz, bigint, bigint) is
  'LOT B2 03.11.2026 : die Koepfe von state:dokumente ganz oder seit einem Zug (json, aus kopf_t), nur wenn der Stand je Fiche DIESE Version traegt ; unter app_state_lesbar.';
revoke all on function public.dokumente_kopf_ausgabe(text, bigint, timestamptz, bigint, bigint) from public, anon;
grant execute on function public.dokumente_kopf_ausgabe(text, bigint, timestamptz, bigint, bigint) to authenticated, service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.dokumente_koepfe_stand_seit(p_zug bigint default null)
returns json
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
declare
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_r       json;
  v_alt     jsonb;
begin
  -- la ligne sous la RLS de l'appelant ; octet_length ne détoaste pas
  select a.version, a.updated_at, octet_length(a.value) into v_version, v_am, v_laenge
    from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  v_r := public.dokumente_kopf_ausgabe('state:dokumente', v_version, v_am, v_laenge, p_zug);
  if v_r is not null then return v_r; end if;
  -- Stand nicht je Fiche / nicht frisch : die Antwort von heute, ganz, ohne Zug
  v_alt := public.dokumente_koepfe_stand_lesen();
  if v_alt is null then return null; end if;
  return (v_alt || jsonb_build_object('ganz', true, 'zug', null))::json;
end;
$$;
comment on function public.dokumente_koepfe_stand_seit(bigint) is
  'LOT B2 03.11.2026 : die Koepfe (liste, n, version, am wie dokumente_koepfe_stand_lesen) ganz, oder seit p_zug nur die geaenderten/entfernten Fiches ; zug = der Zug der Antwort (NULL : naechste Lesung ganz).';
revoke all on function public.dokumente_koepfe_stand_seit(bigint) from public, anon;
grant execute on function public.dokumente_koepfe_stand_seit(bigint) to authenticated, service_role;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.dokumente_kopf_liste(p_key text, p_version bigint, p_am timestamptz, p_laenge bigint, p_art text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when p_art = 'wahl' then coalesce((select jsonb_agg(z.wahl order by z.pos) from public.dokumente_kopf_zeile z where z.key = p_key), '[]'::jsonb)
              when not exists (select 1 from public.dokumente_kopf_zeile z where z.key = p_key and z.kopf_t is null)
                then ('[' || coalesce((select string_agg(z.kopf_t, ',')
                                         from (select k.kopf_t from public.dokumente_kopf_zeile k where k.key = p_key order by k.pos) z), '') || ']')::jsonb
              else coalesce((select jsonb_agg(z.kopf order by z.pos) from public.dokumente_kopf_zeile z where z.key = p_key), '[]'::jsonb) end
   where p_key = 'state:dokumente' and coalesce(public.app_state_lesbar(p_key), false)
     and exists (select 1 from public.dokumente_kopf_stand s
                  where s.key = p_key and s.gueltig and s.je_fiche and s.eindeutig is true
                    and s.version = p_version and s.am is not distinct from p_am and s.laenge = p_laenge)
$$;
revoke all on function public.dokumente_kopf_liste(text, bigint, timestamptz, bigint, text) from public, anon;
grant execute on function public.dokumente_kopf_liste(text, bigint, timestamptz, bigint, text) to authenticated, service_role;
