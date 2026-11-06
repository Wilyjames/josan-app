-- =============================================================================
-- IST-MAID · R7 (06.11.2026) — COMBIEN DE CASES DE state:ist SONT RÉPARABLES SÛREMENT.
-- LECTURE SEULE, COMPTES SEULEMENT : aucune clé, aucun nom, aucune heure ne sort.
-- La règle est celle de src/lib/reparatur/r7IstMaId.js (r7Urteil), motif pour motif,
-- dans le même ordre ; le banc src/__tests__/r7-ist-maid-pglite.test.js joue les deux
-- sur le même monde et exige les mêmes comptes.
--   sicher                 : la cellule effective (abgerechnet avant gemeldet) porte un maId,
--                            sa fiche existe UNE fois dans app:stammdaten, même nom normalisé,
--                            et le name de la case (s'il y en a un) est ce nom-là ;
--   schon_maid             : la case a déjà un maId ;
--   kein_objekt            : la valeur n'est pas un objet ;
--   schluessel_unlesbar    : la clé n'a pas la forme <tag>_<bi>_<d>_<pi> ;
--   woche_fehlt            : pas de plan:week:<tag> ;
--   zelle_fehlt            : la semaine n'a pas cette cellule ;
--   zelle_ohne_maid        : la personne effective de la cellule n'a pas de maId ;
--   fiche_fehlt            : aucune fiche à ce maId ;
--   fiche_doppelt          : plusieurs fiches à ce maId ;
--   fiche_name_weicht_ab   : la fiche porte un autre nom que la cellule ;
--   eintrag_name_weicht_ab : la case nomme quelqu'un d'autre que la cellule.
-- Aucune fonction de l'app n'est appelée. N'écrit rien.
-- =============================================================================
with
ist as (
  select x.k, x.v
    from public.app_state a,
         lateral jsonb_each(case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb else '{}'::jsonb end) x(k, v)
   where a.key = 'state:ist'
),
fiche as (
  select nullif(btrim(m ->> 'id'), '') as id, m ->> 'name' as name
    from public.app_state a,
         lateral jsonb_array_elements(case when jsonb_typeof(a.value::jsonb -> 'mitarbeiter') = 'array'
                                           then a.value::jsonb -> 'mitarbeiter' else '[]'::jsonb end) m
   where a.key = 'app:stammdaten' and jsonb_typeof(m) = 'object'
),
e as (
  select ist.k, ist.v, regexp_match(ist.k, '^(.+)_(\d+)_(\d+)_(\d+)$') as m from ist
),
w as (
  select e.*, (select p.value::jsonb from public.app_state p where e.m is not null and p.key = 'plan:week:' || e.m[1]) as woche
    from e
),
z as (   -- la cellule, empaquetée (blocks[bi].p[pi][d] = [funktion, gemeldet, abgerechnet, auto, maId, abMaId, …]) ou non
  select w.*,
         case when w.woche is null or w.m is null then null
              when jsonb_typeof(w.woche -> 'blocks' -> (w.m[2]::int) -> 'p' -> (w.m[4]::int) -> (w.m[3]::int)) = 'array' then
                (select jsonb_build_object('gemeldet', c ->> 1, 'abgerechnet', c ->> 2, 'maId', c ->> 4, 'abMaId', c ->> 5)
                   from (select w.woche -> 'blocks' -> (w.m[2]::int) -> 'p' -> (w.m[4]::int) -> (w.m[3]::int) as c) q)
              when jsonb_typeof(w.woche -> 'blocks' -> (w.m[2]::int) -> 'pers' -> (w.m[4]::int) -> 'perDay' -> (w.m[3]::int)) = 'object' then
                w.woche -> 'blocks' -> (w.m[2]::int) -> 'pers' -> (w.m[4]::int) -> 'perDay' -> (w.m[3]::int)
         end as zelle
    from w
),
eff as (
  select z.*,
         case when coalesce(btrim(z.zelle ->> 'abgerechnet'), '') <> '' then btrim(z.zelle ->> 'abgerechnet')
              else btrim(coalesce(z.zelle ->> 'gemeldet', '')) end as eff_name,
         nullif(case when coalesce(btrim(z.zelle ->> 'abgerechnet'), '') <> '' then btrim(coalesce(z.zelle ->> 'abMaId', ''))
                     else btrim(coalesce(z.zelle ->> 'maId', '')) end, '') as eff_id
    from z
),
urteil as (
  select case
           when jsonb_typeof(eff.v) <> 'object' then 'kein_objekt'
           when nullif(btrim(coalesce(eff.v ->> 'maId', '')), '') is not null then 'schon_maid'
           when eff.m is null then 'schluessel_unlesbar'
           when eff.woche is null then 'woche_fehlt'
           when eff.zelle is null then 'zelle_fehlt'
           when eff.eff_id is null then 'zelle_ohne_maid'
           when (select count(*) from fiche f where f.id = eff.eff_id) = 0 then 'fiche_fehlt'
           when (select count(*) from fiche f where f.id = eff.eff_id) > 1 then 'fiche_doppelt'
           when (select lower(regexp_replace(btrim(coalesce(f.name, '')), '\s+', ' ', 'g')) from fiche f where f.id = eff.eff_id)
                <> lower(regexp_replace(eff.eff_name, '\s+', ' ', 'g')) then 'fiche_name_weicht_ab'
           when coalesce(btrim(eff.v ->> 'name'), '') <> ''
                and lower(regexp_replace(btrim(eff.v ->> 'name'), '\s+', ' ', 'g')) <> lower(regexp_replace(eff.eff_name, '\s+', ' ', 'g'))
                then 'eintrag_name_weicht_ab'
           else 'sicher' end as motif
    from eff
)
select motif, count(*)::int as anzahl from urteil group by motif
union all
select 'gesamt', count(*)::int from ist
order by 1;
