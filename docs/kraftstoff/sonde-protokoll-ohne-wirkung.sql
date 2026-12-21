-- M9 (29.11) — wbfs : y a-t-il des lignes du protocole stellvertretend SANS effet dans state:fuelreq ?
-- LECTURE SEULE (transaction read only, rollback). Sortie : des NOMBRES et des JOURS DE BERLIN — aucun id, aucun nom.
--
-- Effet d'une ligne p (public.kraftstoff_beleg_stellvertretend) : son id (uuid) figure dans state:fuelreq.
--   · hochladen / ersetzen : la marque du Beleg `stellvertretend.protokollId` = p.id (stellvertretendAnwenden.js:21,
--     belegStellvertretend.js:177) ;
--   · ersetzen / entfernen : l'archive `ersetzteDateien[].protokollId` = p.id (stellvertretendAnwenden.js:19) ;
--   · entfernen : la marque `{ …marke, entfernt: true }` porte aussi p.id (l.22).
--   La garde serveur (20261127140000 l.406-421) n'efface jamais une marque ni une archive : une ligne appliquée
--   laisse donc toujours son id dans state:fuelreq.
-- « überholt » : une ligne « hochladen » sans effet visible, mais suivie, sur la même transaction, d'une ligne plus
--   récente qui, elle, a un effet (la marque a été réécrite par un « ersetzen » appliqué). On la compte À PART —
--   ce n'est pas une ligne orpheline à coup sûr.
begin transaction read only;

with s as (
  select coalesce((select value::jsonb from public.app_state where key = 'state:fuelreq'), '{}'::jsonb) as v
), st as (select v, v::text as t from s),
p as (
  select k.id, k.aktion, k.transaktion_id, k.am,
         (k.am at time zone 'Europe/Berlin')::date as tag_berlin,
         position(k.id::text in (select t from st)) > 0 as wirkt
    from public.kraftstoff_beleg_stellvertretend k
),
k as (
  select p.*,
         (not p.wirkt) and exists (select 1 from p q
                                    where q.transaktion_id = p.transaktion_id and q.am > p.am and q.wirkt) as ueberholt
    from p
)
-- 1. vue d'ensemble : par aktion et par état
select aktion,
       case when wirkt then 'mit Wirkung' when ueberholt then 'ohne Wirkung, später überholt' else 'OHNE WIRKUNG' end as zustand,
       count(*) as anzahl, min(tag_berlin) as erster_tag, max(tag_berlin) as letzter_tag
  from k group by 1, 2 order by 1, 2;

-- 2. les lignes OHNE WIRKUNG, par jour de Berlin et par aktion (nombres seuls)
with s as (select coalesce((select value::jsonb from public.app_state where key = 'state:fuelreq'), '{}'::jsonb)::text as t),
p as (select k.id, k.aktion, k.transaktion_id, k.am, (k.am at time zone 'Europe/Berlin')::date as tag_berlin,
             position(k.id::text in (select t from s)) > 0 as wirkt
        from public.kraftstoff_beleg_stellvertretend k)
select tag_berlin, aktion, count(*) as ohne_wirkung
  from p
 where not wirkt
   and not exists (select 1 from p q where q.transaktion_id = p.transaktion_id and q.am > p.am and q.wirkt)
 group by 1, 2 order by 1, 2;

-- 3. contexte (nombres seuls) : total du protocole, l'interrupteur, et la présence de state:fuelreq
select (select count(*) from public.kraftstoff_beleg_stellvertretend) as protokoll_zeilen,
       public.app_state_schalter_an('kraftstoff:beleg_stellvertretend') as schalter_an,
       exists (select 1 from public.app_state where key = 'state:fuelreq') as fuelreq_da;

rollback;
