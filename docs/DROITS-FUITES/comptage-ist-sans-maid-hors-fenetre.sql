-- =============================================================================
-- DROITS-FUITES · B1 tour 2 ⑥ (06.11.2026) — EFFET DE BORD DE LA FENÊTRE, LECTURE SEULE, COMPTES SEULEMENT.
-- Depuis B1 tour 2, la part MA de state:ist ne lit que les semaines dont le lundi est entre
-- J − 76 et J + 63 (Berlin) — app_state_ma_woche_im_fenster. Une entrée SANS maId d'une semaine hors de
-- cette fenêtre ne part plus chez la MA, même quand la cellule du plan est à elle. Ses entrées
-- à SA maId partent toujours, quelle que soit la semaine.
-- Cette requête compte ces entrées. Elle ne rend que des nombres : aucune clé, aucun nom, aucune valeur.
-- Elle est autonome : elle n'appelle aucune fonction de 20261106120000, que la prod n'a pas encore.
-- À jouer par le coordinateur (prod, rôle lecture). N'écrit rien.
-- =============================================================================
with heute as (select (now() at time zone 'Europe/Berlin')::date as d),
ist as (
  select x.k, x.v
    from public.app_state a, lateral jsonb_each(case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb else '{}'::jsonb end) x(k, v)
   where a.key = 'state:ist'
),
eintrag as (   -- « <tag>_<bi>_<d>_<pi> » : le tag de semaine, comme ist_sicht le découpe
  select ist.k, ist.v,
         left(k2, length(k2) - strpos(reverse(k2), '_')) as tag,
         nullif(btrim(coalesce(case when jsonb_typeof(ist.v) = 'object' then ist.v ->> 'maId' end, '')), '') as maid
    from ist,
         lateral (select left(ist.k, length(ist.k) - strpos(reverse(ist.k), '_')) as k1) a,
         lateral (select left(a.k1, length(a.k1) - strpos(reverse(a.k1), '_')) as k2) b
),
woche as (
  select e.*, m,
         case when m is null then null
              else (select make_date(2000 + m[5]::int, m[4]::int, m[3]::int) - 6
                     where m[4]::int between 1 and 12 and m[3]::int between 1 and 31) end as montag
    from eintrag e,
         lateral (select regexp_match(coalesce(e.tag, ''), '^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})$') as m) r
),
urteil as (
  select w.*, h.d as heute,
         case when w.montag is null then 'tag_illisible_garde'
              when w.montag between h.d - 76 and h.d + 63 then 'dans_fenetre'
              when w.montag < h.d - 76 then 'hors_fenetre_passe'
              else 'hors_fenetre_futur' end as lage,
         exists (select 1 from public.app_state p where p.key = 'plan:week:' || w.tag) as plan_da
    from woche w cross join heute h
)
select lage,
       count(*)                                                as entrees,
       count(*) filter (where maid is null)                    as sans_maid,
       count(*) filter (where maid is null and plan_da)        as sans_maid_avec_plan,    -- celles qu'une MA pouvait recevoir avant
       count(distinct tag) filter (where maid is null)         as semaines_sans_maid,
       min(heute - montag) filter (where maid is null)         as age_min_jours,
       max(heute - montag) filter (where maid is null)         as age_max_jours
  from urteil
 group by lage
 order by lage;
-- Lecture : la ligne « hors_fenetre_passe » / « hors_fenetre_futur », colonne sans_maid_avec_plan, est
-- le nombre d'entrées qui ne partent plus chez la MA (borne haute : il faut encore que la cellule soit à
-- elle). « tag_illisible_garde » : tag non lisible — gardées, comme avant.
