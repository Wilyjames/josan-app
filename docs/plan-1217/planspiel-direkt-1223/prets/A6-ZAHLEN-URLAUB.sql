-- A6 · 24.12.2026 · LECTURE SEULE pour COORD2, avant d'allumer les quatre clés « urlaub:…_1224 ». NOMBRES SEULEMENT : aucun nom, aucun maId, aucune date.
-- Accordée au code de c4/paie-lot2-1224 (14a03757547). Une ligne par clé, chaque clé jugée SEULE (les effets ne s'additionnent pas).
--   personen_geprueft       : personnes avec un compte de congés, jugées. personen_geprueft + nicht_beurteilbar = tous les comptes.
--   sofort_anders           : le reste d'AUJOURD'HUI change dès l'allumage.
--   mehr / weniger / groesste_differenz_tage :
--     einheit  : au prochain passage, jours gagnés ou perdus par SEMAINE de congé (5 moins les jours de travail de la personne) ;
--     rueckgabe, halbtag : le reste d'aujourd'hui (sofort_anders) ; prorata : la part calculée moins le nombre écrit au compte (rien ne change seul).
--   bald_betroffen          : einheit = au prochain passage d'année ; rueckgabe = une AU sur un congé déjà réservé rendra plus ou moins de jours ;
--                             prorata = la liste « bitte prüfen » (un compte déjà écrit ne change PAS ; la clé ne protège que les prochains enregistrements) ;
--                             halbtag = au 01.04, sur un report encore valable aujourd'hui.
--   nicht_beurteilbar       : compte illisible, compte sans fiche, compte d'une autre année que l'année en cours (rueckgabe, halbtag), donnée manquante. Jamais compté 0.
--   Une ligne avec des cases VIDES et tout le monde en nicht_beurteilbar : un interrupteur dont la clé dépend n'est pas allumé, ou les demandes ne se lisent pas.
-- Où sont les champs : `verwaltung` = tables ne vaut que pour l'ÉCRITURE des fiches ; l'écran lit app:stammdaten au kv (src/data/quellenRegister.js:153-162).
--   Comptes, Schulungen : kv state:verwaltung ; demandes : kv state:antraege ; bureau : kv state:buero ; seules les Schichten viennent des tables.
begin transaction read only;
with c as (
  select (now() at time zone 'Europe/Berlin')::date heute,
         '^((19|20)\d\d-((0[1-9]|1[0-2])-(0[1-9]|1\d|2[0-8])|(0[13-9]|1[0-2])-(29|30)|(0[13578]|1[02])-31)|(1960|1964|1968|1972|1976|1980|1984|1988|1992|1996|2000|2004|2008|2012|2016|2020|2024|2028|2032|2036)-02-29)$'::text re,
         '^\s*(-?\d+([.]\d+)?)?\s*$'::text rz
), kv as (
  select coalesce((select value::jsonb from public.app_state where key = 'app:stammdaten'), '{}') sd,
         coalesce((select value::jsonb from public.app_state where key = 'state:verwaltung'), '{}') vw,
         (select value::jsonb from public.app_state where key = 'state:antraege') an,
         coalesce((select value::jsonb from public.app_state where key = 'state:buero'), '[]') bu,
         coalesce((select value::jsonb from public.app_state where key = 'state:lohnsaetze'), '{}') ls,
         coalesce((select value::text from public.app_state where key = 'state:lohneinstellungen'), '') ~ '"urlaub\.(regel|tageVollzeit|tageTeilzeit|untergrenze|rundung|minijobEinbeziehen)"' eigene_regel,
         coalesce((select value from public.app_config where key = 'read_from'), '{}') rf
), voraus as (
  select rf ->> 'lohn:urlaub_regel' = 'an' and rf ->> 'lohn:urlaub_regel_tage' = 'an' tage,
         rf ->> 'urlaub:jahreswechsel_18h' = 'an' wechsel,
         rf ->> 'verwaltung:ad4_urlaub_anteilig' = 'ein' and rf ->> 'verwaltung:urlaub_saisie_fest' = 'ein' and rf ->> 'lohn:urlaub_regel' = 'an' teil_an,
         coalesce(jsonb_typeof(an) = 'array', false) antraege from kv
), ant as materialized (
  select a ->> 'typ' typ, coalesce(nullif(a ->> 'maId', ''), nullif(a ->> 'mitarbeiterId', '')) ma_id,
         lower(btrim(regexp_replace(coalesce(a ->> 'name', ''), '\s+', ' ', 'g'))) name,
         left(a ->> 'von', 10) von, left(coalesce(nullif(a ->> 'bis', ''), a ->> 'von'), 10) bis,
         btrim(coalesce(a ->> 'fileId', '')) <> '' or a -> 'auVorhanden' = 'true'::jsonb mit_au
    from kv, jsonb_array_elements(case when jsonb_typeof(an) = 'array' then an else '[]' end) a
   where a ->> 'status' = 'genehmigt' and coalesce(a ->> 'deletedAt', '') = '' and a ->> 'typ' in ('krank', 'urlaub')
), bue as materialized (
  select distinct b ->> 'maId' ma_id, left(b ->> 'datum', 10) tag from kv, jsonb_array_elements(case when jsonb_typeof(bu) = 'array' then bu else '[]' end) b
   where coalesce(b ->> 'geprueft', 'false') not in ('false', '', '0')
), sch as materialized (
  select btrim(coalesce(s ->> 'mitarbeiterId', '')) ma_id, left(s ->> 'von', 10) von, left(coalesce(nullif(s ->> 'bis', ''), s ->> 'von'), 10) bis
    from kv, jsonb_array_elements(case when jsonb_typeof(vw -> 'schulungen') = 'array' then vw -> 'schulungen' else '[]' end) s where coalesce(s ->> 'von', '') <> ''
), kal as (   -- jours fériés du calendrier, année en cours
  select (o + d)::date tag from (select make_date(y, 3, 22) + d + e - case when (d = 29 and e = 6) or (d = 28 and e = 6 and y % 19 > 10) then 7 else 0 end o
            from (select y, d, (2 * (y % 4) + 4 * (y % 7) + 6 * d + 5) % 7 e from (select y, (19 * (y % 19) + 24) % 30 d from (select extract(year from heute)::int y from c) a) b) f) g,
         unnest(array[-2, 1, 39, 50, 60]) d
   where d <> 60 or (o + 60)::text >= coalesce(substring((select sd ->> 'lnAbgleichAb' from kv) from '^\d{4}-\d{2}-\d{2}$'), '2026-09-01')
  union select make_date(extract(year from heute)::int, m, t) from c, (values (1, 1), (5, 1), (10, 3), (12, 25), (12, 26)) v(m, t)
), haus as (
  select btrim(h) tag from kv, c, jsonb_array_elements_text(case when jsonb_typeof(coalesce(ls -> 'zuschlaege', sd -> 'zuschlaege') -> 'feiertage') = 'array' then coalesce(ls -> 'zuschlaege', sd -> 'zuschlaege') -> 'feiertage' else '[]' end) h
   where btrim(h) like extract(year from heute)::int || '-%'
), fei as materialized (   -- la liste de la maison ; si elle ne porte que des jours en plus, le calendrier reste
  select tag from haus union select tag::text from kal where not exists (select 1 from haus h join kal k on k.tag::text = h.tag)
), ma as materialized (
  select row_number() over () nr, m, m ->> 'id' id, lower(btrim(regexp_replace(coalesce(m ->> 'name', ''), '\s+', ' ', 'g'))) name, vw -> 'urlaubKonto' -> (m ->> 'id') k
    from kv, jsonb_array_elements(case when jsonb_typeof(sd -> 'mitarbeiter') = 'array' then sd -> 'mitarbeiter' else '[]' end) m
   where vw -> 'urlaubKonto' -> (m ->> 'id') is not null
), waisen as (
  select count(*)::int n from kv, jsonb_object_keys(case when jsonb_typeof(vw -> 'urlaubKonto') = 'object' then vw -> 'urlaubKonto' else '{}' end) u where not exists (select 1 from ma where ma.id = u)
), wo as materialized (   -- les jours de travail de la personne, avec leur date de fin
  select nr, bis, coalesce((select array_agg(distinct (x #>> '{}')::int order by (x #>> '{}')::int) from jsonb_array_elements(case when jsonb_typeof(t) = 'array' then t else '[]' end) x where x #>> '{}' ~ '^[1-6]$'), '{1,2,3,4,5}') tage
    from (select nr, '9999-12-31' bis, m -> 'arbeitstage' t from ma
          union all select nr, v ->> 'bis', v -> 'arbeitstage' from ma, jsonb_array_elements(case when jsonb_typeof(m -> 'arbeitstageVerlauf') = 'array' then m -> 'arbeitstageVerlauf' else '[]' end) v where v ->> 'bis' ~ '^\d{4}-\d{2}-\d{2}$') x
), ko as materialized (
  select ma.*, g.ok, coalesce(case when g.ok then nullif(nullif(btrim(k ->> 'jahr'), ''), '0')::numeric::int end, extract(year from heute)::int) jahr, g.ok and nullif(nullif(btrim(k ->> 'jahr'), ''), '0') is not null mit_jahr,
         case when g.ok then nullif(btrim(k ->> 'anspruch'), '')::numeric end anspruch, greatest(0, case when g.ok then coalesce(nullif(btrim(k ->> 'genommen'), '')::numeric, 0) end) genommen,
         case when g.ok then coalesce(nullif(btrim(k ->> 'uebertrag'), '')::numeric, 0) end ueb,
         case when g.ok then coalesce(nullif(nullif(btrim(k ->> 'uebertragJahr'), ''), '0')::numeric::int, nullif(nullif(btrim(k ->> 'jahr'), ''), '0')::numeric::int, extract(year from heute)::int) end uj,
         k ->> 'einheit' is not distinct from 'personne' person,
         g.ok and coalesce(k -> 'gebuchteAntraege', '{}') in ('{}', 'null') and coalesce(k -> 'genommenJahre', '{}') in ('{}', 'null')
           and coalesce(nullif(btrim(k ->> 'genommen'), ''), '0') ~ '^-?0+([.]0+)?$' and coalesce(nullif(btrim(k ->> 'uebertrag'), ''), '0') ~ '^-?0+([.]0+)?$' leer,
         exists (select 1 from wo where wo.nr = ma.nr and wo.tage <> '{1,2,3,4,5}') andere_tage, heute
    from c, ma, lateral (select jsonb_typeof(k) = 'object' and coalesce(k ->> 'anspruch', '') ~ rz and coalesce(k ->> 'genommen', '') ~ rz and coalesce(k ->> 'uebertrag', '') ~ rz
      and coalesce(k ->> 'jahr', '') ~ '^\s*(0|20\d\d)?\s*$' and coalesce(k ->> 'uebertragJahr', '') ~ '^\s*(0|20\d\d)?\s*$'
      and coalesce(jsonb_typeof(k -> 'gebuchteAntraege'), 'null') in ('object', 'null') and coalesce(jsonb_typeof(k -> 'genommenJahre'), 'null') in ('object', 'null') ok) g
), eb as (   -- les réservations ; gut = ses jours se lisent
  select ko.nr, e, g.gut, coalesce(e ->> 'halb', 'false') not in ('false', '', '0') halb, left(coalesce(e ->> 'am', ''), 10) >= '2026-10-27' ohne_feiertag
    from ko, c, jsonb_each(case when ok and jsonb_typeof(k -> 'gebuchteAntraege') = 'object' then k -> 'gebuchteAntraege' else '{}' end) x(ref, e), lateral (select
      case when jsonb_typeof(e) <> 'object' then e = 'null'::jsonb
           when jsonb_typeof(e -> 'tageListe') = 'array' then not exists (select 1 from jsonb_array_elements_text(e -> 'tageListe') t where t is null or t !~ re)
           else coalesce(left(e ->> 'von', 10), '') ~ re and left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von'), 10) ~ re end gut) g
), bt as (
  select nr, tag, bool_and(halb) halb, bool_or(ohne_feiertag) ohne_feiertag from eb, lateral (
    select t tag from jsonb_array_elements_text(case when gut and jsonb_typeof(e -> 'tageListe') = 'array' then e -> 'tageListe' else '[]' end) t
    union select d::date::text from generate_series(case when gut and jsonb_typeof(e -> 'tageListe') is distinct from 'array' then left(e ->> 'von', 10)::date end,
      case when gut and jsonb_typeof(e -> 'tageListe') is distinct from 'array' then left(coalesce(nullif(e ->> 'bis', ''), e ->> 'von'), 10)::date end, interval '1 day') d where extract(isodow from d) < 6) t
   group by nr, tag
), f as materialized (   -- pour chaque jour réservé : ce qui l'a repris. p = jour de la personne, w = lundi à vendredi
  select bt.*, ko.jahr, ko.uj, extract(isodow from tag::date)::int = any (select unnest(tage) from (select tage from wo where wo.nr = bt.nr and wo.bis >= tag order by wo.bis limit 1) z) p,
         extract(isodow from tag::date) < 6 w, not ko.person and not ko.leer lu_ve, exists (select 1 from bue where bue.ma_id = ko.id and bue.tag = bt.tag) b,
         exists (select 1 from ant a where a.typ = 'krank' and a.mit_au and case when a.ma_id is not null then a.ma_id = ko.id else a.name = ko.name end and bt.tag between a.von and a.bis)
           or exists (select 1 from sch s where s.ma_id in ('', ko.id) and bt.tag between s.von and s.bis) ku,
         exists (select 1 from fei where fei.tag = bt.tag) ft,
         exists (select 1 from ant a where a.typ = 'urlaub' and case when a.ma_id is not null then a.ma_id = ko.id else a.name = ko.name end and bt.tag between a.von and a.bis) u, ko.id, ko.heute
    from bt join ko using (nr)
), v as materialized (
  select f.*, case when b then not halb else (ku or ft) and p end weg_aus, case when b then not halb else (ku or ft) and case when lu_ve then w else p end end weg_an, case when halb then 0.5 else 1 end anteil,
         lu_ve and p <> w and ft and ohne_feiertag and not b and not ku fest,
         u and w and not b and not ku and not ft and tag <= heute::text and (   -- une Schicht ce jour-là : payée ou non, l'app le sait, pas cette lecture
           not exists (select 1 from public.mitarbeiter t where t.source_key in (f.id, 'ma:' || f.id))
           or exists (select 1 from public.mitarbeiter t join public.zuweisungen z on z.mitarbeiter_id = t.id join public.schichten s on s.id = z.schicht_id where t.source_key in (f.id, 'ma:' || f.id) and s.datum = tag::date)) schicht
    from f
), su as (
  select ko.nr, coalesce(sum(anteil) filter (where weg_aus and left(tag, 4) = ko.jahr::text), 0) z_aus, coalesce(sum(anteil) filter (where weg_an and left(tag, 4) = ko.jahr::text), 0) z_an,
         count(*) filter (where vor and not (weg_aus and left(tag, 4) = ko.jahr::text)) v_aus, count(*) filter (where vor and not (weg_an and left(tag, 4) = ko.jahr::text)) v_an,
         coalesce(sum(anteil) filter (where vor and not (weg_aus and left(tag, 4) = ko.jahr::text)), 0) v_halb,
         coalesce(bool_or((fest or (schicht and lu_ve and not p)) and left(tag, 4) = ko.jahr::text), false) unklar, coalesce(bool_or(schicht and left(tag, 4) = ko.jahr::text), false) hat_schicht, coalesce(bool_or(v.halb), false) hat_halb,
         coalesce(bool_or(v.lu_ve and p <> w and not weg_an and not b and left(tag, 4) >= ko.jahr::text), false) offen
    from ko left join (select v.*, left(tag, 4) = uj::text and tag < uj || '-04-01' vor from v) v using (nr) group by ko.nr
), re as (
  select *, coalesce(jsonb_typeof(k -> 'dezemberStand') = 'object', false) dez, exists (select 1 from eb where eb.nr = nr0 and not gut) tage_unlesbar,
         genommen - least(genommen, z_aus) e_aus, genommen - least(genommen, z_an) e_an,
         heute < make_date(uj, 4, 1) or (uj >= 2027 and coalesce(k -> 'uebertragHinweise' ->> uj::text, '9') >= uj || '-04-01') gilt
    from (select ko.*, nr nr0 from ko) ko join su using (nr)
), w as (
  select re.*, jahr <> extract(year from heute) fremdes_jahr,
         case when ueb <= 0 or gilt then ueb when uj <> extract(year from heute) then 0 else greatest(0, least(ueb, v_aus, e_aus)) end u_aus,
         case when ueb <= 0 or gilt then ueb when uj <> extract(year from heute) then 0 else greatest(0, least(ueb, v_an, e_an)) end u_an,
         case when ueb <= 0 or gilt then ueb when uj <> extract(year from heute) then 0 else greatest(0, least(ueb, v_halb, e_aus)) end u_halb,
         ueb > 0 and gilt and uj = extract(year from heute) and least(ueb, v_aus, e_aus) <> least(ueb, v_halb, e_aus) halb_bald
    from re
), pr as (   -- la part de l'année (§ 5 BUrlG), comme A3-PRORATA-ZAHLEN.sql, avec les jours de travail de la personne
  select w.*, btrim(coalesce(m ->> 'eintritt', '')) <> '' and left(btrim(m ->> 'eintritt'), 10) !~ re or btrim(coalesce(m ->> 'austritt', '')) <> '' and left(btrim(m ->> 'austritt'), 10) !~ re datum_unlesbar,
         case when left(btrim(m ->> 'eintritt'), 10) ~ re then left(btrim(m ->> 'eintritt'), 10)::date end ein, case when left(btrim(m ->> 'austritt'), 10) ~ re then left(btrim(m ->> 'austritt'), 10)::date end aus0,
         btrim(coalesce(m ->> 'urlaubTage', '')) ~ '^\d+([.]\d+)?$' getippt, coalesce(jsonb_typeof(m -> 'vertragVerlauf') = 'array' and m -> 'vertragVerlauf' <> '[]', false) verlauf,
         case when btrim(coalesce(m ->> 'urlaubTage', '')) ~ '^\d+([.]\d+)?$' then btrim(m ->> 'urlaubTage')::numeric when m ->> 'vertrag' like 'vollzeit%' then 24 when m ->> 'vertrag' like 'teilzeit%' then 12 end std,
         4 * (select cardinality(tage) from wo where wo.nr = w.nr and wo.bis >= least(jahr || '-12-31', w.heute::text) order by wo.bis limit 1) vier_wochen,
         (select cardinality(tage) from wo where wo.nr = w.nr and wo.bis >= greatest(jahr + 1 || '-01-01', w.heute::text) order by wo.bis limit 1) tage_dann,
         (select tage from wo where wo.nr = w.nr and wo.bis >= greatest(jahr + 1 || '-01-01', w.heute::text) order by wo.bis limit 1) <> '{1,2,3,4,5}' anders_dann,
         make_date(jahr, 1, 1) j1, make_date(jahr, 12, 31) j12
    from w, c
), p1 as (
  select *, coalesce(extract(year from ein) = jahr, false) eh, coalesce(extract(year from aus) = jahr, false) ah from (select pr.*, case when aus0 < ein then null else aus0 end aus from pr) x
), p2 as (
  select p1.*, case when ah then aus else j12 end ende, (select count(*) from generate_series(0, 11) g where (not eh or ein <= (j1 + g * interval '1 month')::date) and (not ah or aus >= (j1 + (g + 1) * interval '1 month')::date - 1)) monate from p1
), p3 as (
  select p2.*, least(std, vier_wochen) mini, case when eh and ((ah and aus <= halb) or extract(month from ein) > 6) then bis_ende when eh then null when ah and ein is not null and aus <= halb then bis_ende - bis_vorjahr when ah and extract(month from aus) <= 6 then seit_jan end teil
    from p2, lateral (select count(*) filter (where am <= ende) bis_ende, count(*) filter (where am < j1) bis_vorjahr, count(*) filter (where g <= 12 and (j1 + g * interval '1 month')::date - 1 <= ende) seit_jan, max(am) filter (where g = 6) halb
      from generate_series(1, 24) g, lateral (select case when extract(day from ein + g * interval '1 month') < extract(day from ein) then (ein + g * interval '1 month')::date else (ein + g * interval '1 month')::date - 1 end am) q) h
), p4 as (
  select p3.*, (eh or ah) and monate < 12 im_teiljahr, case when floor(roh) + 0.5 <= roh then floor(roh) + 1 else round(roh, 2) end anteil
    from p3, lateral (select round(case when teil is null then mini + (std - mini) * monate / 12.0 else greatest(std * monate / 12.0, mini * teil / 12.0) end, 9) roh) r
), z as (
  select 1 lfd, 'einheit_jahreswechsel_1224' s, v.tage and v.wechsel an, not ok or (leer and not person and andere_tage and not mit_jahr) unklar, false sofort, leer and not person and anders_dann bald, 5 - tage_dann diff, leer and not person and anders_dann zaehlt from p4, voraus v
  union all
  select 2, 'rueckgabe_einheit_1224', v.tage and v.antraege, not ok or (not person and not leer and andere_tage and (fremdes_jahr or tage_unlesbar or dez or unklar or (hat_schicht and ueb > 0 and not gilt))), (u_an - e_an) <> (u_aus - e_aus), offen, (u_an - e_an) - (u_aus - e_aus), (u_an - e_an) <> (u_aus - e_aus) from p4, voraus v
  union all
  select 3, 'prorata_fiche_1224', v.teil_an, not ok or (anspruch is not null and (datum_unlesbar or (im_teiljahr and (std is null or (not getippt and (eigene_regel or verlauf)))))), false, anspruch is not null and im_teiljahr and anteil <> anspruch, anteil - anspruch, anspruch is not null and im_teiljahr and anteil <> anspruch from p4, voraus v, kv
  union all
  select 4, 'uebertrag_halbtag_1224', v.wechsel and v.antraege, not ok or (tage_unlesbar and ueb > 0) or (hat_halb and ueb > 0 and (fremdes_jahr or dez or hat_schicht)), u_halb <> u_aus, halb_bald, u_halb - u_aus, u_halb <> u_aus from p4, voraus v
)
select s schluessel, case when an then count(da) filter (where not unklar) end personen_geprueft, case when an then count(*) filter (where not unklar and sofort) end sofort_anders,
       case when an then count(*) filter (where not unklar and zaehlt and diff > 0) end mehr, case when an then count(*) filter (where not unklar and zaehlt and diff < 0) end weniger,
       case when an then coalesce(max(abs(diff)) filter (where not unklar and zaehlt), 0) end groesste_differenz_tage, case when an then count(*) filter (where not unklar and bald) end bald_betroffen,
       case when an then count(da) filter (where unklar) else count(da) end + (select n from waisen) nicht_beurteilbar
  from (select n.lfd, n.s, coalesce(bool_or(z.an) over (partition by n.lfd), false) an, coalesce(unklar, true) unklar, sofort, bald, diff, zaehlt, z.lfd da
          from (values (1, 'einheit_jahreswechsel_1224'), (2, 'rueckgabe_einheit_1224'), (3, 'prorata_fiche_1224'), (4, 'uebertrag_halbtag_1224')) n(lfd, s) left join z using (lfd)) z
 group by lfd, s, an order by lfd;
rollback;
