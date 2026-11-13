-- C6 · requêtes de LECTURE SEULE (SELECT agrégés, aucun nom, aucun montant). M2.s-noms37, 13.11.
-- À jouer : node scripts/v10/balayage/sql-mondes.mjs production "<requête>" (cwd = dépôt).
-- Hypothèses de forme, tirées du code @a5c64b3738 (à vérifier d'abord par Q0) :
--   public.app_state(key, value jsonb) ; app:stammdaten.value.mitarbeiter[] {id, vertrag} ;
--   state:antraege.value[] {typ, status, maId, von, bis} ; state:monatsabschluss.value { "AAAA-MM": {status, verlauf[] {aktion}} }.

-- Q0 · forme seulement (types et tailles, aucune valeur)
select key, jsonb_typeof(value) as t,
  case jsonb_typeof(value) when 'array' then jsonb_array_length(value) when 'object' then (select count(*) from jsonb_object_keys(value)) end as n
from public.app_state where key in ('app:stammdaten','state:antraege','state:monatsabschluss','state:conf2','state:conf','state:ist') order by key;

-- Q212 · #212 lohn:urlaub_ohne_vertrag_unbezahlt (la SEULE clé qui fait BAISSER une paie) :
--   MA sans Vertragsart avec un Urlaub genehmigt qui commence dans un mois NON clos.
with ab as (select e.key as monat, e.value->>'status' as st from public.app_state s, jsonb_each(s.value) e where s.key='state:monatsabschluss'),
ma as (select m->>'id' as id, coalesce(btrim(m->>'vertrag'),'') as vertrag from public.app_state s, jsonb_array_elements(s.value->'mitarbeiter') m where s.key='app:stammdaten'),
an as (select a->>'maId' as maid, substr(a->>'von',1,7) as monat from public.app_state s, jsonb_array_elements(s.value) a
       where s.key='state:antraege' and a->>'typ'='urlaub' and a->>'status'='genehmigt')
select (select count(*) from ma where vertrag='') as ma_sans_vertrag,
       count(distinct an.maid) as ma_qui_perdent, count(*) as antraege_concernes
from an join ma on ma.id=an.maid
where ma.vertrag='' and not exists (select 1 from ab where ab.monat=an.monat and ab.st='geschlossen');

-- Q213 · #213 lohn_grundlage_ausgleich (écran seulement, la paie versée ne change pas) :
--   mois rouverts au moins une fois (verlauf contient « geoeffnet »), et combien sont encore ouverts.
select count(*) as mois_rouverts, count(*) filter (where e.value->>'status'='offen') as encore_ouverts
from public.app_state s, jsonb_each(s.value) e
where s.key='state:monatsabschluss'
  and exists (select 1 from jsonb_array_elements(coalesce(e.value->'verlauf','[]'::jsonb)) h where h->>'aktion'='geoeffnet');

-- Q211 · #211 lohn:minijob_baustelle_mindest (fait MONTER) : nombre de Minijobs (vertrag geringfuegig_*), base du compte.
select count(*) filter (where m->>'vertrag' like 'geringfuegig%') as minijobs
from public.app_state s, jsonb_array_elements(s.value->'mitarbeiter') m where s.key='app:stammdaten';

-- #209, #210 et le compte exact de #211 : ils dépendent des Schichten calculées (plan + conf2 + ist) par les
-- fonctions de paie elles-mêmes ; un SELECT seul ne les rend pas juste. Voir la note du message (harnais local).
