-- GEGENPROBE-lecture.sql — FONCTIONS-1, 24.12.2026
-- LECTURE SEULE. Rien n'est écrit. Ne rend que des nombres de lignes et des
-- sommes : aucun nom, aucune plaque, aucune adresse, aucun libellé.
-- But : compter en production les cas de l'audit AUDIT-STATISTIK-1224-GEGENPROBE.md
-- (A1, A2, A3, C1, B3, B6). Les coûts vivent dans public.app_state (key, value texte JSON).
-- Si une clé manque ou n'est pas du JSON, sa ligne rend 0 partout (pas d'erreur).
-- Jouée sur une base d'essai inventée (pglite, en mémoire), pas en production.
-- La première ligne (« forme ») dit si chaque clé a bien été lue comme un objet.

begin transaction read only;

with brut as (
  select key, case when left(ltrim(value), 1) = '{' then value::jsonb else '{}'::jsonb end as j
  from public.app_state
  where key in ('state:fuhrpark','state:material','state:statistik','state:verwaltung','state:finanzen')
),
fp as (select coalesce((select j from brut where key='state:fuhrpark'),  '{}'::jsonb) as j),
mt as (select coalesce((select j from brut where key='state:material'),  '{}'::jsonb) as j),
st as (select coalesce((select j from brut where key='state:statistik'), '{}'::jsonb) as j),
vw as (select coalesce((select j from brut where key='state:verwaltung'),'{}'::jsonb) as j),
vers as (select v from fp, jsonb_array_elements(case when jsonb_typeof(j->'versicherungen')='array' then j->'versicherungen' else '[]'::jsonb end) v),
kfz  as (select k from fp, jsonb_array_elements(case when jsonb_typeof(j->'kfzKosten')='array' then j->'kfzKosten' else '[]'::jsonb end) k),
bew  as (select b from mt, jsonb_array_elements(case when jsonb_typeof(j->'bewegungen')='array' then j->'bewegungen' else '[]'::jsonb end) b),
inv  as (select a from mt, jsonb_array_elements(case when jsonb_typeof(j->'inventar')='array' then j->'inventar' else '[]'::jsonb end) a),
eig  as (select e from st, jsonb_array_elements(case when jsonb_typeof(j->'eigeneKosten')='array' then j->'eigeneKosten' else '[]'::jsonb end) e),
vwk  as (select p from vw, jsonb_array_elements(case when jsonb_typeof(j->'kostenPositionen')='array' then j->'kostenPositionen' else '[]'::jsonb end) p),
z(t) as (select '^-?[0-9]+([.][0-9]+)?$')
select * from (
  -- 0. Forme : combien de clés lues comme objet (attendu : jusqu'à 5)
  select '0 forme: cles lues comme objet' as quoi, count(*)::numeric as lignes, null::numeric as somme_eur from brut where j <> '{}'::jsonb
  union all
  -- A1. Assurances : contrats, et factures Kfz de type « versicherung »
  select 'A1 contrats assurance', count(*), sum(case when v->>'beitrag' ~ (select t from z) then (v->>'beitrag')::numeric else 0 end) from vers
  union all
  select 'A1 kfzKosten art=versicherung', count(*), sum(case when k->>'betrag' ~ (select t from z) then (k->>'betrag')::numeric else 0 end) from kfz where k->>'art'='versicherung'
  union all
  select 'A1 ... dont avec lien versicherungId/quelleId (dedoublees)', count(*), sum(case when k->>'betrag' ~ (select t from z) then (k->>'betrag')::numeric else 0 end)
    from kfz where k->>'art'='versicherung' and coalesce(k->>'versicherungId', k->>'quelleId') is not null
  union all
  -- A1 double probable : facture « versicherung » SANS lien, pour un véhicule qui a aussi un contrat
  select 'A1 DOUBLE PROBABLE: facture sans lien + contrat sur le meme vehicule', count(*), sum(case when k->>'betrag' ~ (select t from z) then (k->>'betrag')::numeric else 0 end)
    from kfz where k->>'art'='versicherung' and coalesce(k->>'versicherungId', k->>'quelleId') is null
      and exists (select 1 from vers where v->>'fahrzeugId' = k->>'fahrzeugId')
  union all
  select 'kfzKosten toutes', count(*), sum(case when k->>'betrag' ~ (select t from z) then (k->>'betrag')::numeric else 0 end) from kfz
  union all
  -- C1. Positions sans date (comptées en entier dans chaque période)
  select 'C1 contrats assurance sans von ET sans bis', count(*), sum(case when v->>'beitrag' ~ (select t from z) then (v->>'beitrag')::numeric else 0 end)
    from vers where coalesce(v->>'von','')='' and coalesce(v->>'bis','')=''
  union all
  select 'C1 contrats assurance avec un seul des deux (von ou bis)', count(*), sum(case when v->>'beitrag' ~ (select t from z) then (v->>'beitrag')::numeric else 0 end)
    from vers where (coalesce(v->>'von','')='') <> (coalesce(v->>'bis','')='')
  union all
  select 'C1 kfzKosten sans datum', count(*), sum(case when k->>'betrag' ~ (select t from z) then (k->>'betrag')::numeric else 0 end) from kfz where coalesce(k->>'datum','')=''
  union all
  select 'C1 couts tapes (Statistik) sans datum', count(*), sum(case when e->>'betrag' ~ (select t from z) then (e->>'betrag')::numeric else 0 end) from eig where coalesce(e->>'datum','')=''
  union all
  select 'C1 couts Verwaltung sans datum', count(*), sum(case when p->>'betrag' ~ (select t from z) then (p->>'betrag')::numeric else 0 end) from vwk where coalesce(p->>'datum','')=''
  union all
  -- A2. Transferts : retour « defekt » né d'un transfert (compté casse au départ ET sortie à l'arrivée)
  select 'A2 mouvements materiel tous', count(*), null from bew
  union all
  select 'A2 retours quelle=transfer', count(*), null from bew where b->>'typ'='rueckgabe' and b->>'quelle'='transfer'
  union all
  select 'A2 DOUBLE: retours transfer ET zustand=defekt (somme = menge x prix article)', count(*),
    sum((case when b->>'menge' ~ (select t from z) then (b->>'menge')::numeric else 0 end)
      * (case when b->>'preis' ~ (select t from z) and (b->>'preis')::numeric > 0 then (b->>'preis')::numeric
           else coalesce((select case when a->>'preis' ~ (select t from z) then (a->>'preis')::numeric else 0 end from inv where a->>'id' = b->>'artikelId' limit 1), 0) end))
    from bew where b->>'typ'='rueckgabe' and b->>'quelle'='transfer' and lower(coalesce(b->>'zustand',''))='defekt'
  union all
  -- B3. Sorties sans prix, ni sur le mouvement ni sur l'article (0 € sans avis ; un prix standard peut encore jouer si la clé est allumée).
  select 'B3 articles inventaire', count(*), null from inv
  union all
  select 'B3 articles sans preis > 0', count(*), null from inv where not coalesce(a->>'preis' ~ (select t from z) and (a->>'preis')::numeric > 0, false)
  union all
  select 'B3 sorties (ausgabe) d articles sans preis > 0', count(*), null
    from bew where b->>'typ'='ausgabe' and not coalesce(b->>'preis' ~ (select t from z) and (b->>'preis')::numeric > 0, false) and not exists (select 1 from inv where a->>'id' = b->>'artikelId' and a->>'preis' ~ (select t from z) and (a->>'preis')::numeric > 0)
  union all
  -- A3. Coûts tapés dans une catégorie que l'app collecte déjà toute seule
  select 'A3 couts tapes (Statistik) tous', count(*), sum(case when e->>'betrag' ~ (select t from z) then (e->>'betrag')::numeric else 0 end) from eig
  union all
  select 'A3 couts tapes en categorie deja collectee (unterkunft, leasing, kraftstoff, material, ausbildung)', count(*), sum(case when e->>'betrag' ~ (select t from z) then (e->>'betrag')::numeric else 0 end)
    from eig where e->>'kategorie' in ('unterkunft','leasing','kraftstoff','material','ausbildung')
  union all
  select 'A3 couts Verwaltung tous', count(*), sum(case when p->>'betrag' ~ (select t from z) then (p->>'betrag')::numeric else 0 end) from vwk
  union all
  select 'A3 couts Verwaltung en categorie deja collectee', count(*), sum(case when p->>'betrag' ~ (select t from z) then (p->>'betrag')::numeric else 0 end)
    from vwk where p->>'kategorie' in ('unterkunft','leasing','kraftstoff','material','ausbildung')
) r
order by quoi;

rollback;
