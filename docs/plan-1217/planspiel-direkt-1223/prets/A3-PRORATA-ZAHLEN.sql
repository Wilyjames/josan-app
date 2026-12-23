-- A3-PERSONAL · 23.12.2026 · LECTURE SEULE pour COORD2, avant d'allumer « verwaltung:ad4_urlaub_anteilig » = "ein".
-- Accordée au code 87b6097d496 (même calcul que 14b91a55001) (relecture d'A6 : six mois juste = encore réduit).
-- Règle corrigée le 23.12 : jamais sous le minimum légal (§§ 3, 4, 5 BUrlG). Rend TROIS NOMBRES, aucun nom, aucun jour :
--   konten_anders : personnes dont le droit et le reste baissent à l'écran dès l'allumage (entrée ou sortie dans l'année de leur compte)
--   unter_minimum : parmi elles, celles qui passeraient sous le minimum légal qui leur est dû. DOIT ÊTRE 0. Sinon : ne pas allumer.
--   ohne_vertrag  : personnes entrées ou sorties dans l'année, sans droit connu (rien ne change pour elles)
-- Un Anspruch tapé dans le compte n'est jamais touché par la règle : ces comptes ne sont pas comptés.
-- LIMITE : semaine de 5 jours ; droit par contrat 24 (Vollzeit) et 12 (Teilzeit), les nombres du code. Un autre réglage dans les
--   Lohn-Einstellungen ou des jours de travail par personne peuvent changer un peu « konten_anders ».
begin transaction read only;
with sd as (select value::jsonb j from public.app_state where key = 'app:stammdaten'),
vw as (select value::jsonb j from public.app_state where key = 'state:verwaltung'),
ma as (
  select m, (select j -> 'urlaubKonto' -> (m ->> 'id') from vw) k from sd, jsonb_array_elements(coalesce(j -> 'mitarbeiter', '[]'::jsonb)) m
   where coalesce(m ->> 'aktiv', 'true') <> 'false'
), p as (
  select row_number() over () nr, coalesce(nullif(k ->> 'jahr', '')::numeric::int, extract(year from now() at time zone 'Europe/Berlin')::int) jahr,
         case when m ->> 'eintritt' ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])' then left(m ->> 'eintritt', 10)::date end ein,
         case when m ->> 'austritt' ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])' then left(m ->> 'austritt', 10)::date end aus,
         case when btrim(coalesce(m ->> 'urlaubTage', '')) ~ '^\d+([.]\d+)?$' then (m ->> 'urlaubTage')::numeric
              when m ->> 'vertrag' like 'vollzeit%' then 24 when m ->> 'vertrag' like 'teilzeit%' then 12 end std
    from ma where btrim(coalesce(k ->> 'anspruch', '')) = ''
), p2 as (
  select nr, jahr, ein, case when aus < ein then null else aus end aus, std from p   -- retour dans la même année : l'ancienne date de sortie ne compte pas
), q as (
  select p.*, make_date(jahr, 1, 1) j1, make_date(jahr, 12, 31) j12, extract(year from ein) = jahr ein_hier, extract(year from aus) = jahr aus_hier from p2 p
), n as (
  -- mois entiers du calendrier sous contrat (la règle de l'app)
  select q.*, (select count(*) from generate_series(0, 11) g
                where (ein_hier is not true or ein <= (j1 + g * interval '1 month')::date)
                  and (aus_hier is not true or aus >= (j1 + (g + 1) * interval '1 month')::date - 1)) monate,
         case when aus_hier then aus else j12 end ende
    from q
), v as (
  -- mois de CONTRAT : depuis l'entrée, ou depuis le 1er janvier
  select n.*, w.bis_ende, w.bis_vorjahr, w.seit_januar, w.halbjahr_ende
    from n, lateral (
      select count(*) filter (where e.ab_ein <= ende) bis_ende, count(*) filter (where e.ab_ein < j1) bis_vorjahr,
             count(*) filter (where g <= 12 and (j1 + g * interval '1 month')::date - 1 <= ende) seit_januar,
             max(e.ab_ein) filter (where g = 6) halbjahr_ende
        from generate_series(1, 24) g,
             lateral (select case when extract(day from ein + g * interval '1 month') < extract(day from ein)
                                  then (ein + g * interval '1 month')::date else (ein + g * interval '1 month')::date - 1 end ab_ein) e) w
), t as (
  select v.*, least(std, 20) minimum,
         case when ein_hier and ((aus_hier and aus <= halbjahr_ende) or extract(month from ein) > 6) then bis_ende        -- § 5 Abs. 1 a, b
              when ein_hier then null
              when aus_hier and ein is not null and aus <= halbjahr_ende then bis_ende - bis_vorjahr                      -- b, commencé l'an passé
              when aus_hier and extract(month from aus) <= 6 then seit_januar end teil                                   -- c
    from v where (ein_hier or aus_hier) and monate < 12
), r as (
  select t.*, case when teil is null then minimum + (std - minimum) * monate / 12 else greatest(std * monate / 12, minimum * teil / 12) end roh from t
), z as (
  select r.*, case when roh - floor(roh) >= 0.5 then floor(roh) + 1 else round(roh, 2) end neu from r
)
select count(*) filter (where std > 0 and neu <> std) as konten_anders,
       count(*) filter (where std > 0 and neu < round(case when teil is null then minimum else minimum * teil / 12 end, 2)) as unter_minimum,
       count(*) filter (where std is null) as ohne_vertrag
  from z;
rollback;
