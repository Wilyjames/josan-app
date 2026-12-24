-- P1 · 24.12.2026 — DEUXIÈME LECTURE : les « rechnung_fehlt » et les relances de Tankbeleg sont-ils vrais ? SELECT seuls, des COMPTES, aucun nom, aucun montant, aucune id.

-- @1 Rechnung fehlt : les Kästen des 90 derniers jours sans numéro ni RE, à LN accepté (state:ln). « facture_… » = la facture existe déjà au registre.
--    Un LN accepté seulement au Postfach n'est pas compté ici. Vrais = ln_accepte − (les colonnes « deja_ »).
with w as (select lower(x.v ->> 'tag') ltag, x.v ->> 'tag' tag, (public.uk_js_tag(x.v ->> 'monday')) mo, x.v from (select nullif(s.value, '')::jsonb v from public.app_state s where s.key like 'plan:week:%') x where jsonb_typeof(x.v) = 'object'),
k as (select w.tag, w.mo, (b.n - 1) bi, b.b from w, jsonb_array_elements(case when jsonb_typeof(w.v -> 'blocks') = 'array' then w.v -> 'blocks' else '[]'::jsonb end) with ordinality b(b, n)
       where w.mo + 6 < (now() at time zone 'Europe/Berlin')::date and w.mo + 6 >= (now() at time zone 'Europe/Berlin')::date - 90),
t as (select k.tag, k.bi, k.mo + (d.n - 1)::int tag_am, lower(btrim(coalesce(k.b -> 't' ->> (d.n - 1)::int, ''))) titel, btrim(coalesce(d.d ->> 2, '')) anr, btrim(coalesce(d.d ->> 5, '')) re, coalesce(d.d ->> 6, '') st, btrim(coalesce(k.b ->> 'rn', '')) rn
       from k, jsonb_array_elements(case when jsonb_typeof(k.b -> 'd') = 'array' then k.b -> 'd' else '[]'::jsonb end) with ordinality d(d, n) where jsonb_typeof(d.d) = 'array' and coalesce(d.d ->> 0, '') <> ''),
g as (select tag, bi, rn, min(tag_am) filter (where st <> 'Storniert') von, max(tag_am) filter (where st <> 'Storniert') bis, bool_and(re <> '') filter (where st <> 'Storniert') re_alle,
             array_agg(distinct anr) filter (where anr <> '') anrs, array_agg(distinct titel) filter (where titel <> '') titel from t group by 1, 2, 3),
ln as (select distinct split_part(e.key, '|', 1) tag, split_part(e.key, '|', 2) bi from public.app_state s, jsonb_each(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'object' then nullif(s.value, '')::jsonb else '{}'::jsonb end) e
        where s.key = 'state:ln' and jsonb_typeof(e.value) = 'object' and (e.value ->> 'st' in ('geprueft', 'whatsapp', 'excel') or e.value -> 'bestaetigt' = 'true'::jsonb)),
r as (select btrim(x ->> 'nr') nr, regexp_split_to_array(btrim(coalesce(x ->> 'anr', '')), '\s*[,;/]\s*') anrs, lower(btrim(coalesce(x ->> 'baustelle', ''))) bst, public.uk_js_tag(x ->> 'von') von, public.uk_js_tag(x ->> 'bis') bis
        from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'rows') = 'array' then nullif(s.value, '')::jsonb -> 'rows' else '[]'::jsonb end) x
       where s.key = 'state:rechnreg' and lower(coalesce(x ->> 'status', '')) !~ '^storn|gutschr' and coalesce(public._mat_js_zahl(x -> 'netto'), 0) >= 0 and coalesce(btrim(x ->> 'nr'), '') <> ''),
z as (select e.key from public.app_state s, jsonb_each(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'object' then nullif(s.value, '')::jsonb else '{}'::jsonb end) e
       where s.key = 'state:rechnungzuordnung' and jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'nr', '') <> '' and e.value -> 'bestaetigt' = 'true'::jsonb and coalesce(e.value ->> 'abgelehnt', 'false') = 'false'),
f as (select g.*, exists (select 1 from ln where ln.tag = g.tag and ln.bi = g.bi::text) ln_da, exists (select 1 from z where z.key = g.tag || '|' || g.bi) zugeordnet,
             (select count(distinct r.nr) from r where (r.anrs && g.anrs or r.bst = any (g.titel)) and r.von <= g.von and coalesce(r.bis, r.von) >= g.bis) decken,
             exists (select 1 from r where (r.anrs && g.anrs or r.bst = any (g.titel)) and r.von is null) ohne_zeitraum,
             exists (select 1 from r where (r.anrs && g.anrs or r.bst = any (g.titel)) and r.von <= g.bis and coalesce(r.bis, r.von) >= g.von) teil
        from g where g.rn = '' and g.von is not null and not coalesce(g.re_alle, false))
select count(*) kaesten_sans_numero, count(*) filter (where ln_da) ln_accepte, count(*) filter (where ln_da and zugeordnet) deja_zugeordnet, count(*) filter (where ln_da and not zugeordnet and decken = 1) deja_facture_unique,
       count(*) filter (where ln_da and not zugeordnet and decken > 1) a_regarder_plusieurs_factures, count(*) filter (where ln_da and not zugeordnet and decken = 0 and teil) a_regarder_facture_partielle,
       count(*) filter (where ln_da and not zugeordnet and decken = 0 and not teil and ohne_zeitraum) a_regarder_facture_sans_periode,
       count(*) filter (where ln_da and not zugeordnet and decken = 0 and not teil and not ohne_zeitraum) vrais_aucune_facture from f;

-- @2 Rechnung fehlt : les cas ouverts de la Lage, une semaine seule ou plusieurs vieilles semaines réunies, et depuis quand personne ne les redit
select count(*) ouverts, count(*) filter (where z.id like '%aelter|%') lignes_de_vieilles_semaines, count(*) filter (where z.letzte_am < now() - interval '1 day') plus_redits_depuis_un_jour, min(z.letzte_am)::date plus_ancien
  from public.zwilling_fakten z where z.offen and z.regel = 'rechnung_fehlt';

-- @3 état des registres : le registre est-il vivant ? (sans lui, @1 ne prouve rien)
select (select jsonb_array_length(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'rows') = 'array' then nullif(s.value, '')::jsonb -> 'rows' else '[]'::jsonb end) from public.app_state s where s.key = 'state:rechnreg') factures_au_registre,
       (select max(left(x ->> 'datum', 10)) from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb -> 'rows') = 'array' then nullif(s.value, '')::jsonb -> 'rows' else '[]'::jsonb end) x where s.key = 'state:rechnreg') facture_la_plus_recente;

-- @4 Tankbeleg : chaque relance (une par demande). La Schicht a-t-elle eu lieu ? Une pièce est-elle là ? Un même versement deux fois ?
with s as (select coalesce(nullif(value, ''), '{}')::jsonb v from public.app_state where key = 'state:fuelreq'),
m as (select distinct split_part(x.o_quelle, ':', 2) ref, split_part(x.o_quelle, ':', 3) stufe from s, public._ks_beleg_mahnungen_soll(s.v, now()) x),
a as (select y.a, y.a ->> 'id' id, y.a ->> 'schichtId' sid, m.stufe, m.ref from s, m, lateral (select a from jsonb_array_elements(case when jsonb_typeof(s.v -> 'anfragen') = 'array' then s.v -> 'anfragen' else '[]'::jsonb end) a
        where a ->> 'id' = m.ref or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(s.v -> 'belege') = 'array' then s.v -> 'belege' else '[]'::jsonb end) b
          join jsonb_array_elements(case when jsonb_typeof(s.v -> 'transaktionen') = 'array' then s.v -> 'transaktionen' else '[]'::jsonb end) t on t ->> 'id' = b ->> 'transaktionId' where b ->> 'id' = m.ref and t ->> 'anfrageId' = a ->> 'id') limit 1) y),
p as (select a.*, regexp_match(a.sid, '^(.+)_(\d+)_([0-6])_(\d+)$') k from a),
q as (select p.*, w.v is not null woche_da, w.v -> 'blocks' -> (p.k[2])::int b, coalesce(w.v -> 'blocks' -> (p.k[2])::int -> 'd' -> (p.k[3])::int ->> 6, '') st from p left join lateral (select nullif(x.value, '')::jsonb v from public.app_state x where x.key = 'plan:week:' || p.k[1]) w on true),
d as (select nullif(value, '')::jsonb v from public.app_state where key = 'state:durchfuehrung')
select count(*) relances, count(*) filter (where stufe = '14') depuis_14_jours, count(*) filter (where k is null) sans_schicht_nommee, count(*) filter (where k is not null and not woche_da) semaine_absente,
       count(*) filter (where woche_da and b is null) faux_kasten_supprime, count(*) filter (where st = 'Storniert') faux_schicht_storniert, count(*) filter (where st ilike 'Ausfallschicht%') faux_ausfall,
       count(*) filter (where st = '' and exists (select 1 from d, jsonb_each(case when jsonb_typeof(d.v) = 'object' then d.v else '{}'::jsonb end) e where e.key like q.k[1] || '\_%'
          and e.value -> 'schichten' -> ('b' || q.k[2] || ':t' || q.k[3] || ':p' || q.k[4]) ->> 'st' = 'nicht_durchgefuehrt')) faux_nicht_durchgefuehrt,
       count(*) filter (where exists (select 1 from s, jsonb_array_elements(case when jsonb_typeof(s.v -> 'belege') = 'array' then s.v -> 'belege' else '[]'::jsonb end) x
          join jsonb_array_elements(case when jsonb_typeof(s.v -> 'transaktionen') = 'array' then s.v -> 'transaktionen' else '[]'::jsonb end) t on t ->> 'id' = x ->> 'transaktionId'
          where t ->> 'anfrageId' = q.id and coalesce(x ->> 'status', '') <> 'fehlt' and coalesce(x ->> 'geloescht', 'false') = 'false')) faux_piece_sur_un_autre_versement,
       count(*) filter (where a ->> 'status' in ('abgelehnt', 'eingereicht', 'storniert')) faux_demande_non_accordee,
       count(*) filter (where a ->> 'betragFreigegeben' is null) a_regarder_montant_inconnu from q;
