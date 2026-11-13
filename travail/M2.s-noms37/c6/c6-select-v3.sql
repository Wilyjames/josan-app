-- C6 · v3 (= v2 + #209, #210, #211 sur leurs vraies sources) · LECTURE SEULE · SELECT seulement, sorties agrégées (comptes ; ni nom ni montant). M2.s-noms37, 13.11.2026.
-- Sources VRAIES (src/data/kvLeseQuellen.js, migrations 20261027020700 et 20261031091000) :
--   Anträge      : public.antraege_kv_eintraege (quelle='state:antraege', colonnes typ/status/mitarbeiter_id générées, daten jsonb)
--   Mois clos    : public.monatsabschluss_kv_eintraege (quelle='state:monatsabschluss', eintrag_id = 'AAAA-MM', daten jsonb)
--   Vertragsart  : app:stammdaten dans public.app_state (value est du TEXTE → ::jsonb) ; la table mitarbeiter n'a pas de colonne vertrag.

-- Q0b · FORME des deux tables (comptes seulement). Ligne « monatsabschluss » : 3e colonne = mois clos, 4e = mois ouverts.
select 'antraege' as t, count(*) as lignes, count(*) filter (where quelle='state:antraege') as quelle_antraege,
       count(*) filter (where quelle='state:antraege' and typ='urlaub' and status='genehmigt') as urlaub_genehmigt
from public.antraege_kv_eintraege
union all
select 'monatsabschluss', count(*), count(*) filter (where daten->>'status'='geschlossen'), count(*) filter (where daten->>'status'='offen')
from public.monatsabschluss_kv_eintraege where quelle='state:monatsabschluss';

-- #212 lohn:urlaub_ohne_vertrag_unbezahlt · la SEULE clé qui fait BAISSER une paie :
-- MA sans Vertragsart avec un Urlaub genehmigt qui commence dans un mois NON clos = « qui perd » (et combien d'Anträge).
select (select count(*) from public.app_state s2, jsonb_array_elements((s2.value::jsonb)->'mitarbeiter') m2
        where s2.key='app:stammdaten' and coalesce(btrim(m2->>'vertrag'),'')='') as ma_sans_vertrag,
       count(distinct a.mitarbeiter_id) as ma_qui_perdent, count(*) as urlaub_antraege_concernes,
       count(*) filter (where substr(a.daten->>'von',1,7) >= to_char(now(),'YYYY-MM')) as dont_mois_courant_ou_futur
from public.antraege_kv_eintraege a
join (select m->>'id' as id from public.app_state s, jsonb_array_elements((s.value::jsonb)->'mitarbeiter') m
      where s.key='app:stammdaten' and coalesce(btrim(m->>'vertrag'),'')='') ohne on ohne.id = a.mitarbeiter_id
where a.quelle='state:antraege' and a.typ='urlaub' and a.status='genehmigt'
  and not exists (select 1 from public.monatsabschluss_kv_eintraege ab
                  where ab.quelle='state:monatsabschluss' and ab.eintrag_id=substr(a.daten->>'von',1,7) and ab.daten->>'status'='geschlossen');

-- #213 lohn_grundlage_ausgleich · ÉCRAN seulement (la paie versée ne change pas) :
-- mois rouverts au moins une fois (verlauf contient « geoeffnet »), dont encore ouverts.
select count(*) as mois_rouverts, count(*) filter (where ab.daten->>'status'='offen') as encore_ouverts
from public.monatsabschluss_kv_eintraege ab
where ab.quelle='state:monatsabschluss'
  and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(ab.daten->'verlauf')='array' then ab.daten->'verlauf' else '[]'::jsonb end) h
              where h->>'aktion'='geoeffnet');

-- #209 lohn:bestaetigt_ein_richter · fait MONTER une paie (aucune baisse possible) :
-- entrées conf2 (table bestaetigung_kv_eintraege, quelle='state:conf2', eintrag_id « <semaine>_<nom> ») encore sous une clé
-- d'AVANT le n°345 (partie nom non normalisée : majuscules ou espaces), et leurs Schichten « bestaetigt » = celles que la paie lira en plus.
select count(distinct b.eintrag_id) as cles_anciennes,
       count(*) filter (where sch.value->>'st'='bestaetigt') as schichten_bestaetigt_sous_cle_ancienne
from public.bestaetigung_kv_eintraege b
left join lateral jsonb_each(case when jsonb_typeof(b.daten->'schichten')='object' then b.daten->'schichten' else '{}'::jsonb end) sch on true
where b.quelle='state:conf2' and position('_' in b.eintrag_id)>0
  and substr(b.eintrag_id, position('_' in b.eintrag_id)+1)
      <> lower(regexp_replace(btrim(substr(b.eintrag_id, position('_' in b.eintrag_id)+1)),'\s+',' ','g'));

-- #210 lohn:feiertag_stundengenau · fait MONTER une paie (aucune baisse possible) :
-- INDICATEUR seulement : saisies Ist (table ist_zeiten) qui passent minuit (bis < von). Le compte exact (lendemain = Feiertag,
-- et Schichten du plan) demande les fonctions de paie.
select count(*) filter (where bis < von) as ist_passe_minuit, count(*) as ist_total
from public.ist_zeiten where von is not null and bis is not null;

-- #211 lohn:minijob_baustelle_mindest · fait MONTER une paie (aucune baisse possible) :
-- population touchée = nombre de Minijobs (vertrag geringfuegig_*), dans app:stammdaten (value::jsonb).
select count(*) filter (where m->>'vertrag' like 'geringfuegig%') as minijobs, count(*) as ma_total
from public.app_state s, jsonb_array_elements((s.value::jsonb)->'mitarbeiter') m where s.key='app:stammdaten';
