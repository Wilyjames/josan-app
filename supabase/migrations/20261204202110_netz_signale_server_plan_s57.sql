-- =============================================================================
-- 20261204202110 · M10 LOT T15-bis (04.12.2026, décision M10 59, découpage D14) — S57 « Fahrzeug benötigt » LU AU SERVEUR.
-- =============================================================================
-- La règle du navigateur : fuhrpark/planBedarf.js#fahrzeugBedarf, appelée par hooks/useC2Quellen.js sur la semaine
--  du jour de Berlin et la suivante (bedarfWochen), puis lib/c2Quellen.js#fahrzeugBedarfQuelle (les besoins OUVERTS).
--  UN besoin = (lundi, Mitarbeiter) : les jours où sa case « Auto » est cochée au plan. Ouvert dès qu'un motif tient :
--  kein_fahrzeug, fahrzeug_gesperrt, tuev, fuehrerschein, plaetze, unbekannt.
--
-- CE QUE POSE CETTE MIGRATION :
--  ① des aides PURES neuves (IMMUTABLE, service_role seul) :
--     · netz_plan_js_index(jsonb, int)  : x[i] de JavaScript (tableau, chaîne, objet) ;
--     · netz_plan_js_len(jsonb)         : x.length (tableau, chaîne ; sinon NULL = undefined) ;
--     · netz_plan_js_cleanj(jsonb)      : clean(x) de lib/format.js sur une valeur relue (null / absent → « ») ;
--     · netz_plan_js_gleich(jsonb, jsonb) : a === b (NULL SQL = undefined ; objet / tableau : jamais égaux) ;
--     · netz_plan_js_zahl(jsonb)        : +x de JavaScript (NaN compris) ;
--     · netz_plan_berlin_tag(jsonb)     : berlinTag(x) de lib/dates.js pour une valeur relue (« » si illisible) ;
--     · netz_plan_dtag(jsonb)           : dtag(x) de fuhrpark/logic.js ;
--     · netz_plan_kz_schluessel(text)   : la clé de tri de fahrzeugeSortiert (localeCompare « de », numeric) ;
--     · netz_plan_fahrzeug_bedarf(jsonb, text[], jsonb, jsonb) : fahrzeugBedarf SANS le Stamm (décision M40 D19, décision
--       M10 105 : aucune lecture du Stamm sans la liste de colonnes non-paie de M3) → [{ montag, maId, von, bis, motive }]
--       pour les besoins dont la case du plan porte un maId ; le motif « unbekannt » n'est pas jugé au serveur ;
--  ② netz_plan_wochen_lesen(date[]) (STABLE, service_role seul) : les semaines de ces lundis, chacune telle que
--     plan_woche_lesen la rend (kopf + blocs dans l'ordre de block_index, avec d, p, m) ;
--  ③ netz_plan_s57_fakten(date) (STABLE, SECURITY DEFINER) : les faits `plan:fahrzeug_bedarf`, objet `<maId>.<AAAAMMJJ>`
--     (le lundi de la semaine du besoin) ; un objet hors ^[A-Za-z0-9_.-]{1,71}$ n'est pas rendu ;
--  ④ netz_plan_server_fakten(date) (20261204202100) : son corps EN VIGUEUR à l'octet + UNE ligne marquée « lot T15-bis (S57) ».
--     Le groupe « plan » n'est pas touché : il n'appelle netz_plan_server_fakten que clé netz:signale_server_plan_1204 AN.
--     Clé absente : rien de cette migration ne s'exécute (AUS = hier à l'octet).
-- LECTURE SEULE : plan_wochen, plan_bloecke, schichten, schicht_zeilen (cases 1 à 5 de la ligne : gemeldet, abgerechnet,
--  Auto, maId, abMaId — le nom ne sert qu'à savoir si la case est occupée, il n'est jamais rendu), app_state
--  'state:fuhrpark' (fahrzeuge, zuordnungen, fuehrerscheine), 'state:verwaltung' (maDokumente du type permis).
--  LE STAMM (app:stammdaten) N'EST PAS LU (D19) : écarts écrits et prouvés par le banc (fiche, rapport). 0 écriture, 0 DELETE.
-- INVERSE : supabase/rollback/20261204202110_netz_signale_server_plan_s57_inverse.sql (55000 sous la clé AN).
-- Bancs : src/__tests__/m10-t15bis/t15bis-s57-pglite.test.js
-- =============================================================================
do $t15bis_s57$
begin
  if to_regprocedure('public.netz_plan_server_fakten(date)') is null or to_regprocedure('public.netz_plan_js_text(jsonb)') is null
     or to_regprocedure('public.netz_plan_js_clean(text)') is null or to_regprocedure('public.netz_plan_js_wahr(jsonb)') is null
     or to_regclass('public.schicht_zeilen') is null or to_regclass('public.app_state') is null then
    raise exception '20261204202110 : netz_plan_server_fakten / netz_plan_js_* (20261204202100) / schicht_zeilen / app_state does not exist' using errcode = '42883';
  end if;
end
$t15bis_s57$;

-- ① les aides pures -------------------------------------------------------------------------------------------------
create or replace function public.netz_plan_js_index(p jsonb, i int)
returns jsonb language sql immutable set search_path = '' as $$
  select case jsonb_typeof(p)
              when 'array' then p -> i
              when 'string' then case when i >= 0 and i < length(p #>> '{}') then to_jsonb(substr(p #>> '{}', i + 1, 1)) end
              when 'object' then p -> i::text
         end;
$$;

create or replace function public.netz_plan_js_len(p jsonb)
returns int language sql immutable set search_path = '' as $$
  select case jsonb_typeof(p) when 'array' then jsonb_array_length(p) when 'string' then length(p #>> '{}') end;
$$;

create or replace function public.netz_plan_js_cleanj(p jsonb)
returns text language sql immutable set search_path = '' as $$
  select public.netz_plan_js_clean(case when p is null or jsonb_typeof(p) = 'null' then '' else public.netz_plan_js_text(p) end);
$$;

create or replace function public.netz_plan_js_gleich(a jsonb, b jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select case when a is null or b is null then a is null and b is null
              when jsonb_typeof(a) in ('object', 'array') or jsonb_typeof(b) in ('object', 'array') then false
              else a = b end;
$$;

-- +x : nombre ; chaîne (espaces de JavaScript retirés, littéral décimal, Infinity, 0x / 0o / 0b) ; booléen ; null → 0 ;
--  tableau → +String(x) ; objet / absent → NaN
create or replace function public.netz_plan_js_zahl(p jsonb)
returns double precision language plpgsql immutable set search_path = '' as $$
declare s text;
begin
  if p is null then return 'NaN'::float8; end if;
  case jsonb_typeof(p)
    when 'number' then return (p #>> '{}')::float8;
    when 'boolean' then return case when (p #>> '{}')::boolean then 1 else 0 end;
    when 'null' then return 0;
    when 'object' then return 'NaN'::float8;
    when 'array' then s := public.netz_plan_js_text(p);
    else s := p #>> '{}';
  end case;
  s := public.netz_plan_js_trim(s);
  if s = '' then return 0; end if;
  if s ~ '^[+-]?([0-9]+\.?[0-9]*|\.[0-9]+)([eE][+-]?[0-9]+)?$' then return s::float8; end if;
  if s ~ '^[+]?Infinity$' then return 'Infinity'::float8; end if;
  if s = '-Infinity' then return '-Infinity'::float8; end if;
  if s ~ '^0[xX][0-9a-fA-F]+$' then return ('x' || lpad(substr(s, 3), 16, '0'))::bit(64)::bigint::float8; end if;
  if s ~ '^0[oO][0-7]+$' then
    return (select sum(substr(s, 3 + k, 1)::int * power(8::float8, length(s) - 3 - k)) from generate_series(0, length(s) - 3) k);
  end if;
  if s ~ '^0[bB][01]+$' then
    return (select sum(substr(s, 3 + k, 1)::int * power(2::float8, length(s) - 3 - k)) from generate_series(0, length(s) - 3) k);
  end if;
  return 'NaN'::float8;
exception when others then
  return 'NaN'::float8;
end $$;

-- berlinTag(x) : seule une CHAÎNE se lit (revDate → new Date(x), formes ISO de V8) : mois 01–12, jour 01–31 REPORTÉ sur le mois
--  suivant (« 2026-02-30 » = 2 mars), heure 00–24 (24 seulement à 00:00:00.000), minutes et secondes 00–59, fraction tronquée
--  à la milliseconde, fuseau Z ou ±hh:mm (hh 00–23). Date nue = minuit UTC (ce jour à Berlin) ; instant avec fuseau → son
--  jour de Berlin ; heure murale sans fuseau → lue comme l'heure de Berlin (le navigateur de la maison). Tout le reste → « »
--  (écart écrit : l'analyseur permissif de V8 lit encore d'autres formes, et le navigateur UTC lit l'heure murale en UTC).
create or replace function public.netz_plan_berlin_tag(p jsonb)
returns text language plpgsql immutable set search_path = '' as $$
declare s text; m text[]; t timestamp; h int; mi int; se int; fr text;
begin
  if p is null or jsonb_typeof(p) <> 'string' then return ''; end if;
  s := p #>> '{}';
  m := regexp_match(s, '^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|([+-])(\d{2}):(\d{2}))?)?$');
  if m is null or m[2]::int not between 1 and 12 or m[3]::int not between 1 and 31 or m[1]::int < 1 then return ''; end if;
  t := (make_date(m[1]::int, m[2]::int, 1) + (m[3]::int - 1))::timestamp;
  if m[4] is null then return to_char(t, 'YYYY-MM-DD'); end if;
  h := m[4]::int; mi := m[5]::int; se := coalesce(m[6], '0')::int; fr := rpad(left(coalesce(m[7], ''), 3), 3, '0');
  if mi > 59 or se > 59 or h > 24 or (h = 24 and (mi > 0 or se > 0 or fr <> '000')) then return ''; end if;
  t := t + make_interval(hours => h, mins => mi, secs => se + fr::int / 1000.0);
  if m[8] is null then return to_char(t, 'YYYY-MM-DD'); end if;   -- heure murale : celle de Berlin
  if m[8] <> 'Z' then
    if m[10]::int > 23 or m[11]::int > 59 then return ''; end if;
    t := t - (case when m[9] = '-' then -1 else 1 end) * make_interval(hours => m[10]::int, mins => m[11]::int);
  end if;
  return to_char(((t at time zone 'UTC') at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD');
exception when others then
  return '';
end $$;

-- dtag(x) : x faux → NULL ; AAAA-MM-JJ → tel quel ; sinon berlinTag(x) || String(x).slice(0, 10)
create or replace function public.netz_plan_dtag(p jsonb)
returns text language sql immutable set search_path = '' as $$
  select case when not public.netz_plan_js_wahr(p) then null
              when public.netz_plan_js_text(p) ~ '^\d{4}-\d{2}-\d{2}$' then public.netz_plan_js_text(p)
              else coalesce(nullif(public.netz_plan_berlin_tag(p), ''), left(public.netz_plan_js_text(p), 10)) end;
$$;

-- la clé de tri de kennzeichenNorm(a).localeCompare(kennzeichenNorm(b), "de", { numeric: true }) pour les plaques
--  [A-Z0-9 -] : espace < tiret < chiffres (par VALEUR) < lettres ; un préfixe passe avant (écart écrit hors de cet alphabet)
create or replace function public.netz_plan_kz_schluessel(p text)
returns text language plpgsql immutable set search_path = '' as $$
declare r text := ''; t text[]; z text;
begin
  for t in select regexp_matches(coalesce(p, ''), '([0-9]+)|(.)', 'g') loop
    if t[1] is not null then
      z := coalesce(nullif(ltrim(t[1], '0'), ''), '0');
      r := r || chr(3) || lpad(length(z)::text, 4, '0') || z;
    elsif t[2] ~ '^\s$' then r := r || chr(1);
    elsif t[2] = '-' then r := r || chr(2);
    else r := r || chr(4) || t[2];
    end if;
  end loop;
  return r;
end $$;

-- LE CŒUR : fahrzeugBedarf({ data: { weeks }, montage, mitarbeiter, fahrzeuge: fahrzeugeSortiert(…), zuordnungen,
--  fuehrerscheine: fuehrerscheineSicht(fp.fuehrerscheine, verwaltung) }) SANS le Stamm : la personne est celle que la case
--  nomme par son maId (effektiveZelle) ; une case sans maId compte dans la taille du groupe mais ne fait pas de besoin.
--  Égal au navigateur quand chaque maId des cases « Auto » est au Stamm et que chaque case « Auto » occupée porte un maId
--  (banc ③) ; sinon le navigateur retrouve la personne par le nom ou ajoute « unbekannt » (écarts écrits, banc ③b).
--  p_wochen : [{ montag: 'AAAA-MM-JJ', woche: <semaine compacte de plan_woche_lesen> }] dans l'ordre de data.weeks ;
--  p_montage : les lundis demandés ; p_fp : state:fuhrpark ; p_v : state:verwaltung.
--  Rend [{ montag, maId, von, bis, motive }] pour CHAQUE besoin (couvert : motive = []), motifs dans l'ordre de BEDARF_MOTIVE.
create or replace function public.netz_plan_fahrzeug_bedarf(p_wochen jsonb, p_montage text[], p_fp jsonb, p_v jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  with fp as (   -- norm(state:fuhrpark) : un tableau nu = les véhicules
    select case when jsonb_typeof(p_fp) = 'array' then jsonb_build_object('fahrzeuge', p_fp)
                when jsonb_typeof(p_fp) = 'object' then p_fp else '{}'::jsonb end s
  ), fz as (   -- fahrzeugeSortiert : stillgelegt à la fin, puis la plaque (numeric), tri stable
    select f.v, row_number() over (order by (f.v -> 'status' = '"stillgelegt"'::jsonb) is true,
                                            public.netz_plan_kz_schluessel(upper(public.netz_plan_js_cleanj(f.v -> 'kennzeichen'))) collate "C", f.o) r
      from fp, jsonb_array_elements(case when jsonb_typeof(fp.s -> 'fahrzeuge') = 'array' then fp.s -> 'fahrzeuge' else '[]'::jsonb end) with ordinality f(v, o)
     where jsonb_typeof(f.v) = 'object'
  ), zu as (
    select z.v, z.o, public.netz_plan_dtag(z.v -> 'von') von, public.netz_plan_dtag(z.v -> 'bis') bis
      from fp, jsonb_array_elements(case when jsonb_typeof(fp.s -> 'zuordnungen') = 'array' then fp.s -> 'zuordnungen' else '[]'::jsonb end) with ordinality z(v, o)
     where jsonb_typeof(z.v) = 'object'
  ), w as (
    select x.v ->> 'montag' montag, x.v -> 'woche' woche, x.o wo
      from jsonb_array_elements(case when jsonb_typeof(p_wochen) = 'array' then p_wochen else '[]'::jsonb end) with ordinality x(v, o)
     where jsonb_typeof(x.v -> 'woche') = 'object' and (x.v ->> 'montag') = any (p_montage)
  ), bl as (
    select w.montag, w.wo, (b.o - 1)::int bi, b.v blk,
           case when jsonb_typeof(b.v -> 't') = 'array' then b.v -> 't' else '[]'::jsonb end t
      from w, jsonb_array_elements(case when jsonb_typeof(w.woche -> 'blocks') = 'array' then w.woche -> 'blocks' else '[]'::jsonb end) with ordinality b(v, o)
     where jsonb_typeof(b.v) = 'object'
  ), tg as (   -- weekEinsaetze : le jour compte s'il est planifié (tagGeplant) ou s'il porte un titre
    select bl.montag, bl.wo, bl.bi, d.d, bl.blk,
           coalesce((select t.v from jsonb_array_elements(bl.t) with ordinality t(v, o) where public.netz_plan_js_wahr(t.v) order by t.o limit 1), '"—"'::jsonb) erster,
           bl.t -> d.d titel, a.a
      from bl cross join generate_series(0, 6) d(d)
      cross join lateral (select case when jsonb_typeof(bl.blk -> 'd') = 'array' then bl.blk -> 'd' -> d.d end a) a
  ), tg2 as (
    select tg.*,
           case when public.netz_plan_js_wahr(tg.titel) then tg.titel else tg.erster end baustelle
      from tg
     where public.netz_plan_js_wahr(tg.titel)
        or (public.netz_plan_js_wahr(tg.a)
            and (public.netz_plan_js_wahr(public.netz_plan_js_index(tg.a, 0)) or public.netz_plan_js_wahr(public.netz_plan_js_index(tg.a, 1))
                 or public.netz_plan_js_wahr(public.netz_plan_js_index(tg.a, 2))
                 or (jsonb_typeof(public.netz_plan_js_index(tg.a, 15)) in ('object', 'array')
                     and coalesce(public.netz_plan_js_index(tg.a, 15) -> 'geplant' in ('true'::jsonb, '1'::jsonb, '"1"'::jsonb, '"x"'::jsonb, '"X"'::jsonb)
                                  or (jsonb_typeof(public.netz_plan_js_index(tg.a, 15) -> 'geplant') = 'number'
                                      and (public.netz_plan_js_index(tg.a, 15) ->> 'geplant')::numeric = 1), false))))
  ), zelle as (   -- la case de la personne pi ce jour-là (unpackWeek), puis effektiveZelle
    select tg2.montag, tg2.wo, tg2.bi, tg2.d, (r.o - 1)::int pi, tg2.baustelle, r.v -> tg2.d x
      from tg2, jsonb_array_elements(case when jsonb_typeof(tg2.blk -> 'p') = 'array' then tg2.blk -> 'p' else '[]'::jsonb end) with ordinality r(v, o)
     where jsonb_typeof(r.v) = 'array' and tg2.d < jsonb_array_length(r.v)
  ), feld as (
    select z.*,
           case when public.netz_plan_js_wahr(z.x) and public.netz_plan_js_wahr(public.netz_plan_js_index(z.x, 1)) then public.netz_plan_js_index(z.x, 1) else '""'::jsonb end gm,
           case when public.netz_plan_js_wahr(z.x) and public.netz_plan_js_wahr(public.netz_plan_js_index(z.x, 2)) then public.netz_plan_js_index(z.x, 2) else '""'::jsonb end ab,
           case when public.netz_plan_js_wahr(z.x) and public.netz_plan_js_wahr(public.netz_plan_js_index(z.x, 3)) then public.netz_plan_js_index(z.x, 3) else '""'::jsonb end auto,
           case when public.netz_plan_js_wahr(z.x) and coalesce(public.netz_plan_js_len(z.x) > 4, false) and public.netz_plan_js_wahr(public.netz_plan_js_index(z.x, 4))
                then public.netz_plan_js_index(z.x, 4) end ma,
           case when public.netz_plan_js_wahr(z.x) and coalesce(public.netz_plan_js_len(z.x) > 4, false) and public.netz_plan_js_wahr(public.netz_plan_js_index(z.x, 5))
                then public.netz_plan_js_index(z.x, 5) end abma
      from zelle z
  ), einsatz as (
    select f.montag, f.wo, f.bi, f.d, f.pi,
           to_char(f.montag::date + f.d, 'YYYY-MM-DD') datum,
           lower(public.netz_plan_js_cleanj(f.baustelle)) bkey,
           public.netz_plan_js_cleanj(f.auto) in ('x', 'X', '1', 'ja', 'JA', 'Ja', '✓') auto,
           case when public.netz_plan_js_cleanj(f.ab) <> '' then public.netz_plan_js_cleanj(f.ab) else public.netz_plan_js_cleanj(f.gm) end name,
           case when public.netz_plan_js_cleanj(f.ab) <> '' then public.netz_plan_js_cleanj(f.abma) else public.netz_plan_js_cleanj(f.ma) end maid
      from feld f
  ), gruppe as (   -- autoZeilen : la taille du groupe (même jour, même Baustelle) et ses Autos
    select e.datum, e.bkey, count(*)::int personen, count(*) filter (where e.auto)::int autos from einsatz e where e.name <> '' group by e.datum, e.bkey
  ), az as (
    select e.*, ceil(g.personen::numeric / greatest(1, g.autos))::int plaetze,
           row_number() over (order by e.wo, e.bi, e.d, e.pi) ord
      from einsatz e join gruppe g on g.datum = e.datum and g.bkey = e.bkey
     where e.name <> '' and e.auto
  ), zeile2 as (   -- sans le Stamm : la personne = le maId de la case ; une case sans maId ne fait pas de besoin
    select az.*, az.maid mid, az.montag || '|' || az.maid k from az where az.maid <> ''
  ), kopf as (
    select distinct on (z.k) z.k, z.montag, z.mid, true bekannt from zeile2 z order by z.k, z.ord
  ), tag as (   -- fahrzeugDesMa jour par jour
    select z.k, z.datum, z.plaetze, v.v voll
      from zeile2 z
      join kopf k on k.k = z.k
      left join lateral (
        select fid.fid, roh.v roh from (
          select (select zz.v -> 'fahrzeugId' from zu zz
                   where k.mid <> '' and public.netz_plan_js_gleich(zz.v -> 'mitarbeiterId', to_jsonb(k.mid))
                     and zz.von is not null and zz.von <= z.datum collate "C" and (not public.netz_plan_js_wahr(zz.v -> 'bis') or z.datum <= zz.bis collate "C")
                   order by public.netz_plan_js_text(zz.v -> 'von') collate "C" desc, zz.o limit 1) fid
        ) fid
        left join lateral (
          select f.v from fz f
           where k.mid <> '' and not public.netz_plan_js_wahr(fid.fid)
             and public.netz_plan_js_gleich(f.v -> 'mitarbeiterId', to_jsonb(k.mid))
             and not (public.netz_plan_js_wahr(f.v -> 'id') and exists (
                   select 1 from zu zz where public.netz_plan_js_gleich(zz.v -> 'fahrzeugId', f.v -> 'id')
                      and zz.von is not null and zz.von <= z.datum collate "C" and (not public.netz_plan_js_wahr(zz.v -> 'bis') or z.datum <= zz.bis collate "C")))
           order by f.r limit 1
        ) roh on true
      ) x on true
      left join lateral (
        select f.v from fz f
         where k.mid <> ''
           and ((public.netz_plan_js_wahr(x.fid) and public.netz_plan_js_gleich(f.v -> 'id', x.fid))
                or (not public.netz_plan_js_wahr(x.fid) and x.roh is not null and public.netz_plan_js_gleich(f.v -> 'id', x.roh -> 'id')))
         order by f.r limit 1
      ) v on true
  ), fs as (   -- fuehrerscheineSicht : la pièce du permis (state:verwaltung) d'abord, l'ancienne fiche en repli
    select k.k, k.mid,
           coalesce((select jsonb_build_object('nummer', case when jsonb_typeof(d.v -> 'fuehrerschein') in ('object', 'array')
                                                                    and public.netz_plan_js_wahr(d.v -> 'fuehrerschein' -> 'nummer')
                                                               then d.v -> 'fuehrerschein' -> 'nummer' else 'null'::jsonb end,
                                               'gueltigBis', case when jsonb_typeof(coalesce(d.v -> 'ablaufAm', 'null'::jsonb)) <> 'null'
                                                                       and public.netz_plan_js_trim(public.netz_plan_js_text(d.v -> 'ablaufAm')) ~ '^\d{4}-\d{2}-\d{2}'
                                                                  then to_jsonb(left(public.netz_plan_js_trim(public.netz_plan_js_text(d.v -> 'ablaufAm')), 10)) else 'null'::jsonb end)
                       from jsonb_array_elements(case when jsonb_typeof(p_v) = 'object' and jsonb_typeof(p_v -> 'maDokumente') = 'array' then p_v -> 'maDokumente' else '[]'::jsonb end)
                            with ordinality d(v, n)
                      where jsonb_typeof(d.v) = 'object' and not public.netz_plan_js_wahr(d.v -> 'deletedAt')
                        and d.v -> 'typId' = '"typ-fuehrerschein"'::jsonb and d.v -> 'mitarbeiterId' = to_jsonb(k.mid)
                      order by (d.v -> 'id' = to_jsonb('dok-fs-' || k.mid)) is true desc,
                               case when (d.v -> 'id' = to_jsonb('dok-fs-' || k.mid)) is true then -d.n else d.n end
                      limit 1),
                    (select case when jsonb_typeof(p.s -> 'fuehrerscheine') = 'object' then p.s -> 'fuehrerscheine' -> k.mid end from fp p)) fs
      from kopf k
     where k.mid <> ''
  ), urteil as (
    select k.k, k.montag, k.mid, k.bekannt, min(t.datum) von, max(t.datum) bis,
           bool_or(t.voll is null) kein,
           bool_or(t.voll -> 'status' in ('"werkstatt"'::jsonb, '"stillgelegt"'::jsonb)) gesperrt,
           bool_or(t.voll is not null and public.netz_plan_js_wahr(t.voll -> 'tuevBis') and public.netz_plan_berlin_tag(t.voll -> 'tuevBis') <> ''
                   and public.netz_plan_berlin_tag(t.voll -> 'tuevBis') < t.datum collate "C") tuev,
           bool_or(t.voll is not null and (case when public.netz_plan_js_zahl(t.voll -> 'sitze') > 0 and public.netz_plan_js_zahl(t.voll -> 'sitze') <> 'NaN'::float8 then floor(public.netz_plan_js_zahl(t.voll -> 'sitze'))
                                                when public.netz_plan_js_cleanj(t.voll -> 'typ') = 'bus' then 8 else 4 end) < t.plaetze) plaetze
      from kopf k join tag t on t.k = k.k
     group by k.k, k.montag, k.mid, k.bekannt
  ), urteil2 as (
    select u.*,
           u.bekannt and (
             f.fs is null or not public.netz_plan_js_wahr(f.fs)
             or public.netz_plan_js_cleanj(case when jsonb_typeof(f.fs) = 'object' then f.fs -> 'nummer' end) = ''
             or (jsonb_typeof(f.fs) = 'object' and public.netz_plan_js_wahr(f.fs -> 'gueltigBis') and public.netz_plan_berlin_tag(f.fs -> 'gueltigBis') <> ''
                 and public.netz_plan_berlin_tag(f.fs -> 'gueltigBis') < u.bis collate "C")) fuehrerschein
      from urteil u left join fs f on f.k = u.k
  )
  select coalesce(jsonb_agg(jsonb_build_object('montag', u.montag, 'maId', u.mid, 'von', u.von, 'bis', u.bis,
           'motive', to_jsonb(array_remove(array[case when u.kein then 'kein_fahrzeug' end, case when u.gesperrt then 'fahrzeug_gesperrt' end,
                                                 case when u.tuev then 'tuev' end, case when u.fuehrerschein then 'fuehrerschein' end,
                                                 case when u.plaetze then 'plaetze' end], null)))
           order by u.montag, u.mid collate "C", u.von, u.k collate "C"), '[]'::jsonb)
    from urteil2 u;
$$;

do $rechte$
declare f text;
begin
  foreach f in array array['public.netz_plan_js_index(jsonb, integer)', 'public.netz_plan_js_len(jsonb)', 'public.netz_plan_js_cleanj(jsonb)',
                           'public.netz_plan_js_gleich(jsonb, jsonb)', 'public.netz_plan_js_zahl(jsonb)', 'public.netz_plan_berlin_tag(jsonb)',
                           'public.netz_plan_dtag(jsonb)', 'public.netz_plan_kz_schluessel(text)',
                           'public.netz_plan_fahrzeug_bedarf(jsonb, text[], jsonb, jsonb)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end
$rechte$;

-- ② les semaines de ces lundis, telles que plan_woche_lesen les rend (sans le droit de l'appelant : SECURITY DEFINER) -----
create or replace function public.netz_plan_wochen_lesen(p_montage date[])
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('montag', to_char(w.monday, 'YYYY-MM-DD'), 'woche',
           w.kopf || jsonb_build_object('blocks', coalesce((
             select jsonb_agg(coalesce(b.kasten, '{}'::jsonb) || jsonb_build_object('d', d.tage, 'p', p.zeilen, 'm', coalesce(b.material, '[]'::jsonb))
                              order by b.block_index)
               from public.plan_bloecke b
               cross join lateral (
                 select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by t.t), '[]'::jsonb) tage
                   from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) t(t)
                   left join public.schichten s on s.block_id = b.id and s.wochentag = t.t
               ) d
               cross join lateral (
                 select coalesce(jsonb_agg(r.zeile order by r.pi), '[]'::jsonb) zeilen
                   from (select pi.pi, jsonb_agg(coalesce(z.roh, 'null'::jsonb) order by t.t) zeile
                           from generate_series(0, b.zeilen_anzahl - 1) pi(pi)
                           cross join generate_series(0, 6) t(t)
                           left join public.schichten s on s.block_id = b.id and s.wochentag = t.t
                           left join public.schicht_zeilen z on z.schicht_id = s.id and z.zeilen_index = pi.pi
                          group by pi.pi) r
               ) p
              where b.woche_id = w.id), '[]'::jsonb)))
           order by w.monday, w.rang nulls last, w.tag collate "C"), '[]'::jsonb)
    from public.plan_wochen w
   where w.monday = any (p_montage) and w.deleted_at is null and w.kopf is not null;
$$;
revoke all on function public.netz_plan_wochen_lesen(date[]) from public, anon, authenticated;
grant execute on function public.netz_plan_wochen_lesen(date[]) to service_role;

-- ③ les faits S57 : la semaine du jour de Berlin et la suivante (bedarfWochen) -----------------------------------------
create or replace function public.netz_plan_s57_fakten(p_heute date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_montag date := p_heute - (extract(isodow from p_heute)::int - 1);
  v_fp jsonb; v_v jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  begin
    v_fp := (select nullif(btrim(a.value::text), '')::jsonb from public.app_state a where a.key = 'state:fuhrpark');
    v_v := (select nullif(btrim(a.value::text), '')::jsonb from public.app_state a where a.key = 'state:verwaltung');
  exception when others then
    return '[]'::jsonb;   -- une source illisible ne rend aucun fait (jamais un besoin inventé)
  end;
  return coalesce((
    select jsonb_agg(jsonb_build_object('typ', 'plan:fahrzeug_bedarf', 'objekt', o.objekt) order by o.objekt collate "C")
      from (select distinct b ->> 'maId' || '.' || replace(b ->> 'montag', '-', '') objekt
              from jsonb_array_elements(public.netz_plan_fahrzeug_bedarf(
                     public.netz_plan_wochen_lesen(array[v_montag, v_montag + 7]),
                     array[to_char(v_montag, 'YYYY-MM-DD'), to_char(v_montag + 7, 'YYYY-MM-DD')],
                     v_fp, v_v)) b
             where jsonb_array_length(b -> 'motive') > 0) o
     where o.objekt ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_plan_s57_fakten(date) from public, anon, authenticated;
grant execute on function public.netz_plan_s57_fakten(date) to service_role;

-- ④ netz_plan_server_fakten (20261204202100) : le corps EN VIGUEUR à l'octet + UNE ligne marquée (S57) ------------------------------
create or replace function public.netz_plan_server_fakten(p_heute date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_montag date := p_heute - (extract(isodow from p_heute)::int - 1);
  v_w record;
  v_woche jsonb;
  v_fakten jsonb := '[]'::jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  for v_w in select w.id, w.kopf from public.plan_wochen w
              where w.monday = v_montag and w.deleted_at is null and w.kopf is not null
              order by w.rang nulls last, w.tag collate "C" loop
    -- la semaine telle que plan_woche_lesen la rend (cpu_2210) : kopf + blocs (ordre block_index), jours par wochentag
    select v_w.kopf || jsonb_build_object('blocks', coalesce(jsonb_agg(jsonb_build_object('d', d.tage) order by b.block_index), '[]'::jsonb))
      into v_woche
      from public.plan_bloecke b
      cross join lateral (
        select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by t.t), '[]'::jsonb) tage
          from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) t(t)
          left join public.schichten s on s.block_id = b.id and s.wochentag = t.t
      ) d
     where b.woche_id = v_w.id;
    v_fakten := v_fakten || coalesce((select jsonb_agg(jsonb_build_object('typ', 'plan:schicht_problem', 'objekt', x ->> 'sid'))
                                        from jsonb_array_elements(public.netz_plan_schicht_problem(v_woche)) x
                                       where x ->> 'sid' ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
  end loop;
  v_fakten := v_fakten || public.netz_plan_s57_fakten(p_heute);   -- lot T15-bis (S57, 20261204202110) : les besoins de véhicule de la semaine du jour et de la suivante
  return coalesce((select jsonb_agg(distinct f order by f) from jsonb_array_elements(v_fakten) f), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_plan_server_fakten(date) from public, anon, authenticated;
grant execute on function public.netz_plan_server_fakten(date) to service_role;
