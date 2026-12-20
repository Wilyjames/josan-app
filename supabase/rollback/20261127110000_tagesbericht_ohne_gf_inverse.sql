-- Inverse de 20261127110000_tagesbericht_ohne_gf.sql : rend les corps d'avant, MOT POUR MOT
-- (20261124230000 pour tagesbericht_soll_tage, tagesbericht_stand, tagesbericht_erinnern ; 20261126100000 pour
-- tagesbericht_team), mêmes droits ; retire le déclencheur tagesbericht_zuordnung_ohne_gf et sa fonction ; puis
-- public.tagesbericht_schreibt(uuid), que plus rien n'appelle.
-- Aucune table, aucune donnée touchée. Aucun DELETE. La Geschäftsführung redevient une rédactrice attendue.

-- ② ③ ④ les corps de 20261124230000, à l'octet
create or replace function public.tagesbericht_soll_tage(p_profil uuid, p_von date, p_bis date)
returns table (datum date, erfasst boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_bis date := least(p_bis, public.tagesbericht_heute() - 1);
  v_fei date[];
begin
  if p_profil is null or p_von is null or v_bis is null or v_bis < p_von then return; end if;
  v_fei := public.tagesbericht_feiertage_rp(extract(year from p_von)::int)
        || public.tagesbericht_feiertage_rp(extract(year from v_bis)::int);
  return query
    select t.d,
           coalesce((select public.tagesbericht_tag_erfasst(g.id) from public.tagesbericht_tage g
                      where g.profil_id = p_profil and g.datum = t.d and g.archiviert_am is null), false)
      from (select p_von + n as d from generate_series(0, v_bis - p_von) n) t
     where extract(isodow from t.d) < 6
       and not (t.d = any (v_fei))
       and exists (select 1 from public.tagesbericht_zuordnungen z
                     join public.tagesbericht_funktionen f on f.id = z.funktion_id
                    where z.profil_id = p_profil and z.archiviert_am is null
                      and z.gueltig_ab <= t.d and (z.gueltig_bis is null or z.gueltig_bis >= t.d)
                      -- N4 : une fonction archivée clôt ses jours dus au jour (Berlin) de l'archivage ; ceux d'avant restent dus
                      and (f.archiviert_am is null or (f.archiviert_am at time zone 'Europe/Berlin')::date >= t.d))
       and not exists (select 1 from public.tagesbericht_tage g
                        where g.profil_id = p_profil and g.datum = t.d and g.archiviert_am is null and g.status = 'feiertag')
     order by t.d;
end;
$$;
revoke all on function public.tagesbericht_soll_tage(uuid, date, date) from public, anon, authenticated;
grant execute on function public.tagesbericht_soll_tage(uuid, date, date) to service_role;

create or replace function public.tagesbericht_stand(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date;
begin
  perform public.tagesbericht_erinnerung_konto();
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 62 then
    raise exception 'Zeitraum ungültig (höchstens 62 Tage)' using errcode = '22023';
  end if;
  v_heute := public.tagesbericht_heute();
  return jsonb_build_object(
    'heute', v_heute, 'von', p_von, 'bis', p_bis,
    'personen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'profil_id', w.id,
               'email', w.email,
               'offen', s.offen,
               'erfasst', s.erfasst,
               'soll', s.soll,
               'letzter_tag', (select max(g.datum) from public.tagesbericht_tage g
                                where g.profil_id = w.id and g.archiviert_am is null and g.datum <= v_heute
                                  and public.tagesbericht_tag_erfasst(g.id)),
               'letzte_erinnerung', (select max(r.gesendet_am) from public.tagesbericht_erinnerungen r
                                      where r.an_profil = w.id and r.archiviert_am is null),
               'heute_erinnert', exists (select 1 from public.tagesbericht_erinnerungen r
                                          where r.an_profil = w.id and r.archiviert_am is null and r.tag = v_heute))
             order by w.id)
        from (select p.id, p.email from public.profiles p
               where p.role = 'disposition' and coalesce(p.aktiv, true)
                 and exists (select 1 from public.tagesbericht_zuordnungen z
                               join public.tagesbericht_funktionen f on f.id = z.funktion_id
                              cross join lateral (select least(z.gueltig_bis, (f.archiviert_am at time zone 'Europe/Berlin')::date) as ende) e
                              where z.profil_id = p.id and z.archiviert_am is null
                                and z.gueltig_ab <= p_bis and (e.ende is null or e.ende >= greatest(p_von, z.gueltig_ab)))) w
        cross join lateral (
          select coalesce(jsonb_agg(t.datum order by t.datum) filter (where not t.erfasst), '[]'::jsonb) as offen,
                 count(*) filter (where t.erfasst)::int as erfasst,
                 count(*)::int as soll
            from public.tagesbericht_soll_tage(w.id, p_von, p_bis) t) s), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.tagesbericht_stand(date, date) from public, anon;
grant execute on function public.tagesbericht_stand(date, date) to authenticated, service_role;

create or replace function public.tagesbericht_erinnern(p_profil uuid, p_tage date[])
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.tagesbericht_erinnerung_konto();
  v_heute date := public.tagesbericht_heute();
  v_tage date[];
  v_id uuid;
begin
  if p_profil is null or p_tage is null or cardinality(p_tage) = 0 or cardinality(p_tage) > 62
     or exists (select 1 from unnest(p_tage) u(d) where u.d is null) then
    raise exception 'Tage ungültig — 1 bis 62 Tage' using errcode = '22023';
  end if;
  v_tage := array(select distinct u.d from unnest(p_tage) u(d) order by u.d);
  if v_tage[cardinality(v_tage)] - v_tage[1] > 400 then
    raise exception 'Tage ungültig — 1 bis 62 Tage' using errcode = '22023';
  end if;
  if p_profil = ich then
    raise exception 'Keine Erinnerung an dich selbst' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles p where p.id = p_profil and p.role = 'disposition' and coalesce(p.aktiv, true)) then
    raise exception 'Person unbekannt oder kein aktives Büro-Konto' using errcode = '22023';
  end if;
  if exists (select 1 from public.tagesbericht_erinnerungen r
              where r.an_profil = p_profil and r.tag = v_heute and r.archiviert_am is null) then
    raise exception 'Heute schon erinnert' using errcode = '22023';
  end if;
  if exists (select 1 from unnest(v_tage) u(d)
              where u.d not in (select t.datum from public.tagesbericht_soll_tage(p_profil, v_tage[1], v_tage[cardinality(v_tage)]) t
                                 where not t.erfasst)) then
    raise exception 'Diese Tage sind nicht offen — bitte neu laden' using errcode = '22023';
  end if;
  begin
    insert into public.tagesbericht_erinnerungen (an_profil, von_profil, tage, tag)
    values (p_profil, ich, v_tage, v_heute)
    returning id into v_id;
  exception when unique_violation then
    -- deux expéditeurs au même instant : le second l'apprend
    raise exception 'Heute schon erinnert' using errcode = '22023';
  end;
  return jsonb_build_object('id', v_id, 'text', public.tagesbericht_erinnerung_text(v_tage));
end;
$$;
revoke execute on function public.tagesbericht_erinnern(uuid, date[]) from public, anon;
grant execute on function public.tagesbericht_erinnern(uuid, date[]) to authenticated, service_role;

-- ⑤ le corps de 20261126100000, à l'octet
create or replace function public.tagesbericht_team(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then
    raise exception 'Zeitraum ungültig (höchstens 400 Tage)' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'standard', (select e.wert from public.tagesbericht_einstellungen e where e.schluessel = 'standardzeit'),
    'personen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'profil_id', w.profil_id,
               'email', (select p.email from public.profiles p where p.id = w.profil_id),
               'person', (select jsonb_build_object('std_von', to_char(x.std_von, 'HH24:MI'), 'std_bis', to_char(x.std_bis, 'HH24:MI'), 'farbe', x.farbe)
                            from public.tagesbericht_personen x where x.profil_id = w.profil_id),
               'funktionen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art,
                                 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis) order by z.funktion_id)
                                from public.tagesbericht_zuordnungen z
                               where z.profil_id = w.profil_id and z.archiviert_am is null
                                 and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)), '[]'::jsonb),
               'tage', coalesce((select jsonb_agg(jsonb_build_object(
                           'datum', g.datum, 'status', g.status,
                           'von', to_char(g.von, 'HH24:MI'), 'bis', to_char(g.bis, 'HH24:MI'), 'nachgetragen', g.nachgetragen,
                           'n_erledigt', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.erledigt is not null),
                           -- Kompakt (20261126100000) : le Geplant du jour compte comme un Geplant (vide : le compte d'hier)
                           'n_geplant', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.geplant is not null)
                                        + case when g.geplant is not null then 1 else 0 end,
                           'n_ziel', (select count(*) from public.tagesbericht_eintraege e where e.tag_id = g.id and e.zielbezug is not null))
                           order by g.datum)
                          from public.tagesbericht_tage g
                         where g.profil_id = w.profil_id and g.archiviert_am is null and g.datum between p_von and p_bis), '[]'::jsonb))
             order by w.profil_id)
        from (select z.profil_id from public.tagesbericht_zuordnungen z
               where z.archiviert_am is null and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)
              union
              select g.profil_id from public.tagesbericht_tage g
               where g.archiviert_am is null and g.datum between p_von and p_bis) w), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_team(date, date) from public, anon;
grant execute on function public.tagesbericht_team(date, date) to authenticated, service_role;

-- ⑥ la garde du Stamm
drop trigger if exists tagesbericht_zuordnung_ohne_gf on public.tagesbericht_zuordnungen;
drop function if exists public.tagesbericht_zuordnung_ohne_gf();

-- ① la règle tombe en dernier (plus personne ne l'appelle)
drop function if exists public.tagesbericht_schreibt(uuid);
