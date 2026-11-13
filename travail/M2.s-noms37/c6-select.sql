-- C6 · LECTURE SEULE · SELECT seulement (aucun WITH … UPDATE/DELETE/INSERT, aucune fonction qui écrit).
-- Sorties agrégées : des comptes, ni nom ni montant. M2.s-noms37, 13.11.2026, pour M1.
-- Formes supposées (code @a5c64b3738) : public.app_state(key, value jsonb).
--   app:stammdaten.value.mitarbeiter[] {id, vertrag} · state:antraege.value[] {typ, status, maId, von, bis}
--   state:monatsabschluss.value { "AAAA-MM": {status, verlauf[] {aktion}} } · state:conf2.value { "<tag>_<nom>": {schichten:{<s>:{st}}} }
--   state:ist.value { <id>: {von, bis, ...} }
-- Jouer Q0 d'abord : si une forme ne colle pas, la requête de la clé rend 0 ou NULL, pas une erreur ; Q0 le dit.

-- Q0 · FORME seulement : type et taille des 6 clés lues (aucune valeur).
select key, jsonb_typeof(value) as t,
  case jsonb_typeof(value) when 'array' then jsonb_array_length(value) when 'object' then (select count(*) from jsonb_object_keys(value)) end as n
from public.app_state where key in ('app:stammdaten','state:antraege','state:monatsabschluss','state:conf2','state:ist') order by key;

-- #209 lohn:bestaetigt_ein_richter · fait MONTER une paie (rien n'est retiré) :
-- nombre d'entrées conf2 encore sous une clé d'AVANT le n°345 (partie nom non normalisée : espaces ou majuscules),
-- et nombre de Schichten « bestaetigt » sous ces clés — ce sont celles que la paie ignore aujourd'hui et lirait avec la clé AN.
select count(distinct c.key) as cles_anciennes,
       count(*) filter (where sch.value->>'st'='bestaetigt') as schichten_bestaetigt_sous_cle_ancienne
from public.app_state s, jsonb_each(s.value) c
left join lateral jsonb_each(case when jsonb_typeof(c.value->'schichten')='object' then c.value->'schichten' else '{}'::jsonb end) sch on true
where s.key='state:conf2' and position('_' in c.key)>0
  and substr(c.key, position('_' in c.key)+1) <> lower(regexp_replace(btrim(substr(c.key, position('_' in c.key)+1)),'\s+',' ','g'));

-- #210 lohn:feiertag_stundengenau · fait MONTER une paie :
-- BORNE HAUTE seulement : nombre de saisies Ist qui passent minuit (bis < von). Le compte exact (celles dont le
-- lendemain est un Feiertag) demande les fonctions de paie (harnais local) : un SELECT ne connaît pas le calendrier.
select count(*) filter (where (i.value->>'bis') < (i.value->>'von')) as ist_passe_minuit, count(*) as ist_total
from public.app_state s, jsonb_each(s.value) i
where s.key='state:ist' and jsonb_typeof(i.value)='object' and i.value ? 'von' and i.value ? 'bis';

-- #211 lohn:minijob_baustelle_mindest · fait MONTER une paie :
-- nombre de Minijobs (vertrag geringfuegig_*) = la population touchée ; le compte des Schichten < 8 h de chantier
-- demande les fonctions de paie (harnais local).
select count(*) filter (where m->>'vertrag' like 'geringfuegig%') as minijobs, count(*) as ma_total
from public.app_state s, jsonb_array_elements(s.value->'mitarbeiter') m where s.key='app:stammdaten';

-- #212 lohn:urlaub_ohne_vertrag_unbezahlt · la SEULE clé qui fait BAISSER une paie :
-- MA sans Vertragsart qui ont un Urlaub genehmigt commençant dans un mois NON clos = « qui perd ».
select (select count(*) from public.app_state s2, jsonb_array_elements(s2.value->'mitarbeiter') m2
        where s2.key='app:stammdaten' and coalesce(btrim(m2->>'vertrag'),'')='') as ma_sans_vertrag,
       count(distinct a->>'maId') as ma_qui_perdent, count(*) as urlaub_antraege_concernes
from public.app_state s, jsonb_array_elements(s.value) a,
     public.app_state sd, jsonb_array_elements(sd.value->'mitarbeiter') m
where s.key='state:antraege' and a->>'typ'='urlaub' and a->>'status'='genehmigt'
  and sd.key='app:stammdaten' and m->>'id' = a->>'maId' and coalesce(btrim(m->>'vertrag'),'')=''
  and not exists (select 1 from public.app_state ab, jsonb_each(ab.value) e
                  where ab.key='state:monatsabschluss' and e.key=substr(a->>'von',1,7) and e.value->>'status'='geschlossen');

-- #213 lohn_grundlage_ausgleich · ÉCRAN seulement (la paie versée ne change pas) :
-- mois rouverts au moins une fois (verlauf contient « geoeffnet »), dont encore ouverts.
select count(*) as mois_rouverts, count(*) filter (where e.value->>'status'='offen') as encore_ouverts
from public.app_state s, jsonb_each(s.value) e
where s.key='state:monatsabschluss'
  and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e.value->'verlauf')='array' then e.value->'verlauf' else '[]'::jsonb end) h
              where h->>'aktion'='geoeffnet');
