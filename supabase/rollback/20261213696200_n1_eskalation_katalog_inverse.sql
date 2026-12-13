-- Inverse de 20261213696200 (N1, 13.12.2026) : rend netz_motor_empfaenger (20261201001100) et smart_relais_meine_profile
-- (20261113432290) et netz_verteilung_konten (20261213696000) à l'octet. N'efface rien : netz_eskalation_katalog_an() reste (plus appelée), sans droit pour les rôles du client.
create or replace function public.netz_motor_empfaenger(p_palier int, p_funktion text, p_tag date)
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  v_t uuid := nullif(public.netz_motor_traeger(p_funktion, p_tag) ->> 'traeger', '')::uuid;
  v uuid;
begin
  if p_palier = 1 then
    return case when v_t is null then '{}'::uuid[] else array[v_t] end;
  elsif p_palier = 2 then
    -- le remplaçant (règle D1 : en vigueur, présent, sans « Kann nicht », plus petit rang) autre que le porteur du jour
    select z.profil_id into v from public.tagesbericht_zuordnungen z
     where z.funktion_id = p_funktion and z.art = 'vertretung' and z.archiviert_am is null
       and z.gueltig_ab <= p_tag and (z.gueltig_bis is null or z.gueltig_bis >= p_tag)
       and z.profil_id is distinct from v_t
       and not public.tagesbericht_abwesend_am(z.profil_id, p_tag)
       and not exists (select 1 from public.tagesbericht_absagen a where a.funktion_id = p_funktion and a.profil_id = z.profil_id
                          and a.datum = p_tag and a.archiviert_am is null)
     order by z.rang nulls last, z.gueltig_ab, z.profil_id
     limit 1;
    return case when v is null then '{}'::uuid[] else array[v] end;
  elsif p_palier = 3 then
    v := nullif(public.netz_motor_traeger(nullif(w ->> 'leitung_funktion', ''), p_tag) ->> 'traeger', '')::uuid;
    return case when v is null then '{}'::uuid[] else array[v] end;
  elsif p_palier = 4 then
    return coalesce((select array_agg(p.id order by p.id) from public.profiles p
                      where coalesce(p.aktiv, true) and not public.tagesbericht_schreibt(p.id)), '{}'::uuid[]);
  end if;
  return '{}'::uuid[];
end;
$$;
revoke all on function public.netz_motor_empfaenger(int, text, date) from public, anon, authenticated;
grant execute on function public.netz_motor_empfaenger(int, text, date) to service_role;

create or replace function public.smart_relais_meine_profile()
returns text[]
language plpgsql
stable security definer
set search_path to ''
as $$
declare
  ich uuid := auth.uid();
  prs text[];
begin
  if not public.smart_staffelstab_lage_an() then
    raise exception 'smart.staffelstab_lage ist aus' using errcode = '42501';
  end if;
  select array(
           select distinct d
             from unnest(array[case when p.role = 'mitarbeiter' then 'mitarbeiter'
                                    else nullif(btrim(coalesce(p.drole, '')), '') end]
                         || coalesce(p.droles, '{}'::text[])) as t(d)
            where nullif(btrim(coalesce(d, '')), '') is not null)
    into prs
    from public.profiles p where p.id = ich and coalesce(p.aktiv, false);
  if ich is null or coalesce(cardinality(prs), 0) = 0 then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return prs;
end
$$;
revoke all on function public.smart_relais_meine_profile() from public, anon, authenticated;

create or replace function public.netz_verteilung_konten(p_profil text)
returns uuid[] language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_pr regclass := to_regclass('public.profiles');
  v_tr regclass := to_regclass('public.zwilling_profil_traeger');
  v_name text := 'josan.nvk_' || md5(coalesce(p_profil, ''));
  v_c text := coalesce(current_setting(v_name, true), '');
  v_stempel text;
  v_k uuid[];
begin
  if coalesce(p_profil, '') = '' then return '{}'::uuid[]; end if;
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_pr) + pg_stat_get_xact_tuples_updated(v_pr) + pg_stat_get_xact_tuples_deleted(v_pr), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_tr) + pg_stat_get_xact_tuples_updated(v_tr) + pg_stat_get_xact_tuples_deleted(v_tr), 0)::text;
  if v_c <> '' and split_part(v_c, '#', 1) = v_stempel then
    return string_to_array(nullif(split_part(v_c, '#', 2), ''), ',')::uuid[];
  end if;
  select coalesce(array_agg(p.id order by p.id), '{}'::uuid[]) into v_k
    from public.profiles p
   where p.role = 'disposition' and coalesce(p.aktiv, true)
     and p_profil = any (public.zwilling_verteil_profile(p.id));
  perform set_config('josan.netz_verteilung_konten_lesungen', (coalesce(nullif(current_setting('josan.netz_verteilung_konten_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config(v_name, v_stempel || '#' || array_to_string(v_k, ','), true);
  return v_k;
end;
$$;
revoke all on function public.netz_verteilung_konten(text) from public, anon, authenticated;
grant execute on function public.netz_verteilung_konten(text) to service_role;
