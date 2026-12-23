-- =============================================================================
-- 20261223307000 · S2-HANDELN (23.12.2026, COORD2 21:22) — « VERTRETUNG OHNE RECHT » NE SONNE PLUS QUAND LE DROIT ARRIVE LE JOUR MÊME.
-- Depuis fix:vertretung_recht_1217 (20261217200500), l'horloge donne au remplaçant, pour le jour de l'absence, les droits du profil
-- remplacé. n3_traeger_ohne_recht jugeait encore le seul profil principal : elle signalait un manque que l'horloge comble.
-- josan_vertretung_gedeckt(konto, funktion, recht, tag) : vrai seulement si TOUT est vrai :
--   · la clé fix:vertretung_recht_1217 est « an » ;
--   · un Hauptträger de la même fonction est en vigueur ce jour, et son profil a le droit de l'écran ;
--   · ce profil a une Vertretung (zwilling_vertretung), ce n'est ni « lohn » ni « master » (l'horloge ne les donne jamais) ;
--   · le compte est l'un de ceux à qui l'horloge donnerait le droit (zwilling_verteil_konten).
-- Sinon le cas sonne comme avant. Le Hauptträger sans droit sonne toujours. Aucun droit donné ni retiré, aucune écriture : lecture seule.
-- n3_traeger_ohne_recht : son corps de 20261213660700, une condition en plus. Clé AUS : le même résultat qu'hier.
-- INVERSE : supabase/rollback/20261223307000_josan_vertretung_gedeckt_1223_inverse.sql
-- BANC : src/__tests__/josan-handeln-1223/vertretung-gedeckt-pglite.test.js
-- =============================================================================
create or replace function public.josan_vertretung_gedeckt(p_konto uuid, p_funktion text, p_recht text, p_tag date)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.fix_vertretung_recht_1217_an() and exists (
    select 1
      from public.tagesbericht_zuordnungen h
      join public.profiles hp on hp.id = h.profil_id and coalesce(hp.aktiv, true)
      join public.zwilling_vertretung v on v.profil = hp.drole and v.vertretung is not null and v.profil not in ('lohn', 'master')
     where h.funktion_id = p_funktion and h.art = 'haupt' and h.archiviert_am is null and h.profil_id <> p_konto
       and h.gueltig_ab <= p_tag and (h.gueltig_bis is null or h.gueltig_bis >= p_tag)
       and exists (select 1 from public.role_permissions rp where rp.permission = p_recht and rp.rolle = public.rolle_aus_drole(hp.role, hp.drole))
       and p_konto = any (public.zwilling_verteil_konten(v.vertretung)));
$$;
revoke all on function public.josan_vertretung_gedeckt(uuid, text, text, date) from public, anon, authenticated;
grant execute on function public.josan_vertretung_gedeckt(uuid, text, text, date) to service_role;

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
