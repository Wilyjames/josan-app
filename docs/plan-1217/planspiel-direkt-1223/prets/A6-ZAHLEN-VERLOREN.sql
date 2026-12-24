-- A6-VERLOREN · 24.12.2026 · LECTURE SEULE : combien de décomptes du Lohn-Manager sont déjà perdus ? NOMBRES SEULEMENT (aucun nom, date ni montant). Rien n'est écrit.
--   a  : décomptes en vigueur dans state:zeitbefunde dont la Schicht (sid) n'est plus au plan, ou plus à la place notée. a1 : de ceux-ci, seulement déplacés (encore au plan).
--   b  : décomptes posés au Verlauf (event_log, et state:eventlog* pour ce qui n'est que là), ni repris ni remplacés, absents de state:zeitbefunde.
--   b1 : de ceux-ci, la Schicht est encore au plan avec cette personne (perte sans raison ; les autres sont souvent partis avec leur propre Kasten, ce qui est normal).
--   davon_nach_loeschen : un Kasten gelöscht (baustelle_geloescht / _teilweise_) dans la même semaine APRÈS la pose. kasten_dupliziert n'est pas exigé.
--   nicht_beurteilbar : a = sans sid, sans place, ou semaine absente du plan ; b = ligne du Verlauf sans numéro de décompte, décompte d'aujourd'hui que le Verlauf ne connaît pas
--     (preuve que le Verlauf ne garde pas tout), et perdu sans cause connue alors qu'une suppression ultérieure ne dit pas sa semaine (ce dernier cas est aussi dans verloren).
--   Case VIDE = un magasin manque, pas zéro ; `fehlt` le nomme.
-- LIMITES : b est une borne basse (le Verlauf se purge après 6 mois ; avec verlauf:ganz = aus il n'écrit rien : `fehlt` le dit) ; « monate » = mois de la Schicht. Une remise à zéro ou une restauration compte aussi comme perte.
begin transaction read only;
set local enable_nestloop = off;
with recursive st as materialized (
  select (select value::jsonb from public.app_state where key = 'state:zeitbefunde') zb
), kv as materialized (   -- le Verlauf d'avant la table : seulement les tranches qui parlent d'un décompte ou d'une suppression
  select value::jsonb v from public.app_state
   where (key in ('state:eventlog', 'state:eventlog_archiv') or key like 'state:eventlog\_tag\_%' or key like 'state:eventlog\_archiv\_tag\_%')
     and value ~ 'zeitbefund_abgerechnet|zeitbefund_nachtrag|zeitbefund_abrechnung_zurueck|baustelle_geloescht|baustelle_teilweise_geloescht'
), spur as materialized (   -- la même ligne peut être dans les deux : une fois, par son id
  select distinct on (eid) * from (
    select coalesce(nullif(l.payload ->> 'id', ''), 'z' || l.id) eid, 0 q, l.am, l.aktion, l.ref_text ref, l.payload -> 'details' det, coalesce(l.payload ->> 'demo', 'false') demo
      from public.event_log l where l.aktion in ('zeitbefund_abgerechnet', 'zeitbefund_nachtrag', 'zeitbefund_abrechnung_zurueck', 'baustelle_geloescht', 'baustelle_teilweise_geloescht')
    union all
    select coalesce(nullif(e ->> 'id', ''), md5(e::text)), 1, case when e ->> 'ts' ~ '^\d{4}-\d{2}-\d{2}T' then (e ->> 'ts')::timestamptz end, e ->> 'aktion', e ->> 'ref', e -> 'details', coalesce(e ->> 'demo', 'false')
      from kv, jsonb_array_elements(case when jsonb_typeof(kv.v) = 'array' then kv.v else '[]'::jsonb end) e
     where e ->> 'aktion' in ('zeitbefund_abgerechnet', 'zeitbefund_nachtrag', 'zeitbefund_abrechnung_zurueck', 'baustelle_geloescht', 'baustelle_teilweise_geloescht')
  ) x where demo <> 'true' order by eid, q
), akt as (   -- ref est un objet écrit en texte
  select s.*, case when left(btrim(s.ref), 1) = '{' and right(btrim(s.ref), 1) = '}' then s.ref::jsonb end r from spur s where aktion like 'zeitbefund%'
), gesetzt as (
  select distinct on (r ->> 'abrechnungId') r ->> 'abrechnungId' aid, r ->> 'id' zid, coalesce(r ->> 'sid', '') sid, left(coalesce(r ->> 'tag', ''), 10) tag, am, eid
    from akt where aktion <> 'zeitbefund_abrechnung_zurueck' and coalesce(r ->> 'abrechnungId', '') <> '' and coalesce(r ->> 'id', '') <> '' order by r ->> 'abrechnungId', am
), stumm as (select count(*) n from akt where coalesce(r ->> 'abrechnungId', '') = '' or coalesce(r ->> 'id', '') = ''
), gilt as (   -- le dernier non repris de chaque journée
  select distinct on (g.zid) g.* from gesetzt g
   where not exists (select 1 from akt z where z.aktion = 'zeitbefund_abrechnung_zurueck' and z.r ->> 'abrechnungId' = g.aid) order by g.zid, g.am desc nulls last, g.eid desc
), zeile as (
  select e.key zid, e.value v, btrim(coalesce(e.value ->> 'sid', '')) sid, left(coalesce(e.value ->> 'tag', ''), 10) tag, k.v kv, k.o,
         coalesce(k.v -> 'zurueckgenommen', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb, '""'::jsonb) frei
    from st, jsonb_each(case when jsonb_typeof(st.zb) = 'object' then st.zb else '{}'::jsonb end) e,
         jsonb_array_elements(case when jsonb_typeof(e.value -> 'korrekturen') = 'array' then e.value -> 'korrekturen' else '[]'::jsonb end) with ordinality k(v, o)
   where k.v ->> 'art' = 'abrechnung'
), heute as (   -- un renommage recopie l'entrée : le même décompte une seule fois, la copie la mieux placée compte
  select distinct on (zid) zid, sid, tag, kv ->> 'id' aid, v -> 'ort' ->> 'weekTag' wt, v -> 'ort' ->> 'bi' bi, v -> 'ort' ->> 'd' d,
         coalesce(nullif(btrim(coalesce(v -> 'person' ->> 'maId', '')), ''), lower(btrim(regexp_replace(coalesce(v -> 'person' ->> 'name', ''), '[\s\u00a0]+', ' ', 'g')))) wer
    from zeile where frei order by zid, o desc
), woche as (
  select id, tag, deleted_at is null lebt from public.plan_wochen
), zelle as materialized (
  select w.tag, b.block_index bi, s.wochentag d, s.id schicht, btrim(coalesce(s.roh ->> 13, '')) sid0
    from woche w join public.plan_bloecke b on b.woche_id = w.id join public.schichten s on s.block_id = b.id where w.lebt and jsonb_typeof(s.roh) = 'array'
), leer as (select tag, bi, d, tag || '|' || bi || '|' || d txt from zelle where sid0 = ''
), fnv as (   -- une case sans sid : l'app en dérive un (schichtId.js)
  select tag, bi, d, txt, 0 i, 2166136261::bigint h from leer
  union all select tag, bi, d, txt, i + 1, ((h # ascii(substr(txt, i + 1, 1))::bigint) * 16777619) % 4294967296 from fnv where i < length(txt)
), plan as materialized (
  select z.tag, z.bi, z.d, z.schicht, coalesce(nullif(z.sid0, ''), 's0-' || lpad(to_hex(f.h), 8, '0')) sid from zelle z left join fnv f on f.tag = z.tag and f.bi = z.bi and f.d = z.d and f.i = length(f.txt)
), sidda as (select distinct sid from plan
), besetzt as (
  select distinct p.sid, lower(btrim(regexp_replace(case when btrim(coalesce(z.roh ->> 2, '')) <> '' then z.roh ->> 2 else coalesce(z.roh ->> 1, '') end, '[\s\u00a0]+', ' ', 'g'))) nk
    from plan p join public.schicht_zeilen z on z.schicht_id = p.schicht where jsonb_typeof(z.roh) = 'array'
), weg as (   -- les suppressions, une ligne par semaine nommée
  select s.am, w.tag from spur s, jsonb_array_elements_text(case when jsonb_typeof(s.det -> 'wochen') = 'array' then s.det -> 'wochen' else '[]'::jsonb end) w(tag) where s.aktion like 'baustelle%'
), weg_stumm as (select max(am) am from spur where aktion like 'baustelle%' and jsonb_typeof(det -> 'wochen') is distinct from 'array'
), a0 as (
  select h.*, g.am, (h.sid = '' or h.wt is null or h.bi is null or h.d is null or not exists (select 1 from woche w where w.tag = h.wt)) unklar,
         exists (select 1 from sidda s where s.sid = h.sid) im_plan, exists (select 1 from plan p where p.sid = h.sid and p.tag = h.wt and p.bi::text = h.bi and p.d::text = h.d) am_platz
    from heute h left join gesetzt g on g.aid = h.aid
), a as (
  select distinct on (coalesce(aid, zid)) *, not unklar and not am_platz verloren, exists (select 1 from weg where weg.tag = a0.wt and weg.am > a0.am) nach from a0 order by coalesce(aid, zid), unklar, am_platz desc, im_plan desc
), b0 as (
  select g.*, not exists (select 1 from zeile z where z.kv ->> 'id' = g.aid) and not exists (select 1 from heute h where h.zid = g.zid) verloren, substring(g.zid from '\|p:(.*)$') wer,
         case when g.tag ~ '^\d{4}-\d{2}-\d{2}$' then date_trunc('week', g.tag::date)::date end mo from gilt g
), b as (
  select b0.*, exists (select 1 from weg where weg.tag = to_char(mo, 'DD.MM') || '-' || to_char(mo + 6, 'DD.MM.YY') and weg.am > b0.am) nach,
         coalesce((select w.am from weg_stumm w) > b0.am, false) stumm_danach, b0.sid <> '' and exists (select 1 from besetzt x where x.sid = b0.sid and x.nk = b0.wer) noch_da from b0
), fehl as (
  select zb is null ohne_zb, not exists (select 1 from plan) ohne_plan, not exists (select 1 from akt) ohne_verlauf from st
), aus as (
  select 1 nr, 'a: Schicht nicht mehr im Plan oder nicht mehr an diesem Platz' weg, not ohne_zb and not ohne_plan ok, count(a.zid) gepr, count(*) filter (where verloren) verl, count(*) filter (where verloren and nach) nachl,
         count(distinct wer) filter (where verloren) pers, count(distinct left(tag, 7)) filter (where verloren) mon, count(*) filter (where unklar) unk from fehl left join a on true group by ohne_zb, ohne_plan
  union all select 2, 'a1: davon nur verschoben, Schicht noch im Plan', not ohne_zb and not ohne_plan, count(*) filter (where verloren), count(*) filter (where verloren and im_plan), count(*) filter (where verloren and im_plan and nach),
         count(distinct wer) filter (where verloren and im_plan), count(distinct left(tag, 7)) filter (where verloren and im_plan), 0 from fehl left join a on true group by ohne_zb, ohne_plan
  union all select 3, 'b: im Verlauf gesetzt, heute verschwunden', not ohne_zb and not ohne_verlauf, count(b.zid), count(*) filter (where verloren), count(*) filter (where verloren and nach),
         count(distinct wer) filter (where verloren), count(distinct left(tag, 7)) filter (where verloren),
         (select n from stumm) + (select count(distinct aid) from heute h where not exists (select 1 from gesetzt g where g.aid = h.aid)) + count(*) filter (where verloren and not nach and stumm_danach) from fehl left join b on true group by ohne_zb, ohne_verlauf
  union all select 4, 'b1: davon Schicht und Person noch im Plan', not ohne_zb and not ohne_verlauf and not ohne_plan, count(*) filter (where verloren), count(*) filter (where verloren and noch_da), count(*) filter (where verloren and noch_da and nach),
         count(distinct wer) filter (where verloren and noch_da), count(distinct left(tag, 7)) filter (where verloren and noch_da), count(*) filter (where verloren and sid = '') from fehl left join b on true group by ohne_zb, ohne_verlauf, ohne_plan
)
select weg, case when ok then gepr end abrechnungen_geprueft, case when ok then verl end verloren, case when ok then nachl end davon_nach_loeschen, case when ok then pers end personen, case when ok then mon end monate,
       case when ok then unk end nicht_beurteilbar, (select concat_ws(', ', case when ohne_zb then 'state:zeitbefunde' end, case when ohne_plan then 'Plan' end, case when ohne_verlauf then 'Verlauf: keine Abrechnung' end,
          case when exists (select 1 from public.app_config c where c.key = 'read_from' and c.value ->> 'verlauf:ganz' = 'aus') then 'Verlauf ist abgeschaltet (verlauf:ganz): b ist eine Untergrenze' end) from fehl) fehlt
  from aus order by nr;
rollback;
