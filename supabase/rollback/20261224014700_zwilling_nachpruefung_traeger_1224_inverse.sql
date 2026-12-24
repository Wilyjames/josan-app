-- Retour de 20261224014700_zwilling_nachpruefung_traeger_1224 : seul l'ancien corps est reconnu.
create or replace function public.zwilling_traeger_wahr()
returns text[] language plpgsql stable security definer set search_path = '' as $$
declare v_heute date := (now() at time zone 'Europe/Berlin')::date; v text[];
begin
  if not public.n3_traeger_ohne_recht_an()
     or (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.n3_traeger_ohne_recht()')) is distinct from '0a001b21fa5720715c99a7b6ae67075b' then return null; end if;
  select coalesce(array_agg(distinct lower('kompass:traeger_ohne_recht:tor:' || z.profil_id || ':' || z.funktion_id || ':' || z.art || ':' || r.recht)), '{}'::text[]) into v
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
    join public.profiles p on p.id = z.profil_id and coalesce(p.aktiv, true)
   cross join lateral (select public.n3_traeger_recht(z.funktion_id) as recht) r
   where z.archiviert_am is null and z.gueltig_ab <= v_heute and (z.gueltig_bis is null or z.gueltig_bis >= v_heute) and r.recht is not null
     and exists (select 1 from public.tagesbericht_ablaeufe a cross join lateral jsonb_array_elements(a.schritte) s(value)
                  where a.archiviert_am is null and jsonb_typeof(s.value) = 'object' and s.value ->> 'funktion_id' = z.funktion_id)
     and not exists (select 1 from public.role_permissions rp where rp.permission = r.recht and rp.rolle::text = any (public.rollen_von(p.id)))
     and not (z.art = 'vertretung' and public.josan_vertretung_gedeckt(z.profil_id, z.funktion_id, r.recht, v_heute));
  return v;
end;
$$;
