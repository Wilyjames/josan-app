-- A6-TANK · 24.12.2026 · LECTURE SEULE pour COORD2, avant d'allumer « kraftstoff:teil_rueckforderung_1224 » = "an". Rien n'est écrit.
-- Une ligne, NOMBRES DE PERSONNES seulement : aucun nom, numéro, date ni montant.
--   personen_mit_mehreren_fahrten : personnes avec une demande accordée sur plusieurs trajets
--   sofort_anders                 : personnes pour qui la proposition de remboursement du Leitstand change dès l'allumage
--   mehr_gefordert / weniger_gefordert : dans quel sens, par demande (une personne peut être dans les deux)
--   noch_nichts_ausgefallen       : parmi les premières, tous les trajets se lisent et aucun n'est tombé
--   nicht_beurteilbar             : personnes dont un trajet ou un montant ne se lit pas (semaine absente du plan, adresse illisible)
--   fehlt                         : magasins absents. Case VIDE = pas mesurable, jamais zéro.
-- L'argent ne bouge pas seul : l'écran propose, une personne du bureau confirme.
-- LIMITES : (a) toutes les semaines du plan sont lues ; l'écran ne juge que celles qu'il a chargées : ces nombres sont une borne haute.
--   (b) « nicht durchgeführt » est lu comme l'écran du Kraftstoff le lit AUJOURD'HUI (champ `status`, nom tel quel) ; la Durchführung écrit `st` sous le nom en minuscules.
begin transaction read only;
set local enable_nestloop = off;   -- seulement pour cette lecture
with st as (
  select (select value::jsonb from public.app_state where key = 'state:fuelreq') f, (select value::jsonb from public.app_state where key = 'state:durchfuehrung') df
), woche as (select id, tag from public.plan_wochen where deleted_at is null
), block as (select b.id, w.tag, row_number() over (partition by w.id order by b.block_index) - 1 bi from woche w join public.plan_bloecke b on b.woche_id = w.id
), tagz as (select b.tag, b.bi, s.wochentag d, s.id, case when jsonb_typeof(s.roh) = 'array' then btrim(regexp_replace(coalesce(s.roh ->> 6, ''), '[\s\u00a0]+', ' ', 'g')) else '' end status
    from block b join public.schichten s on s.block_id = b.id
), zeile as (   -- qui compte ce jour : « abgerechnet » avant « gemeldet »
  select t.tag, t.bi, t.d, z.zeilen_index pi, x.name, lower(x.name) nk, x.id
    from tagz t join public.schicht_zeilen z on z.schicht_id = t.id
    cross join lateral (select btrim(regexp_replace(coalesce(z.roh ->> 2, ''), '[\s\u00a0]+', ' ', 'g')) ab, btrim(regexp_replace(coalesce(z.roh ->> 1, ''), '[\s\u00a0]+', ' ', 'g')) gm) n
    cross join lateral (select case when n.ab <> '' then n.ab else n.gm end name, btrim(coalesce(case when n.ab <> '' then z.roh ->> 5 else z.roh ->> 4 end, '')) id) x
   where jsonb_typeof(z.roh) = 'array' and x.name <> ''
), rz as (   -- la première Rückforderung non stornierte de chaque demande
  select distinct on (r.v ->> 'anfrageId') r.v ->> 'anfrageId' aid, r.v ->> 'status' status, jsonb_typeof(r.v -> 'teilFahrten') = 'array' teil, case when jsonb_typeof(r.v -> 'teilFahrten') = 'array' then r.v -> 'teilFahrten' else '[]'::jsonb end alt,
         case when r.v ->> 'teilGefordert' ~ '^-?\d+([.]\d+)?$' then (r.v ->> 'teilGefordert')::numeric else 0 end schon
    from st, jsonb_array_elements(case when jsonb_typeof(f -> 'rueckzahlungen') = 'array' then f -> 'rueckzahlungen' else '[]'::jsonb end) with ordinality r(v, o)
   where coalesce(r.v ->> 'status', '') <> 'storniert' order by r.v ->> 'anfrageId', r.o
), tx as (select distinct on (t.v ->> 'anfrageId') t.v ->> 'anfrageId' aid, t.v ->> 'id' id
    from st, jsonb_array_elements(case when jsonb_typeof(f -> 'transaktionen') = 'array' then f -> 'transaktionen' else '[]'::jsonb end) with ordinality t(v, o) order by t.v ->> 'anfrageId', t.o desc
), beleg as (select distinct on (b.v ->> 'transaktionId') b.v ->> 'transaktionId' tid, b.v
    from st, jsonb_array_elements(case when jsonb_typeof(f -> 'belege') = 'array' then f -> 'belege' else '[]'::jsonb end) with ordinality b(v, o)
   where coalesce(b.v -> 'geloescht', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb, '""'::jsonb) order by b.v ->> 'transaktionId', b.o desc
), zahlen as (
  select b.tid, b.v ->> 'status' status, z.* from beleg b cross join lateral (
    select case when v ->> 'verbuchtDifferenz' ~ '^-?\d+([.]\d+)?$' then (v ->> 'verbuchtDifferenz')::numeric end vd, case when v ->> 'belegBetrag' ~ '^-?\d+([.]\d+)?$' then (v ->> 'belegBetrag')::numeric else 0 end bb,
           case when coalesce(v ->> 'betragAusgezahlt', v ->> 'betragGesendet') ~ '^-?\d+([.]\d+)?$' then coalesce(v ->> 'betragAusgezahlt', v ->> 'betragGesendet')::numeric else 0 end basis) z
), anfrage as (
  select a.o nr, a.v ->> 'id' id, coalesce(nullif(btrim(coalesce(a.v ->> 'maId', '')), ''), lower(btrim(regexp_replace(coalesce(a.v ->> 'name', ''), '\s+', ' ', 'g')))) person,
         btrim(coalesce(a.v ->> 'maId', '')) maid, lower(btrim(regexp_replace(coalesce(a.v ->> 'name', ''), '[\s\u00a0]+', ' ', 'g'))) nk, a.v ->> 'schichtId' sid,
         case when a.v ->> 'betragFreigegeben' ~ '^-?\d+([.]\d+)?$' then (a.v ->> 'betragFreigegeben')::numeric end frei,
         case when coalesce(a.v ->> 'betragFreigegeben', a.v ->> 'betragVorschlag') ~ '^-?\d+([.]\d+)?$' then coalesce(a.v ->> 'betragFreigegeben', a.v ->> 'betragVorschlag')::numeric else 0 end basis,
         case when jsonb_typeof(a.v -> 'fahrten') = 'array' then a.v -> 'fahrten' else '[]'::jsonb end fahrten, case when jsonb_typeof(a.v -> 'fahrtenFreigegeben') = 'array' then a.v -> 'fahrtenFreigegeben' end ff,
         case when b.status is distinct from 'fehlt' and b.tid is not null then least(round(coalesce(b.vd, least(round(b.bb - b.basis, 2), 0)), 2), 0) else 0 end diff,
         r.aid is not null hat_rz, r.status rzst, coalesce(r.teil, false) teil, coalesce(r.alt, '[]'::jsonb) alt, coalesce(r.schon, 0) schon
    from st cross join lateral jsonb_array_elements(case when jsonb_typeof(st.f -> 'anfragen') = 'array' then st.f -> 'anfragen' else '[]'::jsonb end) with ordinality a(v, o)
    left join rz r on r.aid = a.v ->> 'id' left join tx t on t.aid = a.v ->> 'id' left join zahlen b on b.tid = t.id
   where a.v ->> 'status' in ('angenommen', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen')
), fahrt as (   -- les trajets accordés (la liste accordée, sinon la demandée) et, à part, l'adresse du premier jour (la règle d'aujourd'hui)
  select a.nr, 'teil' art, btrim(x.v ->> 'schichtId') sid, case when x.v ->> 'wege' ~ '^\d{1,6}$' and (x.v ->> 'wege')::int > 0 then (x.v ->> 'wege')::int else 1 end wege
    from anfrage a cross join lateral jsonb_array_elements(coalesce(a.ff, a.fahrten)) x(v)
   where jsonb_array_length(a.fahrten) > 0 and btrim(coalesce(x.v ->> 'schichtId', '')) <> ''
     and (a.ff is null or exists (select 1 from jsonb_array_elements(a.fahrten) y(v) where btrim(y.v ->> 'schichtId') = btrim(x.v ->> 'schichtId')))
  union all select nr, 'erst', sid, 1 from anfrage where coalesce(sid, '') <> ''
), ort as (select f.*, m.t, m.t[1] tag, m.t[2]::int bi, m.t[3]::int d, m.t[4]::int pi from fahrt f cross join lateral (select regexp_match(f.sid, '^(.*)_(\d{1,5})_([0-6])_(\d{1,5})$') t) m
), lage as (
  select o.nr, o.art, o.sid, o.wege, o.t is not null and w.tag is not null lesbar, b.tag is null kein_kasten, coalesce(t.status, '') status, h.name hname,
         (h.name is not null and (a.nk = '' or h.nk = a.nk)) hier, i.pi ipi, i.name iname, n.pi npi, n.name nname, o.tag, o.bi, o.d, o.pi
    from ort o join anfrage a using (nr) left join (select distinct tag from woche) w on w.tag = o.tag
    left join block b on b.tag = o.tag and b.bi = o.bi left join tagz t on t.tag = o.tag and t.bi = o.bi and t.d = o.d
    left join zeile h on h.tag = o.tag and h.bi = o.bi and h.d = o.d and h.pi = o.pi
    left join (select tag, bi, d, id, min(pi) pi, (array_agg(name order by pi))[1] name from zeile where id <> '' group by 1, 2, 3, 4) i on i.tag = o.tag and i.bi = o.bi and i.d = o.d and i.id = a.maid and a.maid <> ''
    left join lateral (select z.pi, z.name from zeile z where z.tag = o.tag and z.bi = o.bi and z.d = o.d and a.nk <> '' and z.nk = a.nk and (a.maid = '' or z.id = '') order by z.pi limit 1) n on true
), weg as (
  select l.nr, l.art, l.sid, l.wege, l.lesbar,
         l.lesbar and (l.kein_kasten or l.status = 'Storniert' or l.status like 'Ausfallschicht%' or not (l.hier or l.ipi is not null or l.npi is not null)
           or coalesce(st.df -> (l.tag || '_' || case when l.hier then l.hname else coalesce(l.iname, l.nname) end) -> 'schichten'
                -> ('b' || l.bi || ':t' || l.d || ':p' || case when l.hier then l.pi else coalesce(l.ipi, l.npi) end) ->> 'status', '') = 'nicht_durchgefuehrt') weg
    from lage l cross join st
), summe as (
  select a.nr, count(*) filter (where w.art = 'teil') n, coalesce(sum(w.wege) filter (where w.art = 'teil'), 0) gesamt,
         coalesce(sum(w.wege) filter (where w.art = 'teil' and (w.weg or a.alt ? w.sid)), 0) weg_wege, count(*) filter (where w.art = 'teil' and w.weg and not a.alt ? w.sid) neu, count(*) filter (where w.art = 'teil' and w.weg) weg_n,
         coalesce(bool_or(w.weg) filter (where w.art = 'erst'), false) erst_weg, coalesce(bool_or(not w.lesbar), false) unklar
    from anfrage a left join weg w on w.nr = a.nr group by a.nr
), urteil as (
  select a.*, s.n, s.weg_n, s.unklar, case when not a.hat_rz and s.erst_weg then greatest(0, round(a.basis + a.diff, 2)) else 0 end aus,
         case when jsonb_array_length(a.fahrten) = 0 then case when not a.hat_rz and s.erst_weg then greatest(0, round(a.basis + a.diff, 2)) else 0 end
              when a.hat_rz and (not a.teil or a.rzst = 'ausnahme') then 0
              when s.neu = 0 or coalesce(a.frei, 0) <= 0 or s.gesamt = 0 then 0
              else greatest(0, round(round(a.frei * s.weg_wege / s.gesamt, 2) + a.diff - a.schon, 2)) end ein
    from anfrage a join summe s using (nr)
), person as (
  select person, bool_or(n > 1) mehrere, bool_or(aus <> ein) anders, bool_or(ein > aus) mehr, bool_or(ein < aus) weniger, coalesce(bool_or(weg_n > 0) filter (where n > 1), false) etwas_weg,
         bool_or(jsonb_array_length(fahrten) > 0 and (unklar or frei is null)) unklar
    from urteil group by person
), da as (select f is not null and (select count(*) from woche) > 0 lesbar from st)
select 'kraftstoff:teil_rueckforderung_1224' schluessel, case when lesbar then (select count(*) from person where mehrere) end personen_mit_mehreren_fahrten,
       case when lesbar then (select count(*) from person where anders) end sofort_anders, case when lesbar then (select count(*) from person where mehr) end mehr_gefordert,
       case when lesbar then (select count(*) from person where weniger) end weniger_gefordert, case when lesbar then (select count(*) from person where mehrere and not etwas_weg and not unklar) end noch_nichts_ausgefallen,
       case when lesbar then (select count(*) from person where unklar) end nicht_beurteilbar,
       (select concat_ws(', ', case when f is null then 'state:fuelreq' end, case when (select count(*) from woche) = 0 then 'Plan' end, case when df is null then 'state:durchfuehrung (kein Hindernis: die App liest dann nichts als ausgefallen)' end) from st) fehlt
  from da;
rollback;
