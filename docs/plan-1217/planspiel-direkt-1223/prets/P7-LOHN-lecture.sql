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
