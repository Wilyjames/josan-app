-- P1 · 24.12.2026 — FAUSSES ALERTES, CHOSES ET ARGENT : lectures de contrôle, règle par règle. SELECT seuls, des COMPTES, aucun nom, aucun montant, aucune id.
-- À jouer avant la pose (combien de faux aujourd'hui), puis après la pose et la nuit suivante (tout « faux » à 0).

-- @0 empreintes (corps en vigueur ; la migration 20261224005500 s'arrête si l'une diffère de « attendu »)
select x.name, md5(replace(p.prosrc, E'\r', '')) as lu, x.alt as attendu, md5(replace(p.prosrc, E'\r', '')) = x.alt as egal
  from (values ('_n3_lv_verbrauch_soll', 'bf00cea7d7126497405b3c4987221d08'), ('uk_fristen_soll', 'a658e39aff15ade1659cd2760c985fe1'), ('v2_befund_l2_ticken', '8729af3cfd0bc497626984dc5f1fd91c'),
    ('v2_ereignisse_r10_ticken', '2f862fcd226cfb6bec8ed10bb5fe87e1'), ('zwilling_fakt_letzter_tag', 'c25b50e46ebea0d10b23f5a12b4bf05a'), ('zwilling_tag_vorbei_schliessen', 'f9041d748aa44fe876d14d0e1302ccff')) x(name, alt)
  left join pg_proc p on p.proname = x.name and p.pronamespace = 'public'::regnamespace order by 1;

-- @1 toutes les règles : cas ouverts, et ceux dont le jour nommé est passé
select z.regel, count(*) offen, count(*) filter (where substring(z.daten ->> 'tag' from '^\d{4}-\d{2}-\d{2}') < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD')) tag_vorbei,
       count(*) filter (where z.frist < (now() at time zone 'Europe/Berlin')::date) frist_vorbei, min(z.letzte_am)::date plus_ancien_redit
  from public.zwilling_fakten z where z.offen and z.regel in ('rechnung_fehlt', 'rechnung_ueberfaellig', 'lv_alarm', 'lv_waechter', 'lv_knapp', 'stunden_ohne_lv', 'kraftstoff_offen', 'beleg_fehlt', 'fahrzeug_tuev_laeuft_ab',
    'fahrzeug_bedarf', 'panne', 'material_nicht_bereit', 'material_rueckgabe_ueberfaellig', 'material_defekt', 'bestand_niedrig', 'unterkunft_fehlt', 'unterkunft_weg', 'fahrt_nach_planaenderung', 'fahrer_fehlt')
 group by 1 order by 1;

-- @2 cloches ouvertes, par type
select n.typ, count(distinct n.quelle_id) cas, count(*) cloches, min(n.created_at)::date plus_ancienne
  from public.notifications n where n.zurueckgezogen_am is null and (n.typ like 'fz\_%' or n.typ like 'unterkunft\_%' or n.typ like 'material\_%' or n.typ like 'mat\_%' or n.typ like 'nachtrag%' or n.typ like 'kraftstoff%'
    or n.typ like 'tankbeleg%' or n.typ like 'fahrgemeinschaft%' or n.typ like 'rechnung%' or n.typ in ('lv_alarm')) group by 1 order by 1;

-- @3 Rechnung überfällig : dépassées selon le registre, dont fausses (avoir, argent tout reçu)
with r as (select x from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'rows') = 'array' then nullif(s.value, '')::jsonb -> 'rows' else '[]'::jsonb end) x where s.key = 'state:rechnreg'),
z as (select lower(btrim(coalesce(x ->> 'status', ''))) st, coalesce(public._mat_js_zahl(x -> 'netto'), 0) netto, coalesce(public._mat_js_zahl(x -> 'brutto'), 0) brutto, coalesce(public._mat_js_zahl(x -> 'eingB'), 0) eing_b,
             coalesce(public._mat_js_zahl(x -> 'eingNetto'), 0) eing_n, coalesce(public._mat_js_zahl(x -> 'offen'), 0) offen from r
       where left(x ->> 'faellig', 10) < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD') and coalesce(x ->> 'nichtMehrImRegister', 'false') in ('false', ''))
select count(*) filter (where st not like 'bez%' and st not like 'storn%') depassees, count(*) filter (where st not like 'bez%' and st not like 'storn%' and (st like '%gutschr%' or netto < 0 or brutto < 0 or eing_n < 0)) faux_avoir,
       count(*) filter (where st not like 'bez%' and st not like 'storn%' and netto >= 0 and ((brutto > 0 and eing_b >= brutto - 0.005) or (netto > 0 and eing_n >= netto - 0.005))) faux_argent_recu,
       count(*) filter (where st not like 'bez%' and st not like 'storn%' and netto > 0 and offen = 0 and eing_b = 0 and eing_n = 0) a_regarder_offen_vide from z;

-- @4 Fahrzeugbedarf : cloches ouvertes, dont celles d'une période entièrement passée
select count(distinct n.quelle_id) ouvertes, count(distinct n.quelle_id) filter (where substring(n.quelle_id from '\d{4}-\d{2}-\d{2}_(\d{4}-\d{2}-\d{2})') < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD')) faux_passees
  from public.notifications n where n.typ = 'fz_bedarf' and n.zurueckgezogen_am is null;

-- @5 LV : Lose en alarme, dont « über dem LV » alors que c'est juste plein, projets dont la fin est passée, Nachtrag déjà en route
with p as (select nullif(s.value, '')::jsonb v from public.app_state s where s.key = 'state:projekte'), n as (select nullif(s.value, '')::jsonb v from public.app_state s where s.key = 'state:nachtraege'),
a as (select x.o_basis, x.o_titel, x.o_text, split_part(x.o_basis, ':', 2) pid, split_part(x.o_basis, ':', 3) lid from p, public._n3_lv_verbrauch_soll(p.v, coalesce((select v from n), '[]'::jsonb)) x)
select count(*) lose_en_alarme, count(*) filter (where o_titel like '%über dem LV%' and o_text !~ 'Rest -') faux_juste_plein,
       count(*) filter (where exists (select 1 from p, jsonb_array_elements(p.v) y where y ->> 'id' = a.pid and left(y #>> '{zeitraum,bis}', 10) < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD'))) fin_du_projet_passee,
       count(*) filter (where exists (select 1 from n, jsonb_array_elements(n.v) y where y ->> 'ref' = 'lv:' || a.lid and y ->> 'status' in ('pruefung', 'eingereicht'))) nachtrag_en_route from a;

-- @6 Unterkunft : Mieten échues sans montant ; contrats qui finissent sous 60 jours, dont déjà prolongés
with z as (select x from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'zahlungen') = 'array' then nullif(s.value, '')::jsonb -> 'zahlungen' else '[]'::jsonb end) x where s.key = 'state:unterkunft_zahlungen'),
v as (select x ->> 'id' id, x ->> 'unterkunftId' u, left(x ->> 'von', 10) von, nullif(left(x ->> 'bis', 10), '') bis from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'vertraege') = 'array' then nullif(s.value, '')::jsonb -> 'vertraege' else '[]'::jsonb end) x
       where s.key = 'state:unterkunft_vertraege' and coalesce(x ->> 'status', '') not in ('Beendet', 'Storniert')),
e as (select * from v where bis ~ '^\d{4}-\d{2}-\d{2}$' and bis >= to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD') and bis <= to_char((now() at time zone 'Europe/Berlin') + interval '60 days', 'YYYY-MM-DD'))
select (select count(*) from z where left(x ->> 'faelligAm', 10) <= to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD') and left(x ->> 'faelligAm', 10) <> '' and coalesce(public._mat_js_zahl(x -> 'betragSoll'), 0) <= 0 and coalesce(public._mat_js_zahl(x -> 'betragIst'), 0) = 0) faux_miete_sans_montant,
       (select count(*) from e) contrats_finissent, (select count(*) from e where exists (select 1 from v w where w.id <> e.id and w.u = e.u and w.von <= to_char(e.bis::date + 1, 'YYYY-MM-DD') and w.von <> '' and (w.bis is null or w.bis > e.bis))) faux_deja_prolonges;

-- @7 Panne et Fahrer : cas ouverts, dont véhicule supprimé ou stillgelegt, dont Fahrt passée
with f as (select x ->> 'id' id, x ->> 'status' st from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'fahrzeuge') = 'array' then nullif(s.value, '')::jsonb -> 'fahrzeuge' else '[]'::jsonb end) x where s.key = 'state:fuhrpark')
select count(*) filter (where z.herkunft = 'panne') pannes, count(*) filter (where z.herkunft = 'panne' and not exists (select 1 from f where lower(f.id) = lower(z.objekt_ref))) faux_supprime,
       count(*) filter (where z.herkunft = 'panne' and exists (select 1 from f where lower(f.id) = lower(z.objekt_ref) and f.st = 'stillgelegt')) faux_stillgelegt,
       count(*) filter (where z.herkunft = 'fahrer_fehlt') fahrer, count(*) filter (where z.herkunft = 'fahrer_fehlt' and z.frist < (now() at time zone 'Europe/Berlin')::date) faux_fahrt_passee
  from public.zwilling_fakten z where z.offen and z.quelle = 'ereignis';

-- @8 Material : défauts ouverts, dont déjà réparés ou au rebut ; Mindestbestand en alarme
with b as (select x from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'bewegungen') = 'array' then nullif(s.value, '')::jsonb -> 'bewegungen' else '[]'::jsonb end) x where s.key = 'state:material'),
d as (select x ->> 'artikelId' art from b where coalesce(x ->> 'deletedAt', '') = '' group by 1 having sum(coalesce(public._mat_menge(x -> 'menge'), 0) * case when x ->> 'typ' = 'defekt_erledigt' then -1
       when x ->> 'typ' in ('rueckgabe', 'schaden') and x ->> 'zustand' = 'defekt' and not (x ->> 'typ' = 'rueckgabe' and coalesce(x ->> 'quelle', '') = 'transfer') then 1 else 0 end) > 0)
select count(*) defauts_ouverts, count(*) filter (where not exists (select 1 from d where lower(d.art) = lower(z.objekt_ref))) faux_deja_regles,
       (select count(*) from public.app_state s, public._mat_bestand_soll(nullif(s.value, '')::jsonb) x where s.key = 'state:material') bestand_niedrig
  from public.zwilling_fakten z where z.offen and z.herkunft = 'material_defekt';

-- @9 TÜV : véhicules en service, dépassés, sans date ; cloches ouvertes d'un véhicule qui n'est plus en service ou d'une vieille date
with f as (select x ->> 'id' id, coalesce(x ->> 'status', '') st, coalesce(left(x ->> 'tuevBis', 10), '') bis from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'fahrzeuge') = 'array' then nullif(s.value, '')::jsonb -> 'fahrzeuge' else '[]'::jsonb end) x where s.key = 'state:fuhrpark')
select count(*) filter (where st <> 'stillgelegt') en_service, count(*) filter (where st <> 'stillgelegt' and bis <> '' and bis < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD')) depasses, count(*) filter (where st <> 'stillgelegt' and bis = '') sans_date,
       count(*) filter (where st not in ('verfuegbar', 'unterwegs', 'werkstatt', 'stillgelegt')) autre_statut,
       (select count(distinct n.quelle_id) from public.notifications n where n.typ = 'fz_tuev' and n.zurueckgezogen_am is null and not exists (select 1 from f f2 where f2.st <> 'stillgelegt' and n.quelle_id like 'fz-tuev:' || f2.id || ':' || f2.bis || '%')) faux_cloches from f;

-- @10 Nachträge : cas encore ouverts dans un projet supprimé, archivé ou absent
with n as (select x from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'array' then nullif(s.value, '')::jsonb else '[]'::jsonb end) x where s.key = 'state:nachtraege'),
p as (select x ->> 'id' id, coalesce(x ->> 'geloescht', 'false') = 'true' or coalesce(x ->> 'archiviert', 'false') = 'true' weg from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'array' then nullif(s.value, '')::jsonb else '[]'::jsonb end) x where s.key = 'state:projekte')
select count(*) filter (where x ->> 'status' in ('erfasst', 'pruefung', 'eingereicht') and coalesce(x ->> 'archiviert', 'false') <> 'true') ouverts,
       count(*) filter (where x ->> 'status' in ('erfasst', 'pruefung', 'eingereicht') and coalesce(x ->> 'archiviert', 'false') <> 'true' and not exists (select 1 from p where p.id = x ->> 'projektId' and not p.weg)) a_regarder_projet_parti from n;

-- @11 Tankbeleg : versements sans Beleg depuis 3 jours et plus (ce que la relance dit)
select count(distinct regexp_replace(x.o_quelle, ':kf$', '')) relances from public.app_state s, public._ks_beleg_mahnungen_soll(coalesce(nullif(s.value, ''), '{}')::jsonb, now()) x where s.key = 'state:fuelreq';
