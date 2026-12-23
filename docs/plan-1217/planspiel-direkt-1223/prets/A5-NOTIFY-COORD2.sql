-- A5-MITTEILUNGEN, 23.12.2026, pour COORD2 : combien de cloches sont restées dans l'ancienne copie. Aucun nom, aucun texte dans le résultat ; n'écrit rien.
-- Essayée au banc sur trois cloches inventées. Rien n'est à renvoyer d'office : une vieille cloche rejouée sonnerait comme neuve.
-- LECTURE SEULE, des nombres seulement : cloches des 14 derniers jours présentes dans l'ancienne copie (state:notifv2) et absentes de la table.
with alt as (
  select x ->> 'id' as id, coalesce(x ->> 'typ', '?') as typ, split_part(coalesce(x ->> 'an', '?'), ':', 1) as art, x ->> 'titel' as titel, x ->> 'text' as text,
         (x ->> 'created_at')::timestamptz as am
    from (select e as x from public.app_state s, jsonb_array_elements(case when jsonb_typeof(s.value::jsonb) = 'array' then s.value::jsonb else '[]'::jsonb end) e where s.key = 'state:notifv2'
          union select z.daten from public.kv_zeilen z where z.domaene = 'notifv2' and jsonb_typeof(z.daten) = 'object') q
   where x ->> 'created_at' ~ '^\d{4}-\d\d-\d\dT' and (x ->> 'created_at')::timestamptz > now() - interval '14 days'
), urteil as (
  select a.*, exists (select 1 from public.notifications n where n.quelle_id = left(a.id, 160)) as da,
         exists (select 1 from public.notifications n where n.typ = a.typ and n.titel = left(a.titel, 200) and coalesce(n.text, '') = coalesce(left(a.text, 2000), '')
                   and n.created_at between a.am - interval '1 day' and a.am + interval '1 day') as gleiche
    from alt a
)
select coalesce(typ, '— TOUTES —') as typ, count(*) as ancienne_copie, count(*) filter (where da) as aussi_dans_la_table,
       count(*) filter (where not da and gleiche) as meme_contenu_autre_id, count(*) filter (where not da and not gleiche) as manquent,
       count(*) filter (where not da and not gleiche and art = 'ma') as manquent_employe, count(*) filter (where not da and not gleiche and art = 'konto') as manquent_compte,
       min(am) filter (where not da and not gleiche)::date as premiere, max(am) filter (where not da and not gleiche)::date as derniere
  from urteil group by rollup (typ) order by manquent desc, typ;
