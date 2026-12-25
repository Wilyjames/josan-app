-- Z1-REGLER-ZEITEN (25.12.2026) · LECTURE SEULE. Des nombres et des durées, aucun nom, aucun identifiant, aucun montant. Une seule réponse JSON.
-- « unter » : combien de cas étaient finis AVANT la valeur (la règle de l'app : en retard = âge >= Frist). Fenêtre : 90 jours.
with p as (select now() jetzt, now() - interval '90 days' von),
kv as (select k, public.zwilling_messung_kv(k) v from unnest(array['state:conf2','state:wa','state:ln','state:fuelreq','state:sonstige_antraege','state:nachtraege']) k),
iso as (select '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}'::text m),
-- 1 · die Entscheidungsliste : jeder Fall mit Anfang und Ende
regel(element, einheit, regel) as (values
  ('objektiv:entscheidung_2t','werktage','abwesenheit_offen'),('objektiv:entscheidung_2t','werktage','tausch_offen'),
  ('objektiv:blockiert_2t','tage','aufgabe_blockiert'),('objektiv:blockiert_2t','tage','aufgabe_ueberfaellig'),
  ('objektiv:abwesenheit_tag','tage','abwesenheit_offen'),
  ('objektiv:ruecklauf_2t','werktage','ln_ruecklauf_zu_pruefen'),('objektiv:ruecklauf_2t','werktage','ln_korrektur_angefordert'),('objektiv:ruecklauf_2t','werktage','ln_abgelehnt'),
  ('objektiv:beleg_48h','stunden','kraftstoff_offen'),('objektiv:nk_5t','werktage','nk_bewertung_offen'),
  ('relance:aufgabe_eskalation','stunden','aufgabe_ueberfaellig'),
  ('vorwarnung:nachweis','tage','nachweis_laeuft_ab'),('vorwarnung:fahrzeug_tuev_laeuft_ab#2','tage','fahrzeug_tuev_laeuft_ab'),('vorwarnung:fuehrerschein_laeuft_ab#2','tage','fuehrerschein_laeuft_ab'),
  ('vorwarnung:abfahrt','stunden','abwesenheit_offen'),('vorwarnung:abfahrt','stunden','tausch_offen')),
fakt as (select r.element, r.einheit, 'liste'::text quelle, f.erste_am a, f.geschlossen_am b
  from regel r join public.zwilling_fakten f on f.regel = r.regel, p where not f.geschuetzt and f.erste_am >= p.von),
-- 2 · Zusagen : gesendet (state:wa) → erste Antwort danach (state:conf2)
zus as (select pw.monday, (w.value #>> '{}')::timestamptz a,
    (select min((s.value ->> 'ts')::timestamptz) from jsonb_each(case when jsonb_typeof(c.v -> w.key -> 'schichten') = 'object' then c.v -> w.key -> 'schichten' else '{}'::jsonb end) s
      where s.value ->> 'ts' ~ iso.m and (s.value ->> 'ts')::timestamptz >= (w.value #>> '{}')::timestamptz) b
  from iso, (select v from kv where k = 'state:wa') wa cross join lateral jsonb_each(case when jsonb_typeof(wa.v) = 'object' then wa.v else '{}'::jsonb end) w
  cross join (select v from kv where k = 'state:conf2') c join public.plan_wochen pw on pw.monday is not null and left(w.key, length(pw.tag) + 1) = pw.tag || '_'
  where jsonb_typeof(w.value) = 'string' and (w.value #>> '{}') ~ iso.m),
-- 3 · Leistungsnachweise : Ende des Einsatztages → da ; Ende der Woche → da ; da → geprüft
ln as (select pw.monday + split_part(l.key, '|', 3)::int tag, pw.monday, (l.value ->> 'ts')::timestamptz da,
    case when l.value ->> 'pruefTs' ~ iso.m then (l.value ->> 'pruefTs')::timestamptz end gepr
  from iso, (select v from kv where k = 'state:ln') q cross join lateral jsonb_each(case when jsonb_typeof(q.v) = 'object' then q.v else '{}'::jsonb end) l
  join public.plan_wochen pw on pw.tag = split_part(l.key, '|', 1) and pw.monday is not null
  where split_part(l.key, '|', 3) ~ '^[0-6]$' and l.value ->> 'ts' ~ iso.m),
-- 4 · Tankbelege, 5 · Vorschüsse, 6 · Nachträge
tank as (select (b.value ->> 'createdAt')::timestamptz a, case when b.value ->> 'geprueftAm' ~ iso.m then (b.value ->> 'geprueftAm')::timestamptz end b
  from iso, (select v from kv where k = 'state:fuelreq') q cross join lateral jsonb_array_elements(case when jsonb_typeof(q.v -> 'belege') = 'array' then q.v -> 'belege' else '[]'::jsonb end) b
  where b.value ->> 'createdAt' ~ iso.m and b.value ->> 'status' in ('eingereicht','geprueft','abgelehnt') and coalesce(b.value ->> 'geloescht','') in ('','false')
    and (b.value ->> 'status' = 'eingereicht' or b.value ->> 'geprueftAm' ~ iso.m)),
beleg_da as (select (t.value ->> 'createdAt')::timestamptz a, (select min((b.value ->> 'createdAt')::timestamptz) from jsonb_array_elements(case when jsonb_typeof(q.v -> 'belege') = 'array' then q.v -> 'belege' else '[]'::jsonb end) b
      where b.value ->> 'transaktionId' = t.value ->> 'id' and b.value ->> 'createdAt' ~ iso.m and b.value ->> 'status' <> 'fehlt') b
  from iso, (select v from kv where k = 'state:fuelreq') q cross join lateral jsonb_array_elements(case when jsonb_typeof(q.v -> 'transaktionen') = 'array' then q.v -> 'transaktionen' else '[]'::jsonb end) t
  where t.value ->> 'createdAt' ~ iso.m and t.value ->> 'typ' is distinct from 'rueckzahlung' and coalesce(t.value ->> 'geloescht','') in ('','false')),
vor as (select (x.value ->> 'createdAt')::timestamptz a, case when x.value ->> 'entschiedenAm' ~ iso.m then (x.value ->> 'entschiedenAm')::timestamptz
      when x.value ->> 'status' = 'abgelehnt' and x.value ->> 'updatedAt' ~ iso.m then (x.value ->> 'updatedAt')::timestamptz end b, x.value ->> 'status' st
  from iso, (select v from kv where k = 'state:sonstige_antraege') q cross join lateral jsonb_array_elements(case when jsonb_typeof(q.v -> 'antraege') = 'array' then q.v -> 'antraege' else '[]'::jsonb end) x
  where x.value ->> 'typ' = 'vorschuss' and x.value ->> 'createdAt' ~ iso.m and coalesce(x.value ->> 'deletedAt','') = ''),
nach as (select max(ts) filter (where nach_status::text = 'eingereicht') a, min(ts) filter (where nach_status::text in ('genehmigt','abgelehnt','abgerechnet')) b from public.nachtrag_verlauf group by nachtrag_id),
alle as (
  select * from fakt
  union all select 'relance:bestaetigung', 'tage', 'zusagen', a, b from zus
  union all select 'relance:ln_nachweis', 'tage', 'ln', ((tag + 1)::timestamp at time zone 'Europe/Berlin'), da from ln
  union all select 'objektiv:ln_3t', 'werktage', 'ln', ((monday + 7)::timestamp at time zone 'Europe/Berlin'), da from ln
  union all select 'objektiv:ruecklauf_2t', 'werktage', 'ln_geprueft', da, gepr from ln
  union all select 'objektiv:beleg_48h', 'stunden', 'tankbelege_geprueft', a, b from tank
  union all select 'info:beleg_kommt', 'stunden', 'tankbelege_eingang', a, b from beleg_da
  union all select 'objektiv:vorschuss_2t', 'werktage', 'vorschuss', a, b from vor where b is not null or st in ('beantragt','offen','eingereicht','pruefung','rueckfrage')
  union all select 'relance:nachtrag', 'tage', 'nachtraege', a, b from nach where a is not null),
d as (select x.element, x.einheit, x.quelle, x.b is null offen,
    case x.einheit when 'werktage' then public.zwilling_werktage(x.a, greatest(x.a, coalesce(x.b, p.jetzt)))::numeric
      when 'stunden' then greatest(0, extract(epoch from coalesce(x.b, p.jetzt) - x.a) / 3600)::numeric
      else greatest(0, extract(epoch from coalesce(x.b, p.jetzt) - x.a) / 86400)::numeric end dauer
  from alle x, p where x.a >= p.von and x.a <= p.jetzt),
s(einheit, wert) as (select 'stunden', unnest(array[2,4,8,12,16,24,36,48,72,96,120,168,336]) union all select 'tage', unnest(array[1,2,3,4,5,7,10,14,21,30,45,60,90]) union all select 'werktage', unnest(array[1,2,3,4,5,6,7,8,10,15,20,30])),
zeit as (select d.element, d.einheit, d.quelle, count(*) filter (where not d.offen) fertig, count(*) filter (where d.offen) offen,
    round((percentile_cont(0.5) within group (order by d.dauer) filter (where not d.offen))::numeric, 1) mitte, round((percentile_cont(0.8) within group (order by d.dauer) filter (where not d.offen))::numeric, 1) p80,
    round((percentile_cont(0.95) within group (order by d.dauer) filter (where not d.offen))::numeric, 1) p95,
    (select jsonb_object_agg(z.wert, (select count(*) from d y where y.element = d.element and y.quelle = d.quelle and not y.offen and y.dauer < z.wert) order by z.wert) from s z where z.einheit = d.einheit) unter,
    (select jsonb_object_agg(z.wert, (select count(*) from d y where y.element = d.element and y.quelle = d.quelle and y.offen and y.dauer >= z.wert) order by z.wert) from s z where z.einheit = d.einheit) offen_ab
  from d group by 1, 2, 3),
-- 7 · wie lange eine Meldung wartet, bis sie jemand liest, je Art (für die Fristen der Störungen)
meld as (select n.typ, count(*) n, count(n.gelesen_am) gelesen, round((percentile_cont(0.5) within group (order by extract(epoch from n.gelesen_am - n.created_at) / 3600))::numeric, 1) mitte_std,
    round((percentile_cont(0.8) within group (order by extract(epoch from n.gelesen_am - n.created_at) / 3600))::numeric, 1) p80_std
  from public.notifications n, p where n.created_at >= p.von and n.typ !~* '(lohn|gehalt|vorschuss|krank)' and n.typ <> 'chat_nachricht' group by 1 having count(*) >= 3),
-- 8 · die Ziele je Profil : wie viele Fälle jeder Regel standen an jedem der letzten 28 Tage um Mitternacht offen
tage as (select generate_series(date_trunc('day', now()) - interval '27 days', date_trunc('day', now()), interval '1 day') t),
stand as (select r.regel, t.t, count(f.id) filter (where f.erste_am <= t.t and (f.geschlossen_am is null or f.geschlossen_am > t.t)) n
  from tage t cross join (select distinct regel from public.zwilling_fakten where regel is not null and not geschuetzt) r left join public.zwilling_fakten f on f.regel = r.regel and not f.geschuetzt group by 1, 2),
ziel as (select regel, min(n) kleinste, round((percentile_cont(0.25) within group (order by n))::numeric, 1) gute_tage, round((percentile_cont(0.5) within group (order by n))::numeric, 1) mitte, max(n) groesste,
    (array_agg(n order by t desc))[1] heute, count(*) filter (where n = 0) tage_null, jsonb_agg(n order by t) reihe from stand group by 1),
-- 8b · wie viele Tage vor dem Montag der Woche : Plan gesendet, Antwort da
vorlauf as (select x.w tage, count(*) filter (where ((z.monday::timestamp at time zone 'Europe/Berlin') - z.a) >= make_interval(days => x.w)) gesendet, count(*) filter (where ((z.monday::timestamp at time zone 'Europe/Berlin') - z.b) >= make_interval(days => x.w)) beantwortet, count(*) alle
  from zus z, p, generate_series(0, 7) x(w) where z.a >= p.von group by 1),
-- 9 · wie alt die letzte Messung der offenen Fälle gerade ist
frisch as (select count(*) n, round((percentile_cont(0.5) within group (order by extract(epoch from now() - letzte_am) / 3600))::numeric, 1) mitte_std, round((percentile_cont(0.95) within group (order by extract(epoch from now() - letzte_am) / 3600))::numeric, 1) p95_std,
    count(*) filter (where now() - letzte_am > interval '24 hours') ueber_24 from public.zwilling_fakten where offen and not geschuetzt)
select jsonb_build_object('am', to_char(now() at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI'), 'tage', 90, 'liste_seit', (select min(erste_am)::date from public.zwilling_fakten),
  'zeiten', (select jsonb_agg(to_jsonb(z) order by z.element, z.quelle) from zeit z), 'meldungen', (select jsonb_agg(jsonb_build_array(typ, n, gelesen, mitte_std, p80_std) order by n desc) from meld),
  'ziele', (select jsonb_agg(jsonb_build_array(regel, kleinste, gute_tage, mitte, groesste, heute, tage_null, reihe) order by regel) from ziel), 'vorlauf', (select jsonb_agg(jsonb_build_array(tage, gesendet, beantwortet, alle) order by tage) from vorlauf), 'frische', (select to_jsonb(f) from frisch f),
  'fristen', (select jsonb_agg(jsonb_build_array(art, element, portee, wert, einheit) order by art, element) from public.zwilling_frist where aktiv)) ergebnis;
