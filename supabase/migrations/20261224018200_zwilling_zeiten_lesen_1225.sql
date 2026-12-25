-- =============================================================================
-- 20261224018200 · Z1 (25.12.2026, compte 4) — COMBIEN DE TEMPS LES CHOSES PRENNENT VRAIMENT (ordre du Chef : « tt les parametres doivent etre bien regler »).
-- ÉCRITE SEULEMENT : COORD la pose.
--
-- L'onglet « Schwellen » du Regler propose une valeur, sa raison, « Übernehmen » : jusqu'ici seulement pour les étapes des Abläufe. Il lui manquait la mesure des
-- autres délais. UNE fonction neuve, en LECTURE : zwilling_zeiten_lesen_1225() → des nombres sur 90 jours, et rien d'autre.
--   zeiten      par délai : combien de cas finis, combien encore ouverts, combien finis AVANT chaque valeur possible (« unter »), combien ouverts au-delà (« offen_ab »).
--               Règle de l'app : un cas est en retard quand son âge atteint la valeur. Sources : la liste de décisions (zwilling_fakten), les Zusagen (envoi du plan →
--               première réponse), les Leistungsnachweise (jour → reçu → contrôlé), les Tankbelege, les Vorschüsse, les Nachträge, les cloches par sorte.
--   ziele       par règle, le nombre de cas ouverts chacun des 28 derniers jours ; ziele_spaet : pareil, seulement ceux en retard, par objectif.
--   vorlauf     combien de plans étaient envoyés, et confirmés, n jours avant le lundi.   frische : l'âge des dernières mesures.
--   fristen, profilziele : ce qui est réglé aujourd'hui.
-- Jamais un nom, un identifiant ni un montant. Les faits protégés ne comptent pas. Les Vorschüsse : seulement pour la Geschäftsführung et l'Administrator.
-- Garde : celle du Regler (bureau, clé zwilling:regler_1213). ADDITIF : aucune table, aucune fonction existante touchée. Rejouable.
-- INVERSE : supabase/rollback/20261224018200_zwilling_zeiten_lesen_1225_inverse.sql
-- BANC : src/modules/zwillingRegler/q2rest/__tests__/zeiten-lesen-1225-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_zeiten_lesen_1225()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_leitung boolean;
  v_antwort jsonb;
begin
  ich := public.zwilling_regler_garde();
  v_leitung := public.zwilling_regler_leitung(ich) is not null;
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
    union all select 'objektiv:vorschuss_2t', 'werktage', 'vorschuss', a, b from vor where v_leitung and (b is not null or st in ('beantragt','offen','eingereicht','pruefung','rueckfrage'))
    union all select 'relance:nachtrag', 'tage', 'nachtraege', a, b from nach where a is not null
    -- 7 · die Meldungen, je Art : bis sie erledigt sind (bestätigt oder nach dem Klick zurückgezogen), nicht nur gelesen
    union all select 'signal:' || n.typ, u.einheit, 'meldungen', n.created_at, least(n.zurueckgezogen_am, n.bestaetigt_am)
      from p, public.notifications n cross join (values ('stunden'), ('werktage'), ('tage')) u(einheit)
     where n.created_at >= p.von and n.typ !~* '(lohn|gehalt|vorschuss|krank)' and n.typ <> 'chat_nachricht'),
  d as (select x.element, x.einheit, x.quelle, x.b is null offen,
      case x.einheit when 'werktage' then ((e.n / 7 - v.n / 7) * 5 + least(e.n % 7 + 1, 5) - least(v.n % 7 + 1, 5))::numeric   -- wie zwilling_werktage : die Werktage nach dem ersten Tag, bis zum letzten (gerechnet, nicht aufgezählt)
       
        when 'stunden' then greatest(0, extract(epoch from coalesce(x.b, p.jetzt) - x.a) / 3600)::numeric
        else greatest(0, extract(epoch from coalesce(x.b, p.jetzt) - x.a) / 86400)::numeric end dauer
    from alle x cross join p
      cross join lateral (select (x.a at time zone 'Europe/Berlin')::date - date '2001-01-01' n) v
      cross join lateral (select (greatest(x.a, coalesce(x.b, p.jetzt)) at time zone 'Europe/Berlin')::date - date '2001-01-01' n) e
     where x.a >= p.von and x.a <= p.jetzt),
  s(einheit, wert) as (select 'stunden', unnest(array[2,4,8,12,16,24,36,48,72,96,120,168,336]) union all select 'tage', unnest(array[1,2,3,4,5,7,10,14,21,30,45,60,90]) union all select 'werktage', unnest(array[1,2,3,4,5,6,7,8,10,15,20,30])),
  grund as (select element, einheit, quelle, count(*) filter (where not offen) fertig, count(*) filter (where offen) offen from d group by 1, 2, 3),
  stufen as (select d.element, d.einheit, d.quelle, s.wert, count(*) filter (where not d.offen and d.dauer < s.wert) u, count(*) filter (where d.offen and d.dauer >= s.wert) o from d join s on s.einheit = d.einheit group by 1, 2, 3, 4),
  zeit as (select g.*, x.unter, x.offen_ab from grund g join (select element, einheit, quelle, jsonb_object_agg(wert, u) unter, jsonb_object_agg(wert, o) offen_ab from stufen group by 1, 2, 3) x using (element, einheit, quelle)),
  -- 8 · die Ziele je Profil : wie viele Fälle jeder Regel standen an jedem der letzten 28 Tage um Mitternacht offen
  tage as (select generate_series(date_trunc('day', now()) - interval '27 days', date_trunc('day', now()), interval '1 day') t),
  stand as (select r.regel, t.t, count(f.id) filter (where f.erste_am <= t.t and (f.geschlossen_am is null or f.geschlossen_am > t.t)) n
    from tage t cross join (select distinct regel from public.zwilling_fakten where regel is not null and not geschuetzt) r left join public.zwilling_fakten f on f.regel = r.regel and not f.geschuetzt group by 1, 2),
  ziel as (select regel, jsonb_agg(n order by t) reihe from stand group by 1),
  -- 8a · dasselbe, nur was an dem Tag schon über der eingestellten Frist lag (das zählt der Zwilling gegen das Ziel)
  frist as (select e.element, coalesce((select f.wert from public.zwilling_frist f where f.aktiv and f.portee = 'firma' and f.art = 'objektiv' and 'objektiv:' || f.element = e.element and f.einheit = e.einheit), e.hier) wert, e.einheit
    from (values ('objektiv:entscheidung_2t','werktage',2),('objektiv:blockiert_2t','tage',2),('objektiv:abwesenheit_tag','tage',1),('objektiv:ruecklauf_2t','werktage',2),('objektiv:beleg_48h','stunden',48),('objektiv:nk_5t','werktage',5)) e(element, einheit, hier)),
  spaet as (select f.element, t.t, count(z.id) filter (where z.erste_am <= t.t and (z.geschlossen_am is null or z.geschlossen_am > t.t)
        and case f.einheit when 'werktage' then public.zwilling_werktage(z.erste_am, t.t) >= f.wert when 'stunden' then extract(epoch from t.t - z.erste_am) / 3600 >= f.wert else extract(epoch from t.t - z.erste_am) / 86400 >= f.wert end) n
    from frist f cross join tage t left join (select r.element, k.id, k.erste_am, k.geschlossen_am from regel r join public.zwilling_fakten k on k.regel = r.regel and not k.geschuetzt) z on z.element = f.element group by 1, 2),
  spaet_ziel as (select element, jsonb_agg(n order by t) reihe from spaet group by 1),
  -- 8b · wie viele Tage vor dem Montag der Woche : Plan gesendet, Antwort da
  vorlauf as (select x.w tage, count(*) filter (where ((z.monday::timestamp at time zone 'Europe/Berlin') - z.a) >= make_interval(days => x.w)) gesendet, count(*) filter (where ((z.monday::timestamp at time zone 'Europe/Berlin') - z.b) >= make_interval(days => x.w)) beantwortet, count(*) alle
    from zus z, p, generate_series(0, 7) x(w) where z.a >= p.von group by 1),
  -- 9 · wie alt die letzte Messung der offenen Fälle gerade ist
  frisch as (select count(*) n, round((percentile_cont(0.95) within group (order by extract(epoch from now() - letzte_am) / 3600))::numeric, 1) p95_std,
      count(*) filter (where now() - letzte_am > interval '24 hours') ueber_24 from public.zwilling_fakten where offen and not geschuetzt)
  select jsonb_build_object('am', now(), 'tage', 90, 'liste_seit', (select min(erste_am)::date from public.zwilling_fakten),
    'zeiten', (select jsonb_agg(to_jsonb(z) order by z.element, z.quelle) from zeit z), 'ziele', (select jsonb_object_agg(regel, reihe) from ziel), 'ziele_spaet', (select jsonb_object_agg(element, reihe) from spaet_ziel),
    'profilziele', (select jsonb_agg(jsonb_build_array(profil, ziel, wert, geaendert_von is null) order by profil, ziel) from public.zwilling_profilziel_soll where aktiv), 'vorlauf', (select jsonb_agg(jsonb_build_array(tage, gesendet, beantwortet, alle) order by tage) from vorlauf), 'frische', (select to_jsonb(f) from frisch f),
    'fristen', (select jsonb_agg(jsonb_build_array(art, element, portee, wert, einheit) order by art, element) from public.zwilling_frist where aktiv))
  into v_antwort;
  return v_antwort;
end;
$$;
revoke all on function public.zwilling_zeiten_lesen_1225() from public, anon;
grant execute on function public.zwilling_zeiten_lesen_1225() to authenticated, service_role;
