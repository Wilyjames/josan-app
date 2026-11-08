-- =============================================================================
-- LOT C · 03.11.2026 — DIE PARTS DES MITARBEITERS (Projektoren) : DIESELBE
-- SICHT, OHNE « JE EINTRAG ALLE ZELLEN ».
-- =============================================================================
-- BEFUND (Prod, 03.11., nur lesend, MA-Konto, Minimum von 3 Läufen) :
--  app_state_eigen_lesen app:stammdaten 79 ms, state:antraege 37 ms,
--  state:anwesen 32 ms, state:psaq 16 ms, state:ln 14 ms ; im Banc (16 volle
--  Wochen) bis 320 ms. Darin :
--  · app_state_ma_nahe_wochen 17 ms : der reguläre Ausdruck « "monday" … » läuft
--    ZWEIMAL über den ganzen Text jeder Planwoche (Prüfung, dann Wert).
--  · app_state_ma_wochen_zellen : app_state_ma_namensschluessel (regexp) je
--    belegter ZELLE (Tausende), obwohl es nur einige Dutzend Namen gibt.
--  · Die Projektoren prüfen JE EINTRAG « exists (… from z …) » über alle Zellen
--    (anwesen, psaq, ln) bzw. je Fiche über alle Kollegen mit dem regexp auf
--    BEIDEN Seiten (stammdaten, antraege) : Einträge × Zellen.
--  Prod = Staging = Repo für die ersetzten Funktionen (md5(prosrc), 03.11.) —
--  außer app_state_ma_projektion : Prod ohne, Staging/Repo mit « tankbeleg »
--  (20261103160000) ; beide Fassungen sind hier erkannt.
--
-- WAS (Signaturen, Rechte, Volatilität und SICHT unverändert) :
--  ① app_state_ma_montag_sicht(text) : derselbe erste Treffer von
--    '"monday"\s*:\s*"(\d{4}-\d{2}-\d{2})' — gesucht ab dem ersten '"monday"'
--    (früher kann kein Treffer beginnen), zuerst verankert in einem kurzen
--    Fenster, sonst der volle Ausdruck ab dort. app_state_ma_nahe_sicht(text) :
--    app_state_ma_nahe_wochen mit EINER Auswertung je Woche.
--  ② app_state_ma_schichten_sicht : die Zeilen von app_state_ma_wochen_zellen
--    (dieselbe Vielfachheit), deren Schicht (tag, bi, d) eine EIGENE Zelle trägt
--    — genau die, die die Projektoren lesen —, + nk = namensschluessel(name) je
--    verschiedenem Namen einmal. Zerlegt werden nur die Blöcke, deren Personen-
--    Text die id bzw. jedes Wort des Namens enthält (notwendig für eine eigene
--    Zelle ; nur für eine id ohne JSON-Escape und einen ASCII-Namen ohne " \,
--    sonst alle Blöcke wie vorher) ; die anderen bleiben als '{}' an ihrer Stelle.
--  ③ app_state_ma_stammdaten_sicht, app_state_ma_antraege_sicht,
--    app_state_ma_ln_sicht : derselbe Körper, die Kollegen / das Team / die
--    eigenen Schichten als Mengen (je Fiche ein Mengenvergleich statt
--    « exists … namensschluessel(k.name) = … » je Paar).
--  ④ app_state_ma_karte_sicht = app_state_ma_schicht_karte (anwesen, psaq) mit
--    den eigenen Zellen als Menge, die Schlüssel « tag_bi_d_pi » per
--    string_to_array statt '^(.*)_\d+_\d+_\d+$' (vier Ausdrücke je Eintrag) ;
--    app_state_ma_projektion ruft sie (nur dieser Name im Körper getauscht,
--    beide bekannten Fassungen).
--
--  Auch app_state_eigen_schreiben ruft app_state_ma_projektion (die Part, gegen
--  die eine Schreibung gemischt wird) : dieselbe Sicht → dieselben Urteile.
--
-- NICHT GEÄNDERT : app_state_ma_wochen_zellen, app_state_ma_nahe_wochen,
--  app_state_ma_schicht_karte (bleiben ; nur app_state_ma_projektion rief die
--  Karte), app_state_ma_plan_sicht, app_state_eigen_schreiben, Specs, Policies,
--  Tabellen, Auslöser, role_permissions.
-- WELTEN : jede Funktion nur ersetzt, wenn die Basis die bekannte Fassung
--  (md5 des Körpers) oder schon diese trägt — sonst Notice.
-- REJOUABLE : create or replace ; Wächter erkennen « LOT-C 03.11 ».
-- Beweis : src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js.
-- ROLLBACK :
--   -- app_state_ma_stammdaten_sicht aus 20261030150000_ext15_buero_personal_lohn.sql,
--   -- app_state_ma_antraege_sicht und app_state_ma_ln_sicht aus 20261029180600_r35_ma_nur_eigene_zeilen.sql,
--   -- app_state_ma_projektion aus 20261103160000_kraftstoff_lesematrix_luecken.sql (Prod : 20261029180700)
--   -- neu einspielen (create or replace, ihre Abschnitte), dann :
--   drop function if exists public.app_state_ma_karte_sicht(text, jsonb, text, text, text[]);
--   drop function if exists public.app_state_ma_schichten_sicht(text, text[], text, text);
--   drop function if exists public.app_state_ma_nahe_sicht(text);
--   drop function if exists public.app_state_ma_montag_sicht(text);
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_ma_montag_sicht(p text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  -- = substring(p from '"monday"\s*:\s*"(\d{4}-\d{2}-\d{2})') : der erste Treffer beginnt
  -- frühestens beim ersten '"monday"' ; beginnt er GENAU dort, sieht ihn das verankerte Fenster
  select case when p is null then null else (
    select coalesce(substring(substr(p, q.i, 96) from '^"monday"\s*:\s*"(\d{4}-\d{2}-\d{2})'),
                    substring(substr(p, q.i) from '"monday"\s*:\s*"(\d{4}-\d{2}-\d{2})'))
      from (select strpos(p, '"monday"') as i) q
     where q.i > 0) end
$$;
revoke all on function public.app_state_ma_montag_sicht(text) from public, anon, authenticated;

create or replace function public.app_state_ma_nahe_sicht(p_praefix text)
returns text[]
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  -- = app_state_ma_nahe_wochen(p_praefix), der Montag je Woche EINMAL gesucht
  select coalesce(array_agg(substr(s.key, length(coalesce(p_praefix, '') || 'plan:week:') + 1)), '{}')
    from public.app_state s
    cross join lateral (select public.app_state_ma_montag_sicht(s.value) as m offset 0) x
   where s.key like coalesce(p_praefix, '') || 'plan:week:%'
     and (case when x.m is null then false
               else x.m::date between current_date - 43 and current_date + 57 end);
$$;
revoke all on function public.app_state_ma_nahe_sicht(text) from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_ma_schichten_sicht(p_praefix text, p_tags text[], p_id text, p_name text)
returns table (tag text, montag date, bi int, d int, pi int, name text, maid text, funktion text, zweit text, nk text, eigen boolean)
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
#variable_conflict use_column
declare
  -- = die Zeilen von app_state_ma_wochen_zellen(p_praefix, p_tags, p_id, p_name) (dieselbe
  -- Vielfachheit), deren Schicht (tag, bi, d) eine EIGENE Zelle trägt — genau die, die die
  -- Projektoren lesen (eigene Zellen ; Kollegen derselben Schicht) —, + nk = namensschluessel(name),
  -- je verschiedenem Namen einmal gerechnet.
  -- Nur die Blöcke werden zerlegt, die eine eigene Zelle tragen KÖNNEN : eine eigene Zelle nennt
  -- die id (maid = btrim(…) = p_id) oder einen Namen mit nk = p_name — dann steht die id bzw.
  -- jedes Wort von p_name im Text der Personen des Blocks (klein geschrieben). Das gilt sicher nur
  -- für eine id ohne JSON-Escape und einen Namen aus druckbarem ASCII ohne " und \ ; sonst
  -- werden alle Blöcke zerlegt (wie vorher). Die anderen Blöcke bleiben als '{}' an ihrer
  -- Stelle (bi bleibt der Index).
  v_id_ok   boolean := p_id is not null and p_id !~ '["\\[:cntrl:]]';
  v_name_ok boolean := p_name is not null and p_name ~ '^[ -~]+$' and p_name !~ '["\\]';
  v_alle    boolean := (p_id is not null and not v_id_ok) or (p_name is not null and not v_name_ok);
  v_worte   text[] := case when v_name_ok then array(select w from unnest(string_to_array(p_name, ' ')) w where w <> '') end;
begin
  return query
  with roh as materialized (
         select t, public.app_state_ma_json(s.value) as j
           from unnest(coalesce(p_tags, '{}'::text[])) t
           join public.app_state s on s.key = coalesce(p_praefix, '') || 'plan:week:' || t),
       w as materialized (
         select roh.t,
                (case when (roh.j ->> 'monday') ~ '^\d{4}-\d{2}-\d{2}T'
                      then ((roh.j ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date end) as montag,
                case when v_alle or jsonb_typeof(roh.j -> 'blocks') is distinct from 'array' then roh.j
                     else jsonb_build_object('blocks', (
                       select coalesce(jsonb_agg(case
                                when jsonb_typeof(b.blk -> 'p') = 'array'
                                     and ((v_id_ok and strpos((b.blk -> 'p')::text, p_id) > 0)
                                          or (v_name_ok and cardinality(v_worte) > 0
                                              and not exists (select 1 from unnest(v_worte) x(wort)
                                                               where strpos(lower((b.blk -> 'p')::text), x.wort) = 0)))
                                then jsonb_build_object('p', b.blk -> 'p') else '{}'::jsonb end order by b.nr), '[]'::jsonb)
                         from jsonb_array_elements(roh.j -> 'blocks') with ordinality b(blk, nr))) end as j
           from roh),
       z as materialized (
         select w.t, w.montag, c.bi, c.d, c.pi, c.name, c.maid, c.funktion, c.zweit
           from w cross join lateral public.app_state_ma_woche_zellen(w.j) c),
       n as materialized (
         select x.name, public.app_state_ma_namensschluessel(x.name) as nk from (select distinct z.name from z) x),
       ze as materialized (
         select z.t, z.montag, z.bi, z.d, z.pi, z.name, z.maid, z.funktion, z.zweit, n.nk,
                ((p_id is not null and z.maid = p_id) or (p_name is not null and n.nk = p_name)) as eigen
           from z left join n on n.name = z.name),
       slot as materialized (select distinct ze.t, ze.bi, ze.d from ze where ze.eigen)
  select ze.t, ze.montag, ze.bi, ze.d, ze.pi, ze.name, ze.maid, ze.funktion, ze.zweit, ze.nk, ze.eigen
    from ze join slot on slot.t = ze.t and slot.bi = ze.bi and slot.d = ze.d;
end;
$$;
revoke all on function public.app_state_ma_schichten_sicht(text, text[], text, text) from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
do $do$
declare
  v_src text := coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_ma_stammdaten_sicht(text, jsonb, text, text)')), '');
begin
  if not (md5(v_src) = 'c40d1f31dc82d8e78bf09c051d3c2dbd' or position('LOT-C 03.11' in v_src) > 0) then
    raise notice 'LOT-C 03.11 : app_state_ma_stammdaten_sicht unveraendert (diese Welt traegt nicht die Prod-Fassung)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_ma_stammdaten_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  k_ids   text[];
  k_namen text[];
begin
  -- LOT-C 03.11 : dieselbe Sicht (20261030150000) ; die Kollegen EINMAL als Mengen (ids, Namensschlüssel)
  if jsonb_typeof(p_wert) is distinct from 'object' or jsonb_typeof(p_wert -> 'mitarbeiter') is distinct from 'array' then
    return p_wert;
  end if;
  with z as materialized (select * from public.app_state_ma_schichten_sicht(p_praefix, public.app_state_ma_nahe_sicht(p_praefix), p_id, p_name)),
       schicht as materialized (select distinct m.tag, m.bi, m.d from z m where m.eigen),
       kollegen as materialized (select k.maid, k.nk from z k join schicht s on s.tag = k.tag and s.bi = k.bi and s.d = k.d where not k.eigen)
  select coalesce(array_agg(distinct kollegen.maid) filter (where kollegen.maid is not null), '{}'),
         coalesce(array_agg(distinct kollegen.nk) filter (where kollegen.nk is not null), '{}')
    into k_ids, k_namen
    from kollegen;
  return p_wert || jsonb_build_object('mitarbeiter', coalesce((
    select jsonb_agg(case
             when jsonb_typeof(m.e) <> 'object' then null
             when (p_id is not null and m.id = p_id) or (p_name is not null and m.nk = p_name)
             then m.e
             when m.id = any(k_ids) or m.nk = any(k_namen)
             then public.app_state_ma_nur(m.e, array['id', 'name', 'tel', 'funktionen'])
             else public.app_state_ma_nur(m.e, array['id', 'name']) end order by m.n)
      from (select x.e, x.n, btrim(coalesce(x.e ->> 'id', '')) as id, public.app_state_ma_namensschluessel(x.e ->> 'name') as nk
              from jsonb_array_elements(p_wert -> 'mitarbeiter') with ordinality x(e, n) offset 0) m
      -- EXT-15 : eine FREMDE Büro-Fiche erreicht das MA-Konto nie — außer als
      -- Kollege einer eigenen Schicht (ein bestehender Einsatz bleibt sichtbar).
     where not coalesce(jsonb_typeof(m.e) = 'object' and coalesce(m.e ->> 'einsatzbereich', '') = 'buero'
                and not ((p_id is not null and m.id = p_id) or (p_name is not null and m.nk = p_name))
                and not (m.id = any(k_ids) or m.nk = any(k_namen)), false)),
      '[]'::jsonb));
end;
$$
$fn$;
end
$do$;

do $do$
declare
  v_src text := coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_ma_antraege_sicht(text, jsonb, text, text)')), '');
begin
  if not (md5(v_src) = 'f6ea0a9278718686c7b2bc75baa666b2' or position('LOT-C 03.11' in v_src) > 0) then
    raise notice 'LOT-C 03.11 : app_state_ma_antraege_sicht unveraendert (diese Welt traegt nicht die Prod-Fassung)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_ma_antraege_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  -- LOT-C 03.11 : dieselbe Sicht (20261029180600) ; das Team mit dem Namensschlüssel je Name einmal
  if jsonb_typeof(p_wert) is distinct from 'array' then return p_wert; end if;
  return coalesce((
    with z as materialized (select * from public.app_state_ma_schichten_sicht(p_praefix, public.app_state_ma_nahe_sicht(p_praefix), p_id, p_name)),
         sakra as materialized (select distinct tag, montag, bi, d from z
                    where eigen and montag is not null
                      and (public.app_state_ma_ist_sakra(funktion) or public.app_state_ma_ist_sakra(zweit))),
         team as materialized (select z.maid, z.nk, s.montag + s.d as datum
                    from z join sakra s on s.tag = z.tag and s.bi = z.bi and s.d = z.d where not z.eigen)
    select jsonb_agg(x.v order by x.n)
      from (select a.n,
                   case when (p_id is not null and btrim(coalesce(a.e ->> 'maId', '')) = p_id)
                          or (btrim(coalesce(a.e ->> 'maId', '')) = '' and p_name is not null
                              and a.nk = p_name)
                        then a.e
                        when exists (select 1 from team t
                                      where ((t.maid is not null and t.maid = btrim(coalesce(a.e ->> 'maId', '')))
                                             or t.nk = a.nk)
                                        and (a.e ->> 'von') ~ '^\d{4}-\d{2}-\d{2}'
                                        and t.datum between left(a.e ->> 'von', 10)::date
                                                        and (case when (a.e ->> 'bis') ~ '^\d{4}-\d{2}-\d{2}'
                                                                  then left(a.e ->> 'bis', 10) else left(a.e ->> 'von', 10) end)::date)
                        then public.app_state_ma_nur(a.e, array['id', 'name', 'maId', 'von', 'bis', 'status'])
                             || jsonb_build_object('typ', 'abwesend')
                   end as v
              from (select y.e, y.n, public.app_state_ma_namensschluessel(y.e ->> 'name') as nk
                      from jsonb_array_elements(p_wert) with ordinality y(e, n) offset 0) a
             where jsonb_typeof(a.e) = 'object') x
     where x.v is not null), '[]'::jsonb);
end;
$$
$fn$;
end
$do$;

do $do$
declare
  v_src text := coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_ma_ln_sicht(text, jsonb, text, text)')), '');
begin
  if not (md5(v_src) = 'b54a0400ce99ef39341a2a2409e16a5e' or position('LOT-C 03.11' in v_src) > 0) then
    raise notice 'LOT-C 03.11 : app_state_ma_ln_sicht unveraendert (diese Welt traegt nicht die Prod-Fassung)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_ma_ln_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_tags text[];
begin
  -- LOT-C 03.11 : dieselbe Sicht (20261029180600) ; die eigenen Schichten EINMAL als Menge
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  v_tags := array(select distinct split_part(k, '|', 1) from jsonb_object_keys(p_wert) k where k ~ '^[^|]+\|\d+\|\d+$');
  return coalesce((
    with s as materialized (select distinct z.tag, z.bi, z.d from public.app_state_ma_schichten_sicht(p_praefix, v_tags, p_id, p_name) z where z.eigen),
         e as materialized (select x.k, x.v from jsonb_each(p_wert) x(k, v) where x.k ~ '^[^|]+\|\d+\|\d+$')
    select jsonb_object_agg(e.k, e.v)
      from e
     where exists (select 1 from s where s.tag = split_part(e.k, '|', 1)
                                     and s.bi = split_part(e.k, '|', 2)::int and s.d = split_part(e.k, '|', 3)::int)), '{}'::jsonb);
end;
$$
$fn$;
end
$do$;

-- ④ ---------------------------------------------------------------------------
create or replace function public.app_state_ma_karte_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text, p_sakra_felder text[])
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_tags text[];
begin
  -- LOT-C 03.11 : = app_state_ma_schicht_karte (20261029180600) ; eigene Zellen und eigene
  -- Sakra-Schichten EINMAL als Mengen, je Eintrag ein Nachschlagen statt « exists über alle Zellen »
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  -- Schlüssel « <tag>_<bi>_<d>_<pi> » : wie '^(.*)_\d+_\d+_\d+$' (die letzten drei Teile Ziffern,
  -- tag = alles davor), ohne den zurücksetzenden Ausdruck über den ganzen Schlüssel
  v_tags := array(select distinct array_to_string(p[1:cardinality(p) - 3], '_')
                    from (select string_to_array(k, '_') as p from jsonb_object_keys(p_wert) k) t
                   where cardinality(p) >= 4 and p[cardinality(p)] ~ '^\d+$' and p[cardinality(p) - 1] ~ '^\d+$'
                     and p[cardinality(p) - 2] ~ '^\d+$');
  return coalesce((
    with z as materialized (select * from public.app_state_ma_schichten_sicht(p_praefix, v_tags, p_id, p_name) where eigen),
         zelle as materialized (select distinct tag, bi, d, pi from z),
         sakra as materialized (select distinct tag, bi, d from z
                                 where public.app_state_ma_ist_sakra(funktion) or public.app_state_ma_ist_sakra(zweit)),
         teile as materialized (select e.k, e.v, string_to_array(e.k, '_') as p from jsonb_each(p_wert) e(k, v)),
         eintrag as materialized (
           select t.k, t.v,
                  array_to_string(t.p[1:cardinality(t.p) - 3], '_') as tag,
                  t.p[cardinality(t.p) - 2]::int as bi,
                  t.p[cardinality(t.p) - 1]::int as d,
                  t.p[cardinality(t.p)]::int as pi
             from teile t
            where cardinality(t.p) >= 4 and t.p[cardinality(t.p)] ~ '^\d+$' and t.p[cardinality(t.p) - 1] ~ '^\d+$'
              and t.p[cardinality(t.p) - 2] ~ '^\d+$')
    select jsonb_object_agg(x.k, x.v)
      from (select e.k,
                   case when exists (select 1 from zelle c where c.tag = e.tag and c.bi = e.bi and c.d = e.d and c.pi = e.pi)
                        then e.v
                        when p_sakra_felder is not null
                             and exists (select 1 from sakra s where s.tag = e.tag and s.bi = e.bi and s.d = e.d)
                        then public.app_state_ma_nur(e.v, p_sakra_felder)
                   end as v
              from eintrag e) x
     where x.v is not null), '{}'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_karte_sicht(text, jsonb, text, text, text[]) from public, anon, authenticated;

do $do$
declare
  v_def text := pg_get_functiondef(to_regprocedure('public.app_state_ma_projektion(text, text, jsonb)'));
  v_src text := coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_ma_projektion(text, text, jsonb)')), '');
begin
  if position('public.app_state_ma_karte_sicht(' in v_src) > 0 then
    return;   -- schon getauscht
  end if;
  if md5(v_src) not in ('c38a4a52d7c7aabb941a64a8710a1c04', '676c34e4038ff4d175c21ceb88057864') then
    raise notice 'LOT-C 03.11 : app_state_ma_projektion unveraendert (unbekannte Fassung)';
    return;
  end if;
  -- nur der Name des Projektors für anwesen / psaq ; alles andere wörtlich
  execute replace(v_def, 'public.app_state_ma_schicht_karte(', 'public.app_state_ma_karte_sicht(');
end
$do$;
