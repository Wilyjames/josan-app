-- Z4 (24.12.2026, demandé par COORD4) — LECTURE SEULE, à jouer par COORD2 : combien de jours Krank tombent sur un jour où une Schicht était prévue,
-- du 01.11.2026 à aujourd'hui (Berlin). Rend une ligne de NOMBRES : aucun nom, aucun identifiant, aucun montant.
-- Un jour = une personne et une date, compté une fois. Schicht « Storniert » ou « Ausfallschicht » : pas comptée. Nuit : la Schicht touche 22:00 à 06:00.
-- Feiertag : aucun de la liste standard entre le 01.11. et le 24.12. ; ceux d'un autre Bundesland (01.11., 18.11.) sont comptés à part, « à regarder ».
-- LIMITE : si la personne a été retirée du plan après la Krankmeldung, le jour manque ici. Le nombre est donc un minimum.
begin transaction read only;
with krank as (
  select distinct nullif(btrim(coalesce(nullif(btrim(e ->> 'maId'), ''), e ->> 'mitarbeiterId', '')), '') as mk,
         lower(regexp_replace(btrim(coalesce(e ->> 'name', '')), '\s+', ' ', 'g')) as nk,
         public.zwilling_datum_sicher(left(e ->> 'von', 10)) as von,
         public.zwilling_datum_sicher(left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von'), 10)) as bis
    from public.app_state s cross join lateral jsonb_array_elements(case when jsonb_typeof(public.zwilling_q6_json(s.value)) = 'array' then public.zwilling_q6_json(s.value) else '[]'::jsonb end) e
   where s.key = 'state:antraege' and e ->> 'typ' = 'krank' and e ->> 'status' = 'genehmigt' and coalesce(e ->> 'deletedAt', '') = ''
), woche as (
  select public._uk_js_berlin_tag(substring(s.value from '"monday"\s*:\s*"([^"]*)"')) as mo, public.zwilling_q6_json(s.value) as w
    from public.app_state s where s.key like 'plan:week:%'
), zelle as (
  select w.mo + g.d as tag, z.r -> g.d as c, coalesce(b.x -> 'd' -> g.d ->> 0, '') as uhr, coalesce(b.x -> 'd' -> g.d ->> 6, '') as status
    from woche w cross join lateral jsonb_array_elements(case when jsonb_typeof(w.w -> 'blocks') = 'array' then w.w -> 'blocks' else '[]'::jsonb end) b(x)
    cross join generate_series(0, 6) g(d)
    cross join lateral jsonb_array_elements(case when jsonb_typeof(b.x -> 'p') = 'array' then b.x -> 'p' else '[]'::jsonb end) z(r)
   where w.mo between date '2026-10-26' and (now() at time zone 'Europe/Berlin')::date and jsonb_typeof(z.r) = 'array' and jsonb_typeof(z.r -> g.d) = 'array'
     and coalesce(btrim(b.x -> 't' ->> g.d), '') <> ''
), treffer as (
  select coalesce(k.mk, k.nk) as wer, z.tag, bool_or(u.a is not null and (u.a >= '22:00' or u.a < '06:00' or u.b > '22:00' or u.b < u.a)) as nacht, bool_or(u.a is null) as ohne_uhr
    from krank k join zelle z on z.tag between greatest(k.von, date '2026-11-01') and least(k.bis, (now() at time zone 'Europe/Berlin')::date)
     and z.status <> 'Storniert' and z.status !~* '^Ausfallschicht'
     and case when k.mk is not null then btrim(coalesce(z.c ->> 4, '')) = k.mk or btrim(coalesce(z.c ->> 5, '')) = k.mk
              else k.nk <> '' and k.nk in (lower(regexp_replace(btrim(coalesce(z.c ->> 1, '')), '\s+', ' ', 'g')), lower(regexp_replace(btrim(coalesce(z.c ->> 2, '')), '\s+', ' ', 'g'))) end
    cross join lateral (select lpad(replace((regexp_match(z.uhr, '(\d{1,2}[:.]\d{2})\s*[-–]'))[1], '.', ':'), 5, '0') a, lpad(replace((regexp_match(z.uhr, '[-–]\s*(\d{1,2}[:.]\d{2})'))[1], '.', ':'), 5, '0') b) u
   group by 1, 2
)
select count(*) as krank_tage_mit_schicht,
       count(*) filter (where extract(isodow from tag) in (6, 7)) as davon_samstag_oder_sonntag,
       count(*) filter (where extract(isodow from tag) = 7) as davon_sonntag,
       count(*) filter (where nacht) as davon_nacht,
       count(*) filter (where nacht or extract(isodow from tag) = 7) as davon_mit_moeglichem_zuschlag,
       count(*) filter (where tag in (date '2026-11-01', date '2026-11-18')) as feiertag_nur_in_manchen_laendern,
       count(*) filter (where ohne_uhr) as uhrzeit_nicht_lesbar,
       count(distinct wer) as personen
  from treffer;
rollback;
