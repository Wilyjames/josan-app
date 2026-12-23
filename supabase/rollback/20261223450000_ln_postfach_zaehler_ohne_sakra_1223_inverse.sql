-- Rückweg von 20261223450000_ln_postfach_zaehler_ohne_sakra_1223.sql : die Regel von 20261030240000, dann derselbe Neustand. Keine Fiche wird berührt.
create or replace function public.dokument_offene_pflicht(p_dok jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select jsonb_typeof(p_dok) = 'object'
     and jsonb_typeof(p_dok -> 'zuErgaenzen') = 'array'
     and exists (
       select 1
         from jsonb_array_elements(p_dok -> 'zuErgaenzen') e(x)
        where jsonb_typeof(e.x) = 'object'
          and (btrim(coalesce(e.x ->> 'feld', '')) <> '' or btrim(coalesce(e.x ->> 'label', '')) <> '')
          and case jsonb_typeof(e.x -> 'pflicht')
                when 'boolean' then (e.x ->> 'pflicht')::boolean
                when 'string'  then (e.x ->> 'pflicht') <> ''
                when 'number'  then (e.x ->> 'pflicht')::numeric <> 0
                when 'object'  then true
                when 'array'   then true
                else false
              end
          and not (jsonb_typeof(e.x -> 'quittung') = 'object'
                   and btrim(coalesce(e.x -> 'quittung' ->> 'motiv', '')) <> '')
     )
$$;
revoke all on function public.dokument_offene_pflicht(jsonb) from public, anon;
grant execute on function public.dokument_offene_pflicht(jsonb) to authenticated, service_role;

-- Der gespeicherte Stand wird einmal neu gerechnet (sonst bliebe die alte Zahl bis zur nächsten Schreibung stehen).
select public.dokumente_kopf_stand_setzen(a.key, a.value, a.version, a.updated_at)
  from public.app_state a
 where a.key = 'state:dokumente';
