-- Z4 · 24.12.2026 — COMBIEN DE CLOCHES SE RETIRERAIENT, PAR SORTE, avant de poser 20261224006300 et 20261224007100. SELECT seuls, des COMPTES, aucun nom, aucune id.

-- @1 Dokument läuft ab, 20261224006300 et 20261224007100 ensemble : par raison. Attendu : environ 680 « steht schon mit Namen da » (les copies sans nom, 007100) et 350 « nächste Stufe hat geklingelt » (006300).
select raison.grund, count(*) cloches from (
  with t as (select coalesce(null::date, (now() at time zone 'Europe/Berlin')::date) as heute),
  d as (
    select x.id, x.mitarbeiter_id, x.typ_id, x.ablauf_am, x.deleted_at, coalesce(nullif(x.source_key, ''), x.id::text) as kv
      from public.ma_dokumente x where null::uuid is null or x.mitarbeiter_id = null::uuid
  ), n as (
    select g.id, g.empfaenger_id, g.typ, g.created_at, g.text, d.id as dok, d.mitarbeiter_id, d.typ_id, d.ablauf_am, d.deleted_at,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$' then left(split_part(g.quelle_id, ':', 3), 10) end as sagt,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$' then split_part(g.quelle_id, ':', 1) else 'ohne' end as art,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:abgelaufen$' then -1
                when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:\d{1,4}$' then split_part(g.quelle_id, ':', 4)::int
                when g.text ~ 'läuft in \d{1,4} Tagen ab' then substring(g.text from 'läuft in (\d{1,4}) Tagen ab')::int end as stufe
      from public.notifications g
      join d on d.kv = split_part(g.quelle_id, ':', 2) and g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$'
     where g.typ = 'dokument_ablauf' and g.zurueckgezogen_am is null
    union all
    select g.id, g.empfaenger_id, g.typ, g.created_at, g.text, d.id, d.mitarbeiter_id, d.typ_id, d.ablauf_am, d.deleted_at, null, 'ohne',
           case when g.text ~ 'läuft in \d{1,4} Tagen ab' then substring(g.text from 'läuft in (\d{1,4}) Tagen ab')::int end
      from public.notifications g join d on d.id = g.ref_id and g.ref_tabelle = 'ma_dokumente'
     where g.typ in ('dokument_ablauf', 'eskalation_dokument_ablauf') and g.zurueckgezogen_am is null and coalesce(g.quelle_id, '') !~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$'
  ), u as (
    select n.id, case
        when n.deleted_at is not null then 'Dokument gelöscht'
        when n.sagt is not null and n.sagt is distinct from coalesce(n.ablauf_am::text, '') then 'anderes Datum'
        when exists (select 1 from public.mitarbeiter m, t where m.id = n.mitarbeiter_id and (m.deleted_at is not null or not m.aktiv or m.austritt < t.heute)) then 'Person ausgetreten'
        when exists (select 1 from public.ma_dokumente y, t where y.mitarbeiter_id = n.mitarbeiter_id and y.typ_id = n.typ_id and y.id <> n.dok and y.deleted_at is null
                        and (y.ablauf_am is null or (y.ablauf_am > n.ablauf_am and y.ablauf_am >= t.heute))
                        and coalesce(y.daten -> 'pruefung' ->> 'status', case when y.created_at < '2026-08-04' then 'geprueft' end) = 'geprueft') then 'Dokument erneuert'
        when exists (select 1 from n z where z.dok = n.dok and z.empfaenger_id = n.empfaenger_id and z.typ = n.typ and z.art = n.art and z.id <> n.id and z.stufe < n.stufe) then 'nächste Stufe hat geklingelt'
        when n.stufe >= 0 and n.text ~ 'läuft in \d{1,4} Tagen ab' and n.ablauf_am < (select t.heute from t) then 'der Tag ist vorbei' end as grund
      from n
  ), k as (   -- die Kopien nennen kein Dokument : ihr Tag ist der Tag, an dem sie kamen, plus N ; die Glocke mit Namen trägt genau diesen Tag und diese Stufe
    select g.id, g.empfaenger_id, s.n, (g.created_at at time zone 'Europe/Berlin')::date + s.n::int as ende
      from public.notifications g, lateral (select substring(g.text from 'läuft in (\d{1,4}) Tagen ab') as n) s
     where (null::uuid is null or null::uuid = '00000000-0000-0000-0000-000000000000') and g.typ in ('dokument_ablauf', 'eskalation_dokument_ablauf') and g.zurueckgezogen_am is null
       and g.ref_id is null and g.quelle_id ~ '^[0-9a-f]{8}-[0-9a-f-]{27}:sv2:' and s.n is not null
  )
  select u.id, u.grund from u where u.grund is not null
  union all
  select k.id, case when z.da then 'steht schon mit Namen da' else 'der Tag ist vorbei' end
    from k, lateral (select exists (select 1 from public.notifications y where y.empfaenger_id = k.empfaenger_id and y.typ = 'dokument_ablauf' and y.quelle_id like 'dok-ablauf:%'
                                       and left(split_part(y.quelle_id, ':', 3), 10) = k.ende::text and split_part(y.quelle_id, ':', 4) = k.n) as da) z
   where z.da or k.ende < (select t.heute from t)
) raison group by 1 order by 2 desc;

-- @2 les cloches « Dokument läuft ab » qui resteraient ouvertes, par forme de nom
select left(regexp_replace(regexp_replace(n.quelle_id, '[0-9a-f]{8}-[0-9a-f-]{27}', 'U', 'g'), '\d+', '9', 'g'), 24) forme, count(*) from public.notifications n where n.typ = 'dokument_ablauf' and n.zurueckgezogen_am is null
   and n.id not in (select w.id from (
  with t as (select coalesce(null::date, (now() at time zone 'Europe/Berlin')::date) as heute),
  d as (
    select x.id, x.mitarbeiter_id, x.typ_id, x.ablauf_am, x.deleted_at, coalesce(nullif(x.source_key, ''), x.id::text) as kv
      from public.ma_dokumente x where null::uuid is null or x.mitarbeiter_id = null::uuid
  ), n as (
    select g.id, g.empfaenger_id, g.typ, g.created_at, g.text, d.id as dok, d.mitarbeiter_id, d.typ_id, d.ablauf_am, d.deleted_at,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$' then left(split_part(g.quelle_id, ':', 3), 10) end as sagt,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$' then split_part(g.quelle_id, ':', 1) else 'ohne' end as art,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:abgelaufen$' then -1
                when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:\d{1,4}$' then split_part(g.quelle_id, ':', 4)::int
                when g.text ~ 'läuft in \d{1,4} Tagen ab' then substring(g.text from 'läuft in (\d{1,4}) Tagen ab')::int end as stufe
      from public.notifications g
      join d on d.kv = split_part(g.quelle_id, ':', 2) and g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$'
     where g.typ = 'dokument_ablauf' and g.zurueckgezogen_am is null
    union all
    select g.id, g.empfaenger_id, g.typ, g.created_at, g.text, d.id, d.mitarbeiter_id, d.typ_id, d.ablauf_am, d.deleted_at, null, 'ohne',
           case when g.text ~ 'läuft in \d{1,4} Tagen ab' then substring(g.text from 'läuft in (\d{1,4}) Tagen ab')::int end
      from public.notifications g join d on d.id = g.ref_id and g.ref_tabelle = 'ma_dokumente'
     where g.typ in ('dokument_ablauf', 'eskalation_dokument_ablauf') and g.zurueckgezogen_am is null and coalesce(g.quelle_id, '') !~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$'
  ), u as (
    select n.id, case
        when n.deleted_at is not null then 'Dokument gelöscht'
        when n.sagt is not null and n.sagt is distinct from coalesce(n.ablauf_am::text, '') then 'anderes Datum'
        when exists (select 1 from public.mitarbeiter m, t where m.id = n.mitarbeiter_id and (m.deleted_at is not null or not m.aktiv or m.austritt < t.heute)) then 'Person ausgetreten'
        when exists (select 1 from public.ma_dokumente y, t where y.mitarbeiter_id = n.mitarbeiter_id and y.typ_id = n.typ_id and y.id <> n.dok and y.deleted_at is null
                        and (y.ablauf_am is null or (y.ablauf_am > n.ablauf_am and y.ablauf_am >= t.heute))
                        and coalesce(y.daten -> 'pruefung' ->> 'status', case when y.created_at < '2026-08-04' then 'geprueft' end) = 'geprueft') then 'Dokument erneuert'
        when exists (select 1 from n z where z.dok = n.dok and z.empfaenger_id = n.empfaenger_id and z.typ = n.typ and z.art = n.art and z.id <> n.id and z.stufe < n.stufe) then 'nächste Stufe hat geklingelt'
        when n.stufe >= 0 and n.text ~ 'läuft in \d{1,4} Tagen ab' and n.ablauf_am < (select t.heute from t) then 'der Tag ist vorbei' end as grund
      from n
  ), k as (   -- die Kopien nennen kein Dokument : ihr Tag ist der Tag, an dem sie kamen, plus N ; die Glocke mit Namen trägt genau diesen Tag und diese Stufe
    select g.id, g.empfaenger_id, s.n, (g.created_at at time zone 'Europe/Berlin')::date + s.n::int as ende
      from public.notifications g, lateral (select substring(g.text from 'läuft in (\d{1,4}) Tagen ab') as n) s
     where (null::uuid is null or null::uuid = '00000000-0000-0000-0000-000000000000') and g.typ in ('dokument_ablauf', 'eskalation_dokument_ablauf') and g.zurueckgezogen_am is null
       and g.ref_id is null and g.quelle_id ~ '^[0-9a-f]{8}-[0-9a-f-]{27}:sv2:' and s.n is not null
  )
  select u.id, u.grund from u where u.grund is not null
  union all
  select k.id, case when z.da then 'steht schon mit Namen da' else 'der Tag ist vorbei' end
    from k, lateral (select exists (select 1 from public.notifications y where y.empfaenger_id = k.empfaenger_id and y.typ = 'dokument_ablauf' and y.quelle_id like 'dok-ablauf:%'
                                       and left(split_part(y.quelle_id, ':', 3), 10) = k.ende::text and split_part(y.quelle_id, ':', 4) = k.n) as da) z
   where z.da or k.ende < (select t.heute from t)
) w) and n.quelle_id not like 'dok-ablauf%' group by 1 order by 2 desc limit 12;

-- @3 20261224007100 (les autres) : par sorte, chez qui, et raison
with g as (select ((now() at time zone 'Europe/Berlin') - interval '12 hours')::date as grenze),
b as (select (select nullif(x.value, '')::jsonb from public.app_state x where x.key = 'state:antraege') a, (select nullif(x.value, '')::jsonb from public.app_state x where x.key = 'state:sonstige_antraege') s),
e as (select 'antrag:' || split_part(j.v ->> 'id', ':', 1) q, j.v ->> 'status' st, j.v ->> 'geloescht' = 'true' weg, coalesce(j.v ->> 'typ', '') art, left(coalesce(nullif(j.v ->> 'bis', ''), j.v ->> 'von', '9999'), 10) bis
        from b, jsonb_array_elements((case when jsonb_typeof(b.a) = 'object' then b.a -> 'antraege' else b.a end) || (case when jsonb_typeof(b.s) = 'object' then b.s -> 'antraege' else b.s end)) j(v) where coalesce(j.v ->> 'id', '') <> ''),
z as (select e.q, count(*) n, min(case when e.weg then 'gelöscht' when e.st in ('zurueckgezogen', 'storniert', 'entfallen') then 'zurückgenommen' when e.st = 'abgelehnt' or (e.st in ('genehmigt', 'umgesetzt', 'erledigt', 'abgezogen')
        and (e.art <> 'krank' or e.bis < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD'))) then 'entschieden' end) wort from e group by 1),
x as (select n.id, n.typ, n.gelesen_am, split_part(coalesce(n.an, ''), ':', 1) || case when n.an = 'dispo:lohn' then ':lohn' else '' end chez, case
        when n.an = 'dispo:lohn' then case when n.typ = 'antrag_neu' and n.quelle_id like 'antrag:%' then (select case when z.q is null and n.created_at < now() - interval '7 days' then 'demande disparue' when z.n = 1 then 'demande ' || z.wort end from (select 1) o left join z on z.q = public.signal_antrag_sache(n.quelle_id)) end
        when n.typ in ('schicht_entfernt', 'schicht_aenderung', 'baustelle_storniert', 'zuweisung_status') and public.signal_einsatz_tag(n.ziel) < g.grenze then 'Schicht passée'
        when n.typ = 'abwesenheit_konflikt' then (select case when max(make_date(r[3]::int, r[2]::int, r[1]::int)) < g.grenze then 'jour passé' end from regexp_matches(n.text, '(?:am|·) (\d{2})\.(\d{2})\.(\d{4})(?!\d)', 'g') r)
        when n.typ = 'baustelle_geloescht' and n.an like 'ma:%' then (select case when max(make_date(case when length(r[3]) = 2 then 2000 else 0 end + r[3]::int, r[2]::int, r[1]::int)) < g.grenze then 'semaines passées' end from regexp_matches(n.quelle_id, '-\s*(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})(?!\d)', 'g') r)
        when n.created_at >= now() - interval '14 days' or n.bestaetigt_am is not null then null
        when n.typ = 'schicht_erfasst' and n.an like 'ma:%' then 'simple information, plus de 14 jours'
        when n.an like 'dispo:%' and (n.typ = 'dokument_unterschrieben_zurueck' or (n.prioritaet::text = 'info' and exists (select 1 from public.signal_namen_1223() k where k.typ = n.typ and k.auskunft))) then 'simple information, plus de 14 jours' end raison
      from public.notifications n, g where n.zurueckgezogen_am is null)
select x.typ, x.chez, x.raison, count(*) cloches, count(x.gelesen_am) lues from x where x.raison is not null group by 1, 2, 3 order by 4 desc;

-- @4 des mêmes sortes, ce qui resterait ouvert : jour à venir, ou aucun jour lisible
with g as (select ((now() at time zone 'Europe/Berlin') - interval '12 hours')::date as grenze),
b as (select (select nullif(x.value, '')::jsonb from public.app_state x where x.key = 'state:antraege') a, (select nullif(x.value, '')::jsonb from public.app_state x where x.key = 'state:sonstige_antraege') s),
e as (select 'antrag:' || split_part(j.v ->> 'id', ':', 1) q, j.v ->> 'status' st, j.v ->> 'geloescht' = 'true' weg, coalesce(j.v ->> 'typ', '') art, left(coalesce(nullif(j.v ->> 'bis', ''), j.v ->> 'von', '9999'), 10) bis
        from b, jsonb_array_elements((case when jsonb_typeof(b.a) = 'object' then b.a -> 'antraege' else b.a end) || (case when jsonb_typeof(b.s) = 'object' then b.s -> 'antraege' else b.s end)) j(v) where coalesce(j.v ->> 'id', '') <> ''),
z as (select e.q, count(*) n, min(case when e.weg then 'gelöscht' when e.st in ('zurueckgezogen', 'storniert', 'entfallen') then 'zurückgenommen' when e.st = 'abgelehnt' or (e.st in ('genehmigt', 'umgesetzt', 'erledigt', 'abgezogen')
        and (e.art <> 'krank' or e.bis < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD'))) then 'entschieden' end) wort from e group by 1),
x as (select n.id, n.typ, n.gelesen_am, split_part(coalesce(n.an, ''), ':', 1) || case when n.an = 'dispo:lohn' then ':lohn' else '' end chez, case
        when n.an = 'dispo:lohn' then case when n.typ = 'antrag_neu' and n.quelle_id like 'antrag:%' then (select case when z.q is null and n.created_at < now() - interval '7 days' then 'demande disparue' when z.n = 1 then 'demande ' || z.wort end from (select 1) o left join z on z.q = public.signal_antrag_sache(n.quelle_id)) end
        when n.typ in ('schicht_entfernt', 'schicht_aenderung', 'baustelle_storniert', 'zuweisung_status') and public.signal_einsatz_tag(n.ziel) < g.grenze then 'Schicht passée'
        when n.typ = 'abwesenheit_konflikt' then (select case when max(make_date(r[3]::int, r[2]::int, r[1]::int)) < g.grenze then 'jour passé' end from regexp_matches(n.text, '(?:am|·) (\d{2})\.(\d{2})\.(\d{4})(?!\d)', 'g') r)
        when n.typ = 'baustelle_geloescht' and n.an like 'ma:%' then (select case when max(make_date(case when length(r[3]) = 2 then 2000 else 0 end + r[3]::int, r[2]::int, r[1]::int)) < g.grenze then 'semaines passées' end from regexp_matches(n.quelle_id, '-\s*(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})(?!\d)', 'g') r)
        when n.created_at >= now() - interval '14 days' or n.bestaetigt_am is not null then null
        when n.typ = 'schicht_erfasst' and n.an like 'ma:%' then 'simple information, plus de 14 jours'
        when n.an like 'dispo:%' and (n.typ = 'dokument_unterschrieben_zurueck' or (n.prioritaet::text = 'info' and exists (select 1 from public.signal_namen_1223() k where k.typ = n.typ and k.auskunft))) then 'simple information, plus de 14 jours' end raison
      from public.notifications n, g where n.zurueckgezogen_am is null)
select x.typ, x.chez, count(*) cloches from x where x.raison is null and x.typ in ('schicht_entfernt', 'schicht_aenderung', 'baustelle_storniert', 'zuweisung_status', 'abwesenheit_konflikt', 'baustelle_geloescht', 'antrag_neu', 'schicht_erfasst', 'dokument_unterschrieben', 'dokument_unterschrieben_zurueck') group by 1, 2 order by 3 desc;

-- @5 Kraftstoff au bureau : cloches ouvertes, par état réel de la demande ou du Beleg. « se retire » = ce que 20261224007100 fermerait
with f as (select nullif(a.value, '')::jsonb v from public.app_state a where a.key = 'state:fuelreq'),
q as (select e ->> 'id' id, coalesce(e ->> 'status', 'eingereicht') st, coalesce(e ->> 'geloescht', '') = 'true' weg from f, jsonb_array_elements(f.v -> 'anfragen') e),
b as (select e ->> 'id' id, coalesce(e ->> 'status', 'eingereicht') st, coalesce(e ->> 'geloescht', '') = 'true' weg, e ->> 'createdAt' am from f, jsonb_array_elements(f.v -> 'belege') e),
o as (select min(case when b.am ~ '^\d{4}-' then b.am::timestamptz else '-infinity'::timestamptz end) am from b where b.st = 'eingereicht' and not b.weg)
select n.typ, n.prioritaet::text prio, case when n.quelle_id ~ '^(ks-anfrage|tankbeleg-eingereicht|tankbeleg-ergaenzt):' then 'nomme la chose' else 'sans nom' end nom,
       coalesce(case when q.weg or b.weg then 'supprimé' else coalesce(q.st, b.st) end, case when n.quelle_id !~ '^(ks-anfrage|tankbeleg-eingereicht|tankbeleg-ergaenzt):' then case when n.created_at < coalesce(o.am, now()) - interval '1 day' then 'plus vieille que tout Beleg ouvert' else 'peut-être ouverte' end else 'introuvable' end) etat,
       case when n.typ = 'kraftstoff_anfrage' then coalesce((q.st <> 'eingereicht' or q.weg) and (n.prioritaet::text <> 'info' or n.created_at < now() - interval '14 days'), false)
            when b.id is not null then b.st <> 'eingereicht' or b.weg when n.quelle_id ~ '^tankbeleg-(eingereicht|ergaenzt):' then false else n.created_at < coalesce(o.am, now()) - interval '1 day' end se_retire, count(*) cloches, min(n.created_at)::date plus_ancienne
  from public.notifications n cross join o left join q on n.typ = 'kraftstoff_anfrage' and q.id = split_part(n.quelle_id, ':', 2) left join b on n.typ <> 'kraftstoff_anfrage' and n.quelle_id ~ '^tankbeleg-(eingereicht|ergaenzt):' and b.id = split_part(n.quelle_id, ':', 2)
 where n.zurueckgezogen_am is null and n.typ in ('kraftstoff_anfrage', 'tankbeleg_eingereicht', 'tankbeleg_ergaenzt') and n.an like 'dispo:%' and n.an <> 'dispo:lohn' group by 1, 2, 3, 4, 5 order by 6 desc;
