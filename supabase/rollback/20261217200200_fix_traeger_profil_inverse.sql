-- INVERSE de 20261217200200 (FIX-PROFILS lot 3) : zwilling_profil_traeger_setzen et zwilling_traeger_lesen rendues au corps
-- de 20261213121300 (à l'octet) ; fix_traeger_1217_an() et zwilling_traeger_ohne_profil_lesen() retirées. Aucune ligne touchée.
create or replace function public.zwilling_profil_traeger_setzen(p_profil text, p_konten uuid[])
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_neu uuid[];
  v_alt uuid[];
begin
  ich := public.zwilling_buero_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if p_profil is null or not (p_profil = any (public.zwilling_buero_profile())) then
    raise exception 'Unbekanntes Profil' using errcode = '22023';
  end if;
  select coalesce(array_agg(distinct k order by k), '{}'::uuid[]) into v_neu from unnest(coalesce(p_konten, '{}'::uuid[])) k where k is not null;
  if cardinality(v_neu) > 20 or exists (select 1 from unnest(v_neu) k
       where not exists (select 1 from public.profiles p where p.id = k and p.role = 'disposition' and coalesce(p.aktiv, true))
          or cardinality(public.zwilling_konto_profile(k)) = 0) then
    raise exception 'Nur aktive Konten des Büros' using errcode = '22023';
  end if;
  select coalesce(array_agg(t.konto order by t.konto), '{}'::uuid[]) into v_alt
    from public.zwilling_profil_traeger t where t.profil = p_profil and t.entfernt_am is null;
  update public.zwilling_profil_traeger set entfernt_am = now(), entfernt_von = ich
   where profil = p_profil and entfernt_am is null and not (konto = any (v_neu));
  insert into public.zwilling_profil_traeger (profil, konto, gesetzt_von)
  select p_profil, k, ich from unnest(v_neu) k where not (k = any (v_alt));
  insert into public.zwilling_profil_traeger_verlauf (profil, vorher, nachher, von, von_profil)
  values (p_profil, jsonb_build_object('konten', to_jsonb(v_alt)), jsonb_build_object('konten', to_jsonb(v_neu)), ich,
          coalesce((select p.drole from public.profiles p where p.id = ich and p.drole in ('chefin', 'master')),
                   case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'chefin' else 'master' end));
  return jsonb_build_object('profil', p_profil, 'konten', to_jsonb(v_neu), 'vorher', to_jsonb(v_alt), 'herkunft', 'inhaberin');
end;
$$;

create or replace function public.zwilling_traeger_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  ich := public.zwilling_buero_garde();
  if not public.zwilling_nur_hauptprofil_an() then
    raise exception 'Nur Hauptprofil ist ausgeschaltet' using errcode = '55000';
  end if;
  return jsonb_build_object(
    'profile', coalesce((select jsonb_agg(jsonb_build_object(
        'profil', u.b,
        'quelle', t.quelle,
        'konten', to_jsonb(t.konten),
        'ohne_haupttraeger', t.quelle = 'ohne',
        'gewaehlt', coalesce((select jsonb_agg(jsonb_build_object('konto', g.konto, 'am', g.gesetzt_am) order by g.konto)
                                from public.zwilling_profil_traeger g where g.profil = u.b and g.entfernt_am is null), '[]'::jsonb),
        'haupt', (select count(*) from public.profiles p where p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole = u.b),
        'neben', (select count(*) from public.profiles p where p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole is distinct from u.b
                     and u.b = any (coalesce(p.droles, '{}'::text[]))))
      order by u.o)
      from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)
      cross join lateral public.zwilling_hp_traeger(u.b) t), '[]'::jsonb),
    'konten', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', coalesce(nullif(btrim(p.name), ''), p.email, ''), 'drole', p.drole)
                          order by coalesce(nullif(btrim(p.name), ''), p.email, ''), p.id)
                          from public.profiles p
                         where p.role = 'disposition' and coalesce(p.aktiv, true) and cardinality(public.zwilling_konto_profile(p.id)) > 0), '[]'::jsonb),
    'darf_regeln', public.zwilling_darf_regeln(ich),
    'tag', (now() at time zone 'Europe/Berlin')::date);
end;
$$;

drop function if exists public.zwilling_traeger_ohne_profil_lesen();
drop function if exists public.fix_traeger_1217_an();
