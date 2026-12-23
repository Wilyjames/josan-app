-- P7-LOHN (23.12.2026) — LECTURE SEULE, à lancer par COORD2 en production. Rien n'écrit. Des nombres seulement : aucun nom, aucun montant.
-- « geschlossen » : le mois est fermé dans la Lohn-Clôture (déjà payé). « offen » : pas encore fermé. Un mois futur est à part.
-- Les cas sont comptés « au plus » : la requête voit les données, pas le calcul (un Minijob sans absence payée y entre aussi).
with roh as (
  select key, case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end w
    from public.app_state where key in ('app:stammdaten', 'state:antraege', 'state:monatsabschluss')),
sd as (select w from roh where key = 'app:stammdaten'),
zu as (select m.key monat from roh, jsonb_each(case when jsonb_typeof(w) = 'object' then w else '{}' end) m where roh.key = 'state:monatsabschluss' and m.value ->> 'status' = 'geschlossen'),
ma as (select m ->> 'id' id, lower(btrim(m ->> 'name')) name, m ->> 'einsatzbereich' = 'buero' buero, substr(m ->> 'austritt', 1, 10) austritt,
              case when jsonb_typeof(m -> 'vertragVerlauf') = 'array' then m -> 'vertragVerlauf' else '[]' end verlauf, m ->> 'vertrag' vertrag
         from sd, jsonb_array_elements(case when jsonb_typeof(w -> 'mitarbeiter') = 'array' then w -> 'mitarbeiter' else '[]' end) m),
aus as (select a.key id, lower(btrim(a.value ->> 'name')) name, substr(a.value ->> 'datum', 1, 10) austritt
          from sd, jsonb_each(case when jsonb_typeof(w -> 'austritte') = 'object' then w -> 'austritte' else '{}' end) a),
frei as (select a ->> 'id' id, a ->> 'maId' ma_id, lower(btrim(a ->> 'name')) name, a ->> 'typ' typ, coalesce(a ->> 'deletedAt', '') <> '' archiv, substr(a ->> 'von', 1, 10) von, substr(coalesce(nullif(a ->> 'bis', ''), a ->> 'von'), 1, 10) bis
           from roh, jsonb_array_elements(case when jsonb_typeof(w) = 'array' then w else '[]' end) a
          where key = 'state:antraege' and a ->> 'status' = 'genehmigt' and (coalesce(a ->> 'deletedAt', '') = '' or a ->> 'archiviertGrund' = 'mitarbeiter_entfernt') and a ->> 'typ' in ('urlaub', 'krank')
            and substr(a ->> 'von', 1, 10) ~ '^\d{4}-\d{2}-\d{2}$' and substr(coalesce(nullif(a ->> 'bis', ''), a ->> 'von'), 1, 10) ~ '^\d{4}-\d{2}-\d{2}$'),
tage as (select f.*, t::date tag, to_char(t, 'YYYY-MM') monat from frei f, generate_series(f.von::date, least(f.bis::date, f.von::date + 400), interval '1 day') t where extract(isodow from t) < 6),
faelle as (
  -- A · lohn:nach_austritt_unbezahlt_1223 : fiche de chantier avec une sortie, absence accordée APRÈS cette sortie
  select 'A nach dem Austritt bezahlt' fall, ma.id person, tage.monat, count(*) tage from ma join tage on tage.name = ma.name
   where not tage.archiv and not coalesce(ma.buero, false) and ma.austritt ~ '^\d{4}-\d{2}-\d{2}$' and tage.tag > ma.austritt::date group by 2, 3
  union all
  -- B · lohn:austritt_abwesenheit_1223 : fiche retirée, absence accordée dans le mois de la sortie, avant elle (aujourd'hui perdue)
  select 'B Abwesenheit im letzten Monat verloren', aus.id, tage.monat, count(*) from aus join tage on case when tage.archiv then tage.ma_id = aus.id else tage.name = aus.name end
   where aus.austritt ~ '^\d{4}-\d{2}-\d{2}$' and tage.tag <= aus.austritt::date and tage.monat = left(aus.austritt, 7) and not exists (select 1 from ma where ma.name = aus.name) group by 2, 3
  union all
  -- C · lohn:vertrag_ab_datum_1223 : contrat changé au milieu d'un mois, Minijob d'un côté ou de l'autre
  select 'C Vertragswechsel mitten im Monat (Minijob)', ma.id, left(v ->> 'bis', 7), 0 from ma, jsonb_array_elements(ma.verlauf) v
   where v ->> 'bis' ~ '^\d{4}-\d{2}-\d{2}$' and to_char((v ->> 'bis')::date + 1, 'DD') <> '01' and (v ->> 'vertrag' like 'geringfuegig%' or ma.vertrag like 'geringfuegig%') group by 2, 3)
select fall, case when monat in (select monat from zu) then 'geschlossen' when monat > to_char((now() at time zone 'Europe/Berlin'), 'YYYY-MM') then 'zukünftig' else 'offen' end stand,
       count(*) faelle_person_und_monat, count(distinct person) personen, sum(tage) arbeitstage
  from faelle group by 1, 2 order by 1, 2;

-- D · l'ampleur, pour lire A : combien de fiches de chantier portent une date de sortie, combien de sorties sont au registre
with sd as (select case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end w from public.app_state where key = 'app:stammdaten')
select (select count(*) from sd, jsonb_array_elements(w -> 'mitarbeiter') m where coalesce(m ->> 'austritt', '') <> '' and coalesce(m ->> 'einsatzbereich', '') <> 'buero') fiches_chantier_avec_sortie,
       (select count(*) from sd, jsonb_each(coalesce(w -> 'austritte', '{}')) a) sorties_au_registre;

-- E · les mois rouverts au moins une fois : là seulement, une clé qui change un montant peut créer une compensation (Ausgleich) sur le mois suivant
with zu as (select m.key monat, m.value v from public.app_state s,
              jsonb_each(case when jsonb_typeof(s.value::jsonb) = 'string' then (s.value::jsonb #>> '{}')::jsonb else s.value::jsonb end) m where s.key = 'state:monatsabschluss')
select count(*) filter (where v ->> 'status' = 'geschlossen') mois_clos,
       count(*) filter (where coalesce(v ->> 'wiedergeoeffnetAm', '') <> '' or v -> 'verlauf' @> '[{"aktion":"geoeffnet"}]') mois_rouverts,
       max(monat) filter (where coalesce(v ->> 'wiedergeoeffnetAm', '') <> '' or v -> 'verlauf' @> '[{"aktion":"geoeffnet"}]') dernier_mois_rouvert from zu;

-- F · « 2.750 » saisi au Büro-Personal a pu enregistrer 2,75 : les Fixgehalt au-dessus de 0 et sous 100, condition courante et conditions d'avant à part
with k as (select e.value v from public.app_state s,
             jsonb_each(case when jsonb_typeof(s.value::jsonb) = 'string' then (s.value::jsonb #>> '{}')::jsonb else s.value::jsonb end) e where s.key = 'state:buerokonfig'),
alle as (select 'aktuell' stand, v from k union all
         select 'frueher', f from k, jsonb_array_elements(case when jsonb_typeof(v -> 'frueher') = 'array' then v -> 'frueher' else '[]' end) f),
z as (select stand, (v ->> 'fixgehalt')::numeric betrag, v ->> 'modus' = 'fix' fix from alle where v ->> 'fixgehalt' ~ '^\d+(\.\d+)?$')
select stand, count(*) filter (where betrag > 0 and betrag < 100) fixgehalt_unter_100, count(*) filter (where betrag > 0 and betrag < 100 and fix) davon_modus_fix, count(*) fixgehalt_alle from z group by 1 order by 1;

-- G à K (A6, 23.12.2026) : les quatre autres clés de P7 et fix:controlling_jahreslohn_1223. Même règle : lecture seule, des nombres, « au plus ».
-- stand : « geschlossen » (mois clos), « freigegeben » (la paie de cette personne est validée), « offen vorbei », « laufend », « künftig ».
with roh as (
  select key, case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end w
    from public.app_state where key in ('app:stammdaten', 'state:antraege', 'state:monatsabschluss', 'state:bueroabschluss', 'state:lohnfreigabe', 'state:buerokonfig', 'state:buero', 'state:sonstige_antraege')),
jetzt as (select to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM') m),
zu as (select roh.key quelle, m.key monat from roh, jsonb_each(case when jsonb_typeof(w) = 'object' then w else '{}' end) m where roh.key in ('state:monatsabschluss', 'state:bueroabschluss') and m.value ->> 'status' = 'geschlossen'),
frg as (select f.value ->> 'monat' monat, f.value ->> 'mitarbeiterId' ma_id from roh, jsonb_each(case when jsonb_typeof(w) = 'object' then w else '{}' end) f where roh.key = 'state:lohnfreigabe' and f.value ->> 'status' = 'freigegeben'),
ma as (select m ->> 'id' id, lower(btrim(m ->> 'name')) name, m ->> 'einsatzbereich' = 'buero' buero, coalesce(m ->> 'vertrag', '') vertrag, coalesce(m ->> 'nichtAbrechnen', '') = 'true' nicht,
              case when substr(m ->> 'eintritt', 1, 10) ~ '^\d{4}-\d{2}-\d{2}$' then substr(m ->> 'eintritt', 1, 10)::date end eintritt
         from roh, jsonb_array_elements(case when jsonb_typeof(w -> 'mitarbeiter') = 'array' then w -> 'mitarbeiter' else '[]' end) m where key = 'app:stammdaten'),
frei as (select a ->> 'maId' ma_id, lower(btrim(a ->> 'name')) name, a ->> 'typ' typ, substr(a ->> 'von', 1, 10) von, substr(coalesce(nullif(a ->> 'bis', ''), a ->> 'von'), 1, 10) bis
           from roh, jsonb_array_elements(case when jsonb_typeof(w) = 'array' then w else '[]' end) a
          where key = 'state:antraege' and a ->> 'status' = 'genehmigt' and coalesce(a ->> 'deletedAt', '') = '' and a ->> 'typ' in ('urlaub', 'krank')
            and substr(a ->> 'von', 1, 10) ~ '^\d{4}-\d{2}-\d{2}$' and substr(coalesce(nullif(a ->> 'bis', ''), a ->> 'von'), 1, 10) ~ '^\d{4}-\d{2}-\d{2}$'),
tage as (select ma.id, frei.typ, t::date tag, to_char(t, 'YYYY-MM') monat from frei join ma on ma.name = frei.name, generate_series(frei.von::date, least(frei.bis::date, frei.von::date + 400), interval '1 day') t where extract(isodow from t) < 6),
kond as (select e.key id, e.value v, case when jsonb_typeof(e.value -> 'frueher') = 'array' then e.value -> 'frueher' else '[]' end frueher
           from roh, jsonb_each(case when jsonb_typeof(w) = 'object' then w else '{}' end) e where roh.key = 'state:buerokonfig' and jsonb_typeof(e.value) = 'object'),
arbeit as (select b ->> 'maId' id, left(b ->> 'datum', 7) monat from roh, jsonb_array_elements(case when jsonb_typeof(w) = 'array' then w else '[]' end) b where key = 'state:buero' and coalesce(b ->> 'geprueft', '') not in ('', 'false') and b ->> 'datum' ~ '^\d{4}-\d{2}-\d{2}'),
bmonat as (select id, monat from arbeit union select tage.id, tage.monat from tage join ma using (id) where ma.buero),
vs as (select a ->> 'id' id, a ->> 'mitarbeiterId' ma_id, coalesce(a ->> 'abzugFaellig', '') faellig, case when jsonb_typeof(a -> 'abzuege') = 'array' then a -> 'abzuege' else '[]' end abz, a ->> 'status' status, a ->> 'betrag' betrag
         from roh, jsonb_array_elements(case when jsonb_typeof(w -> 'antraege') = 'array' then w -> 'antraege' else '[]' end) a where key = 'state:sonstige_antraege' and a ->> 'typ' = 'vorschuss' and coalesce(a ->> 'geloescht', a ->> 'deletedAt', '') in ('', 'false')),
offen as (select vs.*, left(faellig, 7) monat from vs where status = 'genehmigt' and betrag ~ '^\d+(\.\d+)?$'
            and betrag::numeric > coalesce((select sum((z ->> 'betrag')::numeric) from jsonb_array_elements(abz) z where z ->> 'betrag' ~ '^\d+(\.\d+)?$'), 0)),
faelle as (
  -- G · lohn:buero_kondition_monat_1223 : à l'allumage, seuls les écrans et le compte AZK (non payé) des mois d'avant changent ; la paie change à la prochaine correction d'un ancien mois
  select 'G1 Büro: mehrere Konditionen in der Geschichte' fall, id person, (select m from jetzt) monat, 'buero' art from kond where jsonb_array_length(frueher) > 0
  union all select 'G2 Büro: Kondition gilt erst ab einem künftigen Monat', id, v ->> 'abMonat', 'buero' from kond, jetzt where v ->> 'abMonat' > jetzt.m
  union all select 'G3 Büro: Soll je Tag nicht 8 h und Abwesenheit im Monat', kond.id, tage.monat, 'buero' from kond join ma using (id) join tage using (id)
    where ma.buero and coalesce(case when v ->> 'stundenTag' ~ '^\d+(\.\d+)?$' and (v ->> 'stundenTag')::numeric > 0 then (v ->> 'stundenTag')::numeric end, case when v ->> 'stundenWoche' ~ '^\d+(\.\d+)?$' and (v ->> 'stundenWoche')::numeric > 0 then (v ->> 'stundenWoche')::numeric / 5 end, 8) <> 8 group by 2, 3
  -- H · lohn:vorschuss_grenze_monat_1223 : seul un Vorschuss encore dû dont le mois est validé change de plafond
  union all select 'H1 Vorschuss noch offen', id, monat, 'vorschuss' from offen
  union all select 'H2 davon: der fällige Monat ist schon freigegeben', offen.id, offen.monat, 'vorschuss' from offen where exists (select 1 from frg where frg.ma_id = offen.ma_id and frg.monat = offen.monat)
  -- I · lohn:nachweis_buero_euro_1223 : le document seul change, pas la paie ; la raison est nommée
  union all select 'I1 Büro-Nachweis: Fixgehalt', bmonat.id, bmonat.monat, 'buero' from bmonat join ma using (id) join kond using (id) where ma.buero and not ma.nicht and kond.v ->> 'modus' = 'fix'
  union all select 'I2 Büro-Nachweis: ohne Vertragsart, mit Urlaub oder Krank', tage.id, tage.monat, 'buero' from tage join ma using (id) left join kond using (id) where ma.buero and not ma.nicht and ma.vertrag = '' and coalesce(kond.v ->> 'modus', '') <> 'fix' group by 2, 3
  union all select 'I3 Büro-Nachweis: kein Vollzeit, mit Krank', tage.id, tage.monat, 'buero' from tage join ma using (id) left join kond using (id) where ma.buero and not ma.nicht and ma.vertrag <> '' and ma.vertrag not like 'vollzeit%' and tage.typ = 'krank' and coalesce(kond.v ->> 'modus', '') <> 'fix' group by 2, 3
  -- J · lohn:datev_stunden_bezahlt_1223 : même mois, jours de Krank avant ET après la fin des 28 jours ; aucun euro ne change
  union all select 'J Krank vor und nach Ende der vier Wochen im selben Monat', tage.id, tage.monat, 'bau' from tage join ma using (id) where not coalesce(ma.buero, false) and tage.typ = 'krank' and ma.eintritt is not null and tage.tag >= ma.eintritt
    group by 2, 3 having bool_or(tage.tag < ma.eintritt + 28) and bool_or(tage.tag >= ma.eintritt + 28)),
alle(fall) as (values ('G1 Büro: mehrere Konditionen in der Geschichte'), ('G2 Büro: Kondition gilt erst ab einem künftigen Monat'), ('G3 Büro: Soll je Tag nicht 8 h und Abwesenheit im Monat'), ('H1 Vorschuss noch offen'),
  ('H2 davon: der fällige Monat ist schon freigegeben'), ('I1 Büro-Nachweis: Fixgehalt'), ('I2 Büro-Nachweis: ohne Vertragsart, mit Urlaub oder Krank'), ('I3 Büro-Nachweis: kein Vollzeit, mit Krank'), ('J Krank vor und nach Ende der vier Wochen im selben Monat')),
mit as (select f.*, case when exists (select 1 from zu where zu.monat = f.monat and zu.quelle = case when f.art = 'buero' then 'state:bueroabschluss' else 'state:monatsabschluss' end) then 'geschlossen'
            when f.art = 'bau' and exists (select 1 from frg where frg.ma_id = f.person and frg.monat = f.monat) then 'freigegeben'
            when f.monat = '' then 'ohne Datum' when f.monat > jetzt.m then 'künftig' when f.monat = jetzt.m then 'laufend' else 'offen vorbei' end stand,
          coalesce((select vs.ma_id from vs where f.art = 'vorschuss' and vs.id = f.person), f.person) mensch from faelle f, jetzt)
select alle.fall, coalesce(stand, 'kein Fall') stand, count(mit.fall) faelle, count(distinct mensch) personen from alle left join mit using (fall) group by 1, 2 order by 1, 2;

-- K · fix:controlling_jahreslohn_1223 : qui voit d'autres chiffres (les profils qui ouvrent la Rentabilität et lisent la somme du travail, mais pas les taux), et la somme déposée
with rolle as (select r.rolle from public.role_permissions r where permission = 'ansicht.rentab' and exists (select 1 from public.role_permissions p where p.rolle = r.rolle and p.permission = 'personalkosten.select')
                 and not exists (select 1 from public.role_permissions p where p.rolle = r.rolle and p.permission = 'lohnsatz.select')),
lk as (select e.key periode, e.value v from public.app_state s, jsonb_each(case when jsonb_typeof(s.value::jsonb) = 'string' then (s.value::jsonb #>> '{}')::jsonb else s.value::jsonb end) e where s.key = 'state:lohnkosten' and jsonb_typeof(e.value) = 'object')
select (select count(*) from rolle) profile, (select string_agg(rolle::text, ', ' order by rolle::text) from rolle) welche,
       (select count(*) from public.profiles p where p.aktiv and p.rolle in (select rolle from rolle)) aktive_konten,
       (select count(*) from lk) perioden, (select count(distinct b.key) from lk, jsonb_each(lk.v) b where b.key not like '#ohneBaustelle:%' and b.key <> '_ts' and jsonb_typeof(b.value) = 'number' and (b.value #>> '{}')::numeric > 0) baustellen_mit_lohn;
