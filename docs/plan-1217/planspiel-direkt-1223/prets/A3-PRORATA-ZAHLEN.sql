-- A3-PERSONAL · 23.12.2026 · LECTURE SEULE pour COORD2, avant d'allumer « verwaltung:ad4_urlaub_anteilig » = "ein".
-- Rend TROIS NOMBRES, aucun nom, aucun jour :
--   konten_anders      : personnes dont le droit et le reste baissen à l'écran dès l'allumage (entrée ou sortie dans l'année de leur compte)
--   unter_minimum      : parmi elles, celles qui passeraient sous 20 jours alors que le minimum légal entier leur est dû
--                        (entrée jusqu'au 01.07, ou sortie après le 30.06 ; semaine de 5 jours ; § 4 et § 5 BUrlG). À relire par la Lohnbuchhaltung.
--   ohne_vertrag       : personnes entrées ou sorties dans l'année, sans droit connu (rien ne change pour elles)
-- Un Anspruch tapé dans le compte n'est jamais touché par la règle : ces comptes ne sont pas comptés.
-- LIMITE : le droit par contrat est pris à 24 (Vollzeit) et 12 (Teilzeit), les nombres du code ; un autre nombre réglé dans les
--   Lohn-Einstellungen change « unter_minimum », presque jamais « konten_anders ».
begin transaction read only;
with sd as (select value::jsonb j from public.app_state where key = 'app:stammdaten'),
vw as (select value::jsonb j from public.app_state where key = 'state:verwaltung'),
ma as (
  select m, (select j -> 'urlaubKonto' -> (m ->> 'id') from vw) k from sd, jsonb_array_elements(coalesce(j -> 'mitarbeiter', '[]'::jsonb)) m
   where coalesce(m ->> 'aktiv', 'true') <> 'false'
), p as (
  select coalesce(nullif(k ->> 'jahr', '')::numeric::int, extract(year from now() at time zone 'Europe/Berlin')::int) jahr,
         case when m ->> 'eintritt' ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])' then left(m ->> 'eintritt', 10) end ein,
         case when m ->> 'austritt' ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])' then left(m ->> 'austritt', 10) end aus,
         case when btrim(coalesce(m ->> 'urlaubTage', '')) ~ '^\d+([.]\d+)?$' then (m ->> 'urlaubTage')::numeric
              when m ->> 'vertrag' like 'vollzeit%' then 24 when m ->> 'vertrag' like 'teilzeit%' then 12 end std
    from ma where btrim(coalesce(k ->> 'anspruch', '')) = ''
), n as (
  select p.*, left(ein, 4) = jahr::text as ein_hier, left(aus, 4) = jahr::text as aus_hier,
         (select count(*) from generate_series(1, 12) g
           where (left(ein, 4) is distinct from jahr::text or ein <= format('%s-%s-01', jahr, lpad(g::text, 2, '0')))
             and (left(aus, 4) is distinct from jahr::text
                  or aus >= to_char(make_date(jahr, g, 1) + interval '1 month' - interval '1 day', 'YYYY-MM-DD'))) monate
    from p
), r as (
  select n.*, case when std * monate / 12 - floor(std * monate / 12) >= 0.5 then floor(std * monate / 12) + 1 else round(std * monate / 12, 2) end neu
    from n where (ein_hier or aus_hier) and monate < 12
)
select count(*) filter (where std > 0 and neu <> std) as konten_anders,
       count(*) filter (where std >= 20 and neu < 20 and (not coalesce(ein_hier, false) or ein <= jahr || '-07-01')
                          and (not coalesce(aus_hier, false) or (aus > jahr || '-06-30' and not coalesce(ein_hier, false)))) as unter_minimum,
       count(*) filter (where std is null) as ohne_vertrag
  from r;
rollback;
