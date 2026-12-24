-- INVERSE de 20261224004500_traeger_recht_alle_profile_1224 : le corps de 20261223307000, mot pour mot.
create or replace function public.n3_traeger_ohne_recht()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
begin
  if not public.n3_traeger_ohne_recht_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  -- Administrator ou Geschäftsführung, par le profil PRINCIPAL du compte appelant (jamais droles)
  if auth.uid() is null or not exists (
       select 1 from public.profiles p
        where p.id = auth.uid() and p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole in ('master', 'chefin')) then
    raise exception 'Nur für Administrator und Geschäftsführung' using errcode = '42501';
  end if;
  return jsonb_build_object('heute', v_heute, 'zeilen', coalesce((
    with schritte as (
      select s.value ->> 'funktion_id' as funktion_id, a.name as ablauf
        from public.tagesbericht_ablaeufe a
        cross join lateral jsonb_array_elements(a.schritte) s(value)
       where a.archiviert_am is null and jsonb_typeof(s.value) = 'object'
    ), zu as (
      select z.profil_id, z.funktion_id, z.art, f.name as funktion, public.n3_traeger_recht(z.funktion_id) as recht
        from public.tagesbericht_zuordnungen z
        join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
       where z.archiviert_am is null and z.gueltig_ab <= v_heute and (z.gueltig_bis is null or z.gueltig_bis >= v_heute)
    ), faelle as (
      select distinct zu.profil_id, zu.funktion_id, zu.funktion, zu.art, zu.recht,
             coalesce(nullif(btrim(p.name), ''), nullif(split_part(coalesce(p.email, ''), '@', 1), ''), 'Konto ohne Namen') as name,
             p.drole
        from zu
        join public.profiles p on p.id = zu.profil_id and coalesce(p.aktiv, true)
       where zu.recht is not null
         and exists (select 1 from schritte s where s.funktion_id = zu.funktion_id)
         and not exists (select 1 from public.role_permissions rp
                          where rp.permission = zu.recht
                            and rp.rolle = public.rolle_aus_drole(p.role, p.drole))
         and not (zu.art = 'vertretung' and public.josan_vertretung_gedeckt(zu.profil_id, zu.funktion_id, zu.recht, v_heute))   -- S2, 23.12.2026
    )
    select jsonb_agg(jsonb_build_object(
             'profil_id', f.profil_id, 'name', f.name, 'profil', f.drole,
             'funktion_id', f.funktion_id, 'funktion', f.funktion, 'art', f.art, 'recht', f.recht,
             'recht_label', coalesce((select k.label from public.rechte_katalog k where k.recht = f.recht), f.recht),
             'ablaeufe', (select jsonb_agg(distinct s.ablauf) from schritte s where s.funktion_id = f.funktion_id))
           order by f.name, f.funktion, f.art)
      from faelle f), '[]'::jsonb));
end;
$$;
revoke all on function public.n3_traeger_ohne_recht() from public, anon;
grant execute on function public.n3_traeger_ohne_recht() to authenticated, service_role;
