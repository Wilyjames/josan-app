-- A6-ZEIT · 24.12.2026 · LECTURE SEULE pour COORD2, avant d'allumer les quatre clés ci-dessous. Rien n'est écrit.
-- Une ligne par clé, NOMBRES SEULEMENT (aucun nom, numéro, date ni montant). Portée : novembre et décembre 2026, mois non clos.
--   tage_geprueft              : personnes-jours du plan lus (clé 4 : Schichten confirmées pas encore commencées)
--   personen_anders            : personnes dont les heures payées changent ; mehr / weniger : dans quel sens, par mois (une personne peut être dans les deux)
--   groesste_differenz_stunden : la plus grande différence d'une personne dans un mois
--   bald_betroffen             : fiches actives qui partagent leur nom (clés 3 et 4) ; vide = sans objet
--   nicht_beurteilbar          : personnes-jours touchés dont les heures ne se calculent pas sûrement. Une case VIDE = un magasin manque, pas zéro ; `fehlt` le nomme.
--   state:monatsabschluss absent = aucun mois n'a jamais été fermé : la lecture continue, tous les mois sont ouverts.
-- Différence = heures avec la clé moins heures sans : décompte, sinon Ist « ok », sinon plan (0 si la Durchführung attend encore).
-- LIMITES : (a) pauses de la maison seulement (30/45/60) ; une autre règle ou un autre Stichtag dans les Stammdaten va dans nicht_beurteilbar.
--   (b) minimum par jour, arrondis en euros et suppléments : pas calculés. (c) un décompte déjà effacé par la suppression d'une copie ne se voit plus.
--   (d) clé 3 : ne change que les décomptes faits APRÈS l'allumage, donc 0 aujourd'hui est normal ; regarder bald_betroffen.
--   (e) clé 4 : « mehr » = confirmations qui ne tomberaient plus à tort. Une confirmation déjà tombée ne revient pas seule et n'est pas comptée.
begin transaction read only;
set local enable_nestloop = off;   -- seulement pour cette lecture : sans statistiques, le plan relit tout ligne par ligne (17 s au lieu de quelques-unes)
with recursive st as (
  select (select value::jsonb from public.app_state where key = 'app:stammdaten') sd, (select value::jsonb from public.app_state where key = 'state:zeitbefunde') zb,
         (select value::jsonb from public.app_state where key = 'state:ist') ist, (select value::jsonb from public.app_state where key = 'state:durchfuehrung') df,
         (select value::jsonb from public.app_state where key = 'state:monatsabschluss') ma, (select value::jsonb from public.app_state where key = 'state:antraege') an,
         (select value::jsonb from public.app_state where key = 'state:conf2') c2, (select value::jsonb from public.app_state where key = 'state:conf') c1,
         now() at time zone 'Europe/Berlin' jetzt
), regel as (   -- la règle de pause de la maison, sans Stichtag propre ? sinon : pas jugeable
  select coalesce((select array_agg((r ->> 'h')::numeric || '/' || (r ->> 'min')::numeric order by (r ->> 'h')::numeric) = array['5/30', '9/45', '10/60']
                     from jsonb_array_elements(case when jsonb_typeof(sd -> 'pausenregel') = 'array' then sd -> 'pausenregel' else '[]'::jsonb end) r), true)
         and coalesce(sd ->> 'pausenregelAb', '') = '' and coalesce(sd ->> 'pause6hAb', '') = '' and coalesce(sd ->> 'lnAbgleichAb', '') in ('', '2026-09-01') as klar from st
), fiche as (
  select btrim(m ->> 'id') id, lower(btrim(regexp_replace(coalesce(m ->> 'name', ''), '[\s\u00a0]+', ' ', 'g'))) nk, coalesce(m ->> 'aktiv', 'true') <> 'false' aktiv
    from st, jsonb_array_elements(case when jsonb_typeof(sd -> 'mitarbeiter') = 'array' then sd -> 'mitarbeiter' else '[]'::jsonb end) m
), homo as (
  select count(*) n from fiche f where f.aktiv and f.nk <> '' and exists (select 1 from fiche g where g.aktiv and g.nk = f.nk and g.id <> f.id)
), woche as (   -- une semaine sans date propre porte son lundi dans l'en-tête
  select id, tag, coalesce(monday, case when kopf ->> 'monday' ~ '^\d{4}-\d{2}-\d{2}T' then ((kopf ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date
                                        when kopf ->> 'monday' ~ '^\d{4}-\d{2}-\d{2}$' then (kopf ->> 'monday')::date end) monday from public.plan_wochen where deleted_at is null
), roh as (
  select w.tag, b.block_index bi, s.wochentag d, z.zeilen_index pi, (w.monday + s.wochentag)::date datum, btrim(coalesce(s.roh ->> 0, '')) uhr,
         lower(btrim(regexp_replace(coalesce(s.roh ->> 6, ''), '\s+', ' ', 'g'))) status, btrim(coalesce(s.roh ->> 13, '')) sid0,
         case when btrim(coalesce(z.roh ->> 2, '')) <> '' then z.roh ->> 2 else z.roh ->> 1 end name,
         btrim(coalesce(case when btrim(coalesce(z.roh ->> 2, '')) <> '' then z.roh ->> 5 else z.roh ->> 4 end, '')) id, coalesce(z.roh ->> 0, '') fn
    from woche w join public.plan_bloecke b on b.woche_id = w.id join public.schichten s on s.block_id = b.id join public.schicht_zeilen z on z.schicht_id = s.id
   where w.monday between date '2026-10-26' and date '2026-12-31' and jsonb_typeof(s.roh) = 'array' and jsonb_typeof(z.roh) = 'array'
     and (coalesce(s.roh ->> 0, '') <> '' or coalesce(s.roh ->> 1, '') <> '' or coalesce(s.roh ->> 2, '') <> '' or coalesce(b.kasten -> 't' ->> s.wochentag, '') <> '')
), leer as (select distinct tag, bi, d, tag || '|' || bi || '|' || d txt from roh where sid0 = ''
), fnv as (   -- une case sans sid : l'app en dérive un (schichtId.js, FNV-1a sur « semaine|Kasten|jour »)
  select tag, bi, d, txt, 0 i, 2166136261::bigint h from leer
  union all select tag, bi, d, txt, i + 1, ((h # ascii(substr(txt, i + 1, 1))::bigint) * 16777619) % 4294967296 from fnv where i < length(txt)
), sids as (select tag, bi, d, 's0-' || lpad(to_hex(h), 8, '0') sid from fnv where i = length(txt)
), zeile as (   -- une personne sur deux lignes du même Kasten est payée une fois : la première ligne
  select distinct on (r.tag, r.bi, r.d, r.nk, r.id) r.*, coalesce(nullif(r.sid0, ''), s.sid) sid
    from (select roh.*, lower(btrim(regexp_replace(coalesce(roh.name, ''), '[\s\u00a0]+', ' ', 'g'))) nk from roh) r left join sids s using (tag, bi, d)
    where r.nk <> '' order by r.tag, r.bi, r.d, r.nk, r.id, r.pi
), offen as (
  select z.*, to_char(z.datum, 'YYYY-MM') monat, to_char(z.datum, 'YYYY-MM-DD') iso, z.tag || '_' || z.bi || '_' || z.d || '_' || z.pi case_k, 'b' || z.bi || ':t' || z.d || ':p' || z.pi sk
    from zeile z, st where z.datum between date '2026-11-01' and date '2026-12-31' and coalesce(st.ma -> to_char(z.datum, 'YYYY-MM') ->> 'status', '') <> 'geschlossen'
), zbf as (   -- les entrées de state:zeitbefunde et leur décompte en vigueur (le dernier non repris)
  select e.key k, btrim(coalesce(e.value ->> 'sid', '')) sid, left(coalesce(e.value ->> 'tag', ''), 10) tag,
         lower(btrim(regexp_replace(coalesce(e.value -> 'person' ->> 'name', ''), '[\s\u00a0]+', ' ', 'g'))) nk, jsonb_typeof(e.value -> 'ort') = 'object' hat_ort,
         e.value -> 'ort' ->> 'weekTag' ow, e.value -> 'ort' ->> 'bi' obi, e.value -> 'ort' ->> 'd' od, a.min, a.maid
    from st cross join jsonb_each(case when jsonb_typeof(st.zb) = 'object' then st.zb else '{}'::jsonb end) e
    left join lateral (select case when x.v ->> 'minuten' ~ '^\d{1,4}$' and (x.v ->> 'minuten')::int <= 1440 then (x.v ->> 'minuten')::int end min, btrim(coalesce(x.v ->> 'maId', '')) maid
                         from jsonb_array_elements(case when jsonb_typeof(e.value -> 'korrekturen') = 'array' then e.value -> 'korrekturen' else '[]'::jsonb end) with ordinality x(v, o)
                        where x.v ->> 'art' = 'abrechnung' and coalesce(x.v -> 'zurueckgenommen', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb, '""'::jsonb) order by x.o desc limit 1) a on true
   where jsonb_typeof(e.value) = 'object'
), wsid as (select distinct tag, coalesce(nullif(sid0, ''), s.sid) sid from roh left join sids s using (tag, bi, d)
), ortn as (   -- la recherche par la place : unique, sinon rien ; avec la clé 2, sans l'entrée d'une autre Schicht encore au plan
  select z.tag, z.nk, z.ow, z.obi, z.od, count(*) alle, min(z.k) k, min(z.min) min, min(z.maid) maid,
         count(*) filter (where w.sid is null) frei, min(z.k) filter (where w.sid is null) fk, min(z.min) filter (where w.sid is null) fmin
    from zbf z left join wsid w on w.tag = z.ow and w.sid = z.sid and z.sid <> '' where z.hat_ort group by 1, 2, 3, 4, 5
), treffer as (   -- ce que la paie trouve, aujourd'hui et avec chaque clé
  select o.*, g.k gk, g.hat_ort gort, g.min gmin, g.maid gmaid, n.k nk1, n.min nmin, n.maid nmaid, q.k qk, q.min qmin, f.fk, f.fmin
    from offen o
    left join zbf g on g.k = 't:' || o.iso || '|p:' || o.nk
    left join zbf q on q.k = 's:' || o.sid || '|p:' || o.nk and q.tag = o.iso
    left join ortn n on n.tag = o.iso and n.nk = o.nk and n.ow = o.tag and n.obi = o.bi::text and n.od = o.d::text and n.alle = 1
    left join ortn f on f.tag = o.iso and f.nk = o.nk and f.ow = o.tag and f.obi = o.bi::text and f.od = o.d::text and f.frei = 1
), zeit as (
  select t.*, i.v ir, st.jetzt, coalesce(st.df #>> array[t.tag || '_' || t.nk, 'schichten', t.sk, 'st'], 'offen') dst,
         regexp_match(t.uhr, '^(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})') pm, regexp_match(i.v ->> 'von', '^\s*(\d{1,2})[:.](\d{2})') iv, regexp_match(i.v ->> 'bis', '^\s*(\d{1,2})[:.](\d{2})') ib,
         t.uhr ~* '(^|[\s(,;/])ohne\s*pause\s*\)?\s*$' or t.uhr ~* '(^|[\s(,;/])(p|pause)\s*[:=]?\s*0{1,3}\s*(min\.?|[''′])?\s*\)?\s*$' p0, r.klar
    from treffer t cross join st cross join regel r
    left join lateral (select x.v from (select st.ist -> t.case_k v) x where jsonb_typeof(x.v) = 'object' and btrim(coalesce(x.v ->> 'st', x.v ->> 'abgleich', '')) = 'ok'
        and case when btrim(coalesce(x.v ->> 'maId', '')) <> '' and t.id <> '' then btrim(x.v ->> 'maId') = t.id
                 when btrim(coalesce(x.v ->> 'name', '')) <> '' then lower(btrim(regexp_replace(x.v ->> 'name', '\s+', ' ', 'g'))) = t.nk else true end
        and btrim(coalesce(x.v ->> 'von', '')) <> '' and btrim(coalesce(x.v ->> 'bis', '')) <> '') i on true
), brutto as (
  select z.*, (((pm)[3]::int * 60 + (pm)[4]::int) - ((pm)[1]::int * 60 + (pm)[2]::int) + 1440) % 1440 pb, (((ib)[1]::int * 60 + (ib)[2]::int) - ((iv)[1]::int * 60 + (iv)[2]::int) + 1440) % 1440 ibr,
         (uhr <> '' and pm is null) or (pm)[2]::int > 59 or (pm)[4]::int > 59 or (pm)[1]::int > 24 or (pm)[3]::int > 24 plan_unklar,
         ir is not null and (iv is null or ib is null or (iv)[2]::int > 59 or (ib)[2]::int > 59 or (iv)[1]::int > 24 or (ib)[1]::int > 24) ist_unklar from zeit z
), basis as (   -- les heures sans décompte
  select b.*, status not in ('storniert', 'ausfallschicht', 'ausfallschicht unbezahlt', 'ausfallschicht nicht bezahlt') and dst <> 'nicht_durchgefuehrt' zahlt,
         case when ir is not null and ibr > 0 then greatest(0, ibr - case
                when datum >= date '2026-12-01' and ir ->> 'pause' ~ '^\d{1,4}$' and (ir ->> 'pause')::int < ibr and substring(btrim(fn) from '^\d{3}') is distinct from '200' and substring(btrim(fn) from '^\d{3}') is distinct from '225'
                  then greatest((ir ->> 'pause')::int, case when ibr > 540 then 45 when ibr > 360 then 30 else 0 end)
                when p0 then 0 when ibr >= 600 then 60 when ibr > 540 then 45 when ibr > 360 then 30 else 0 end)
              when dst <> 'durchgefuehrt' and status <> 'ausfallschicht bezahlt' and datum < jetzt::date then 0   -- la Durchführung attend : rien n'est payé
              else greatest(0, coalesce(pb, 0) - case when p0 then 0 when pb >= 600 then 60 when pb > 540 then 45 when pb > 360 then 30 else 0 end) end net,
         ist_unklar or (ir is null and plan_unklar and not (dst <> 'durchgefuehrt' and datum < jetzt::date)) or not klar unklar
    from brutto b
), wahl as (
  select b.*, case when gk is not null then gmin when nk1 is not null then nmin end aus, case when gk is not null then gmaid when nk1 is not null then nmaid end aus_id,
         case when gk is not null and not gort then case when nk1 is not null then nmin else gmin end when gk is not null then gmin else nmin end an1,
         case when qk is not null then qmin when gk is not null then gmin else fmin end an2 from basis b
), paar as (
  select 1 nr, coalesce(nullif(id, ''), nk) person, monat, zahlt, unklar, aus, an1 ein, net from wahl
  union all select 2, coalesce(nullif(id, ''), nk), monat, zahlt, unklar, aus, an2, net from wahl
  union all select 3, coalesce(nullif(id, ''), nk), monat, zahlt, unklar, aus, case when aus_id <> '' and id <> '' and aus_id <> id then null else aus end, net from wahl
), wer4 as (   -- clé 4 : les Schichten confirmées à venir, l'absence lue au nom (aujourd'hui) et au numéro (avec la clé)
  select w.*, coalesce(nullif(w.id, ''), (select min(f.id) from fiche f where f.nk = w.nk having count(*) = 1), '') pid,
         exists (select 1 from st, jsonb_each(case when jsonb_typeof(st.c2) = 'object' then st.c2 else '{}'::jsonb end) c
                  where c.key in (w.tag || '_' || w.id, w.tag || '_' || lower(w.id), w.tag || '_' || w.nk) or (left(c.key, length(w.tag) + 1) = w.tag || '_' and lower(btrim(coalesce(c.value ->> 'name', ''))) = w.nk)) hat_c2,
         (select c.value #>> array['schichten', w.sk, 'st'] from st, jsonb_each(case when jsonb_typeof(st.c2) = 'object' then st.c2 else '{}'::jsonb end) c
           where c.value #> array['schichten', w.sk] is not null
             and (c.key in (w.tag || '_' || w.id, w.tag || '_' || lower(w.id)) and w.id <> ''
                  or (c.key = w.tag || '_' || w.nk or (left(c.key, length(w.tag) + 1) = w.tag || '_' and lower(btrim(coalesce(c.value ->> 'name', ''))) = w.nk))
                     and (w.id = '' or btrim(coalesce(c.value ->> 'maId', '')) in ('', w.id)))
           order by (c.key = w.tag || '_' || w.id) desc, (c.key = w.tag || '_' || w.nk) desc, c.key limit 1) c2st
    from wahl w where w.zahlt and w.datum + make_time(least(coalesce((w.pm)[1]::int, 0), 23), least(coalesce((w.pm)[2]::int, 0), 59), 0) > w.jetzt
), gruen as (
  select w.*, (select f.nk from fiche f where f.id = w.pid and f.id <> '' limit 1) fnk from wer4 w, st
   where w.c2st = 'bestaetigt' or (not w.hat_c2 and coalesce(st.c1 ->> (w.tag || '_' || w.nk), '') <> '')
), antrag as (
  select btrim(coalesce(a ->> 'mitarbeiterId', '')) mid, coalesce(nullif(btrim(coalesce(a ->> 'mitarbeiterId', '')), ''), btrim(coalesce(a ->> 'maId', ''))) aid,
         lower(btrim(regexp_replace(coalesce(a ->> 'name', ''), '[\s\u00a0]+', ' ', 'g'))) nk, left(btrim(a ->> 'von'), 10) von, left(btrim(coalesce(nullif(a ->> 'bis', ''), a ->> 'von')), 10) bis
    from st, jsonb_array_elements(case when jsonb_typeof(st.an) = 'array' then st.an else '[]'::jsonb end) a
   where a ->> 'typ' in ('urlaub', 'krank', 'abwesend') and a ->> 'status' = 'genehmigt' and coalesce(a ->> 'deletedAt', '') = '' and coalesce(a ->> 'von', '') <> ''
), urteil as (
  select g.*, exists (select 1 from antrag a where g.iso between a.von and a.bis and (a.nk in (g.nk, coalesce(g.fnk, g.nk)) or (a.mid <> '' and a.mid = g.pid))) aus4,
         exists (select 1 from antrag a where g.iso between a.von and a.bis
                   and case when g.fnk is not null and a.aid <> '' and exists (select 1 from fiche f where f.id = a.aid) then a.aid = g.pid else a.nk in (g.nk, coalesce(g.fnk, g.nk)) end) an4,
         exists (select 1 from antrag a where a.nk = g.nk and (a.von !~ '^\d{4}-\d{2}-\d{2}$' or a.bis !~ '^\d{4}-\d{2}-\d{2}$')) abw_unklar
    from gruen g
), diff as (
  select nr, person, monat, zahlt and aus is distinct from ein and unklar and (aus is null or ein is null) unklar,
         case when zahlt and not (unklar and (aus is null or ein is null)) then coalesce(ein, net) - coalesce(aus, net) else 0 end d from paar
  union all select 4, coalesce(nullif(id, ''), nk), monat, abw_unklar or (aus4 <> an4 and unklar and aus is null),
         case when abw_unklar or aus4 = an4 or (unklar and aus is null) then 0 when aus4 then coalesce(aus, net) else -coalesce(aus, net) end from urteil
), pm as (select nr, person, monat, sum(d) d from diff group by 1, 2, 3
), zahl as (
  select nr, count(distinct person) filter (where d <> 0) anders, count(distinct person) filter (where d > 0) mehr, count(distinct person) filter (where d < 0) weniger, round(coalesce(max(abs(d)), 0) / 60.0, 2) gross
    from pm group by nr
), da as (   -- un magasin absent rend des cases vides, jamais zéro
  select s.nr, s.schluessel, (sd is not null and (select count(*) from roh) > 0
           and case when s.nr < 4 then zb is not null and ist is not null and df is not null else an is not null and c2 is not null and df is not null and ist is not null end) lesbar
    from st, (values (1, 'zeitbefund:abrechnung_trotz_abwesenheit_1224'), (2, 'zeitbefund:abrechnung_folgt_schicht_1224'), (3, 'zeitbefund:abrechnung_homonym_1224'), (4, 'abwesenheit:nach_maid_1224')) s(nr, schluessel)
)
select da.schluessel, case when lesbar then (select count(*) from diff where diff.nr = da.nr) end tage_geprueft,
       case when lesbar then coalesce(anders, 0) end personen_anders, case when lesbar then coalesce(mehr, 0) end mehr, case when lesbar then coalesce(weniger, 0) end weniger,
       case when lesbar then coalesce(gross, 0) end groesste_differenz_stunden, case when da.nr >= 3 and (select sd is not null from st) then (select n from homo) end bald_betroffen,
       case when lesbar then (select count(*) from diff where diff.nr = da.nr and unklar) end nicht_beurteilbar,
       (select concat_ws(', ', case when sd is null then 'app:stammdaten' end, case when (select count(*) from roh) = 0 then 'Plan Nov./Dez.' end, case when zb is null then 'state:zeitbefunde' end, case when ist is null then 'state:ist' end,
          case when df is null then 'state:durchfuehrung' end, case when an is null then 'state:antraege' end, case when c2 is null then 'state:conf2' end, case when ma is null then 'state:monatsabschluss (kein Monat je geschlossen: kein Hindernis)' end) from st) fehlt
  from da left join zahl using (nr) order by da.nr;
rollback;
