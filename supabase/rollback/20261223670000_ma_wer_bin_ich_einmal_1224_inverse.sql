-- Retour de 20261223670000 : les quatre fonctions reprennent leur texte d'avant, à l'octet. Droits d'exécution inchangés.
do $do$
begin
  if exists (select 1 from pg_proc p where p.oid = to_regprocedure('public.app_state_eigener_name()') and position('20261223670000' in p.prosrc) > 0) then
    execute $f$CREATE OR REPLACE FUNCTION public.app_state_eigener_name()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select nullif(lower(btrim(coalesce(m.name, case when not public.app_state_ma_sitzung() then p.name end, ''))), '')
    from public.profiles p
    left join public.mitarbeiter m
      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id),
                         case when not public.app_state_ma_sitzung() then public.ma_von_name(p.name) end)
   where p.id = auth.uid() and coalesce(p.aktiv, true)
     and not public.app_state_profil_akte_belegt(p.id)
   limit 1;
$function$$f$;
  end if;
  if exists (select 1 from pg_proc p where p.oid = to_regprocedure('public.app_state_ma_akte()') and position('20261223670000' in p.prosrc) > 0) then
    execute $f$CREATE OR REPLACE FUNCTION public.app_state_ma_akte(OUT ma_id text, OUT ma_name text)
 RETURNS record
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_mid  text;
  v_mail text;
  v_sd   jsonb;
  v_e    jsonb;
begin
  select nullif(btrim(coalesce(p.mitarbeiter_id, '')), ''), lower(btrim(coalesce(p.email, '')))
    into v_mid, v_mail
    from public.profiles p where p.id = auth.uid();
  begin
    select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  if jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then
    if v_mid is not null then
      select e into v_e from jsonb_array_elements(v_sd -> 'mitarbeiter') e
       where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'id', '')) = v_mid limit 1;
    end if;
    if v_e is null and coalesce(v_mail, '') <> '' then
      select e into v_e from jsonb_array_elements(v_sd -> 'mitarbeiter') e
       where jsonb_typeof(e) = 'object' and lower(btrim(coalesce(e ->> 'email', ''))) = v_mail limit 1;
    end if;
  end if;
  ma_id   := coalesce(nullif(btrim(coalesce(v_e ->> 'id', '')), ''), v_mid);
  ma_name := public.app_state_ma_namensschluessel(v_e ->> 'name');
  if ma_name is null and v_mid is not null then
    -- la fiche table (lecture déjà basculée) : même identité, même nom
    select public.app_state_ma_namensschluessel(m.name) into ma_name
      from public.mitarbeiter m
     where m.id = public.ma_von_source(v_mid) and m.deleted_at is null;
  end if;
end $function$$f$;
  end if;
  if exists (select 1 from pg_proc p where p.oid = to_regprocedure('public.app_state_eigene_ids()') and position('20261223670000' in p.prosrc) > 0) then
    execute $f$CREATE OR REPLACE FUNCTION public.app_state_eigene_ids()
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select coalesce(array_agg(distinct i) filter (where i is not null and i <> ''), '{}')
    from public.profiles p
    left join public.mitarbeiter m
      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id),
                         case when not public.app_state_ma_sitzung() then public.ma_von_name(p.name) end)
    cross join lateral unnest(array[p.mitarbeiter_id, m.source_key,
                                    regexp_replace(coalesce(m.source_key, ''), '^ma:', ''), m.id::text]) as t(i)
   where p.id = auth.uid() and coalesce(p.aktiv, true)
     and not public.app_state_profil_akte_belegt(p.id);
$function$$f$;
  end if;
  if exists (select 1 from pg_proc p where p.oid = to_regprocedure('public.app_state_ma_sitzung()') and position('20261223670000' in p.prosrc) > 0) then
    execute $f$CREATE OR REPLACE FUNCTION public.app_state_ma_sitzung()
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rollen public.rolle[];
begin
  if v_claims = '' then return false; end if;
  if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  -- EXT-13 : une fois, pas une par ligne de role_permissions (PERF : sans cast, par le PK)
  v_rollen := public.aktuelle_rollen_enum();
  if not exists (select 1 from public.role_permissions rp
                  where rp.rolle = any (v_rollen)) then
    return true;   -- la règle de prod (20261103120000), inchangée
  end if;
  -- 433010 (k1 S1) : sous read_from[ma:schutz_kontoart] = an, le type de compte décide aussi
  if not coalesce((select c.value ->> 'ma:schutz_kontoart' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return false;   -- AUS : la prod d'aujourd'hui
  end if;
  return v_rollen = array['mitarbeiter']::public.rolle[]
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'mitarbeiter');
end $function$$f$;
  end if;
end
$do$;
