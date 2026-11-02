-- Real server-side storage statistics for the administrator health screen.
-- Only counters are returned; document contents never leave PostgreSQL.
create or replace function public.app_speicher_statistik()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ergebnis jsonb;
begin
  if auth.uid() is null or not (
    coalesce(public.jwt_rolle() = 'administrator', false)
    or 'administrator' = any(coalesce(public.jwt_rollen(), '{}'::text[]))
  ) then
    raise exception 'Nicht berechtigt' using errcode = '42501';
  end if;

  with app as (
    select
      count(*)::bigint as eintraege,
      coalesce(sum(octet_length(key) + octet_length(value)), 0)::bigint as bytes,
      count(*) filter (where key like 'file:%')::bigint as dateien,
      coalesce(sum(octet_length(key) + octet_length(value))
        filter (where key like 'file:%'), 0)::bigint as datei_bytes
    from public.app_state
  ), dateiindex as (
    select case
      when jsonb_typeof(value::jsonb) = 'array' then jsonb_array_length(value::jsonb)
      else 0
    end::bigint as eintraege
    from public.app_state
    where key = 'state:fileindex'
  ), objekte as (
    select
      count(*)::bigint as eintraege,
      coalesce(sum(case
        when metadata ->> 'size' ~ '^\d+$' then (metadata ->> 'size')::bigint
        else 0
      end), 0)::bigint as bytes
    from storage.objects
  )
  select jsonb_build_object(
    'appStateEintraege', app.eintraege,
    'appStateBytes', app.bytes,
    'dateien', app.dateien,
    'dateiBytes', app.datei_bytes,
    'dateiindexEintraege', coalesce(dateiindex.eintraege, 0),
    'storageObjekte', objekte.eintraege,
    'storageBytes', objekte.bytes,
    'dokumentBytes', app.datei_bytes + objekte.bytes,
    'datenbankBytes', pg_database_size(current_database())
  ) into ergebnis
  from app
  cross join objekte
  left join dateiindex on true;

  return ergebnis;
end;
$$;

revoke all on function public.app_speicher_statistik() from public, anon;
grant execute on function public.app_speicher_statistik() to authenticated, service_role;

comment on function public.app_speicher_statistik() is
  'Administrator-only live storage counters for System-Health; returns no document content.';
