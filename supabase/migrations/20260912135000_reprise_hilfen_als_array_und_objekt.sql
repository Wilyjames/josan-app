-- ============================================================
--  DEUX AIDES POUR LES REPRISES : LIRE UN CHAMP SANS SUPPOSER SA FORME.
--  Wortlaut n°215 (12.09.2026).
--
--  LE DÉFAUT QUE CES DEUX FONCTIONS SUPPRIMENT. Une reprise qui déverse le
--  magasin dans les tables écrit partout la même phrase :
--      for x in select * from jsonb_array_elements(coalesce(p->'anrs', '[]'::jsonb))
--  Elle suppose que `anrs` est un tableau. Si le champ porte autre chose — une
--  chaîne, un nombre, `null` écrit comme scalaire, un objet laissé par une
--  version plus ancienne du module — la base répond « cannot extract elements
--  from a scalar » et la migration ENTIÈRE s'arrête. Or le magasin n'a aucun
--  schéma : rien n'a jamais empêché un champ de changer de forme entre deux
--  versions de l'app, et les plus vieilles lignes sont précisément celles dont
--  personne ne se souvient.
--
--  CE QUE `coalesce` NE FAIT PAS. Il ne remplace que le `null` SQL. Un `"x"`
--  ou un `3` passent au travers et arrivent intacts dans la fonction qui les
--  refuse. Le garde-fou avait donc l'air d'être là, et n'attrapait rien :
--  c'est la forme la plus coûteuse d'un garde-fou, celle qui rassure.
--
--  CE QUE CES DEUX-CI FONT. Elles jugent la forme réelle et rendent toujours
--  quelque chose de parcourable : le tableau s'il y en a un, une liste vide
--  sinon. Une donnée d'une forme inattendue est ALORS ignorée, au lieu
--  d'arrêter le déversement de tout un domaine.
-- ============================================================

create or replace function public.als_array(p jsonb)
returns jsonb
language sql
immutable
as $$
  select case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end;
$$;

comment on function public.als_array(jsonb) is
  'Rend p si c''est un tableau, sinon un tableau vide. A utiliser partout ou une reprise parcourt un champ du magasin : coalesce ne rattrape que le null SQL, pas un scalaire.';

create or replace function public.als_objekt(p jsonb)
returns jsonb
language sql
immutable
as $$
  select case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end;
$$;

comment on function public.als_objekt(jsonb) is
  'Rend p si c''est un objet, sinon un objet vide. Meme raison que als_array : jsonb_each refuse un scalaire et arrete la migration entiere.';
