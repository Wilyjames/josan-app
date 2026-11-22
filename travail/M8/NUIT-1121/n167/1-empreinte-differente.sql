-- n°167 · recompte 1 « empreinte différente » (CONF2-1) — LECTURE SEULE, un seul nombre, aucun nom.
-- Compte les confirmations (state:conf2, bestaetigung_kv_eintraege) des semaines qui touchent novembre 2026
-- (semaines finissant entre le 01.11 et le 06.12) dont la case du plan porte TOUJOURS la même personne,
-- mais dont l'empreinte de position (snap : jour, Baustelle, Uhrzeit-Titel) ne correspond plus à la case.
-- Même logique que la mesure CONF2-1 de M8 (mesure-empreinte.sql), réduite à novembre et à un nombre.
with wochen as (
  select substr(w.key, 11) as woche, w.value::jsonb as wk,
         to_date(split_part(substr(w.key, 11), '-', 2), 'DD.MM.YY') - 6 as montag
  from public.app_state w
  where w.key like 'plan:week:%'
    and to_date(split_part(substr(w.key, 11), '-', 2), 'DD.MM.YY') between date '2026-11-01' and date '2026-12-06'),
e as (
  select split_part(k.eintrag_id, '_', 1) as woche,
         public.app_state_ma_namensschluessel(substr(k.eintrag_id, strpos(k.eintrag_id, '_') + 1)) as nk,
         s.value -> 'snap' as snap,
         regexp_match(s.key, '^b(\d+):t(\d+):p(\d+)$') as m
  from public.bestaetigung_kv_eintraege k,
       jsonb_each(case when jsonb_typeof(k.daten -> 'schichten') = 'object' then k.daten -> 'schichten' else '{}'::jsonb end) s
  where k.quelle = 'state:conf2' and strpos(k.eintrag_id, '_') > 1),
z as (
  select e.nk, e.snap, w.montag, e.m[2]::int as d,
         w.wk -> 'blocks' -> (e.m[1]::int) as blk,
         w.wk -> 'blocks' -> (e.m[1]::int) -> 'p' -> (e.m[3]::int) -> (e.m[2]::int) as c
  from e join wochen w using (woche) where e.m is not null),
j as (
  select z.*,
    public.app_state_ma_namensschluessel(coalesce(nullif(btrim(coalesce(c ->> 2, '')), ''), c ->> 1, '')) as zk,
    to_char(montag + d, 'YYYY-MM-DD') as plan_d,
    public.app_state_ma_namensschluessel(coalesce(nullif(blk -> 't' ->> d, ''),
      (select x from jsonb_array_elements_text(case when jsonb_typeof(blk -> 't') = 'array' then blk -> 't' else '[]'::jsonb end) x where x <> '' limit 1), '—')) as plan_b,
    public.app_state_ma_namensschluessel(blk -> 'd' -> d ->> 8) as plan_t
  from z)
select count(*) as empreinte_differente
from j
where zk is not distinct from nk and jsonb_typeof(snap) = 'object' and (
      (snap ->> 'd') is distinct from plan_d
   or public.app_state_ma_namensschluessel(snap ->> 'b') is distinct from plan_b
   or public.app_state_ma_namensschluessel(snap ->> 't') is distinct from plan_t);
