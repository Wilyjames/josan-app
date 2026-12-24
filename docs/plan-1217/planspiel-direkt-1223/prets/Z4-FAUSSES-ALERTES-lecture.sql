-- Z4 · 24.12.2026 — FAUSSES ALERTES, CÔTÉ PERSONNES : lectures de contrôle, règle par règle. SELECT seuls, des COMPTES, aucun nom, aucune id.
-- À jouer avant la pose de 20261224005600, puis après la pose et une heure plus tard. Les colonnes « faux_… » doivent tomber à 0 (sauf mention).

-- @0 empreintes, avant la pose (après, « egal » devient false, c'est normal ; la migration s'arrête toute seule si l'une diffère ; dans ce cas, rends-moi la valeur « lu »)
select x.name, md5(replace(p.prosrc, E'\r', '')) as lu, md5(replace(p.prosrc, E'\r', '')) = x.alt as egal
  from (values ('planungsfall_offen_erinnern', '97d811a806ced3ef6dd569da017927ea'), ('dokumente_ablauf_pruefen', 'e483e91a0bd702f95bfff72bfe04d703'), ('_au_fehlt_soll', '8ef1fd3659c2cee79b6ac5dbdb65549f')) x(name, alt)
  left join pg_proc p on p.proname = x.name and p.pronamespace = 'public'::regnamespace order by 1;

-- @1 toutes les règles des personnes : cas ouverts, jour passé, plus redits depuis 3 jours (= sans doute déjà réglés)
select z.regel, z.quelle, count(*) offen,
       count(*) filter (where substring(z.daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}') < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD')) tag_vorbei,
       count(*) filter (where z.frist < (now() at time zone 'Europe/Berlin')::date) frist_vorbei,
       count(*) filter (where z.letzte_am < now() - interval '3 days') seit_3_tagen_still, min(z.letzte_am)::date plus_ancien_redit
  from public.zwilling_fakten z
 where z.offen and (z.regel like 'ln\_%' or z.regel like 'lohn\_%' or z.regel like 'aufgabe\_%' or z.regel like 'nachweis%' or z.regel in ('ausfall', 'schicht_offen', 'schicht_unbestaetigt', 'schicht_problem', 'schicht_unbesetzt',
       'einweisung_fehlt', 'pflicht_vor_einsatz', 'abwesenheit_offen', 'krankmeldung', 'ma_nicht_planbar', 'dokument_auffaelligkeit', 'monat_nicht_abschliessbar', 'traeger_ohne_recht', 'verantwortlich_fehlt', 'problem_gemeldet',
       'bericht_kritisch', 'tausch_offen', 'kette_schritt_wartet', 'frist_droht', 'konto_fehlt'))
 group by 1, 2 order by 1, 2;

-- @2 Ausfall : ouverts, dont faux (jour passé) ; et ce que la nouvelle tâche a fermé, par raison
select count(*) filter (where z.offen) offen, count(*) filter (where z.offen and z.frist < (now() at time zone 'Europe/Berlin')::date) faux_jour_passe,
       count(*) filter (where z.daten ->> 'abschluss' = 'Der Tag ist vorbei') ferme_jour_passe, count(*) filter (where z.daten ->> 'abschluss' = 'Die Schicht findet nicht statt') ferme_storniert,
       count(*) filter (where z.daten ->> 'abschluss' = 'Es fehlt niemand mehr') ferme_personne_ne_manque
  from public.zwilling_fakten z where z.regel = 'ausfall';

-- @3 Planungsfall : ouverts, dont le jour de la Schicht est passé, et les cloches encore actives pour ceux-là
with f as (select x ->> 'id' id, make_date(2000 + m[3]::int, m[2]::int, m[1]::int) - 6 + (x ->> 'day')::int tag
             from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'array' then nullif(s.value, '')::jsonb else '[]'::jsonb end) x,
                  lateral regexp_match(coalesce(x ->> 'tag', ''), '^\d{2}\.\d{2}-(\d{2})\.(\d{2})\.(\d{2})$') m
            where s.key = 'state:planungsfaelle' and x ->> 'status' = 'offen' and m is not null and coalesce(x ->> 'day', '') ~ '^[0-6]$')
select count(*) ouverts, count(*) filter (where tag < (now() at time zone 'Europe/Berlin')::date) jour_passe,
       (select count(*) from public.notifications n where n.zurueckgezogen_am is null and n.quelle_id like 'planungsfall-offen:%'
           and exists (select 1 from f g where g.tag < (now() at time zone 'Europe/Berlin')::date and split_part(n.quelle_id, ':', 2) = g.id)) faux_cloches from f;

-- @4 Dokument läuft ab : pièces qui finissent sous 30 jours, dont déjà renouvelées (nouvelle pièce contrôlée) ou de personnes parties.
--    Ce sont des pièces, pas des cloches : ces deux nombres restent, mais ne sonnent plus après la pose.
with d as (select d.*, m.aktiv, m.austritt, m.deleted_at ma_weg from public.ma_dokumente d join public.mitarbeiter m on m.id = d.mitarbeiter_id
            where d.deleted_at is null and d.ablauf_am between (now() at time zone 'Europe/Berlin')::date and (now() at time zone 'Europe/Berlin')::date + 30)
select count(*) sous_30_jours, count(*) filter (where ma_weg is not null or not aktiv or austritt <= ablauf_am) personne_partie,
       count(*) filter (where exists (select 1 from public.ma_dokumente n where n.mitarbeiter_id = d.mitarbeiter_id and n.typ_id = d.typ_id and n.id <> d.id and n.deleted_at is null and (n.ablauf_am is null or n.ablauf_am > d.ablauf_am)
         and coalesce(n.daten -> 'pruefung' ->> 'status', case when n.created_at < '2026-08-04' then 'geprueft' end) = 'geprueft')) deja_renouvelees from d;

-- @5 AU fehlt : Krankmeldungen accordées des 30 derniers jours, dont celles où l'ancien calcul par le nom vise une autre personne, ou un nom double
with m as (select x ->> 'id' id, lower(btrim(x ->> 'name')) n, o from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'array' then nullif(s.value, '')::jsonb else '[]'::jsonb end) with ordinality y(x, o) where s.key = 'state:mitarbeiter'),
a as (select x ->> 'maId' ma, lower(btrim(x ->> 'name')) n from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'array' then nullif(s.value, '')::jsonb else '[]'::jsonb end) x
       where s.key = 'state:antraege' and x ->> 'typ' = 'krank' and x ->> 'status' = 'genehmigt' and left(x ->> 'bis', 10) >= to_char(now() at time zone 'Europe/Berlin' - interval '30 days', 'YYYY-MM-DD'))
select count(*) krank, count(*) filter (where nullif(a.ma, '') is not null and (select m.id from m where m.n = a.n order by m.o desc limit 1) is distinct from a.ma) faux_autre_personne,
       count(*) filter (where nullif(a.ma, '') is null and (select count(*) from m where m.n = a.n) > 1) nom_double_sans_numero from a;

-- @6 Feierabend fehlt (schicht_offen, part de P1) : ouverts, depuis plus de 2 et de 7 jours
select count(*) offen, count(*) filter (where z.frist < (now() at time zone 'Europe/Berlin')::date - 2) plus_de_2_jours, count(*) filter (where z.frist < (now() at time zone 'Europe/Berlin')::date - 7) plus_de_7_jours
  from public.zwilling_fakten z where z.regel = 'schicht_offen' and z.offen;

-- @7 Abwesenheit offen : demandes en attente, dont la période est déjà finie, dont la personne n'est plus là (à regarder, pas une faute prouvée)
with a as (select x from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'array' then nullif(s.value, '')::jsonb else '[]'::jsonb end) x
            where s.key = 'state:antraege' and x ->> 'status' in ('eingereicht', 'beantragt', 'in_pruefung', 'pruefung', 'rueckfrage') and coalesce(x ->> 'deletedAt', '') = '')
select x ->> 'typ' typ, count(*) en_attente, count(*) filter (where left(coalesce(nullif(x ->> 'bis', ''), x ->> 'von'), 10) < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD')) a_regarder_periode_finie,
       count(*) filter (where exists (select 1 from public.mitarbeiter m where m.source_key = x ->> 'maId' and (m.deleted_at is not null or not m.aktiv or m.austritt < (now() at time zone 'Europe/Berlin')::date))) a_regarder_personne_partie
  from a group by 1 order by 1;

-- @8 cloches ouvertes des personnes, par type
select n.typ, count(distinct n.quelle_id) cas, count(*) cloches, min(n.created_at)::date plus_ancienne, count(*) filter (where n.created_at < now() - interval '14 days') plus_de_14_jours
  from public.notifications n where n.zurueckgezogen_am is null and (n.typ like 'planungsfall%' or n.typ like 'au\_%' or n.typ like 'dokument%' or n.typ like 'schicht%' or n.typ like 'abwesenheit%' or n.typ like 'antrag%'
    or n.typ like 'einsatz%' or n.typ like 'ln\_%' or n.typ like 'tagesbericht%' or n.typ like 'nachweis%') group by 1 order by 1;
