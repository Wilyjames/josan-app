-- A4 · 24.12.2026 — LECTURE SEULE. Les photos de la semaine (Lage › Bilanz) sont-elles entières ? Aucun nom, aucun texte.
-- « regeln_offen_ohne_bild » : règles du Kompass qui avaient un fait ouvert au moment de la photo et qui manquent sur la photo.
--   0 = entière. Plus de 0, ou beaucoup moins de sujets que les semaines voisines = photo prise trop tôt ou pendant une panne.
with r as (
  select a.value::jsonb as v from public.app_state a where a.key = 'state:smart-bilanz'
), b as (
  select w.value as w from r cross join lateral jsonb_array_elements((case when jsonb_typeof(r.v) = 'string' then (r.v #>> '{}')::jsonb else r.v end) -> 'wochen') w
)
select b.w ->> 'woche' as woche, to_char((b.w ->> 'zeit')::timestamptz at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI') as aufgenommen,
       jsonb_array_length(b.w -> 'file') as sachen,
       (select count(distinct x ->> 'regel') from jsonb_array_elements(b.w -> 'file') x) as regeln_im_bild,
       (select count(distinct z.regel) from public.zwilling_fakten z where z.quelle = 'kompass' and z.erste_am <= (b.w ->> 'zeit')::timestamptz
           and (z.offen or z.geschlossen_am > (b.w ->> 'zeit')::timestamptz)
           and not exists (select 1 from jsonb_array_elements(b.w -> 'file') x where x ->> 'regel' = z.regel)) as regeln_offen_ohne_bild
  from b order by 1 desc;
