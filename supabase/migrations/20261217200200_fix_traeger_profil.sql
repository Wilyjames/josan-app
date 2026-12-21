-- =============================================================================
-- 20261217200200 · REPRISE 17.12.2026 (C7) — FIX-PROFILS LOT 3 · clé `fix:traeger_profil_1217` (AUS par défaut).
-- Audit 2 (vérifié 1fe6b4e340), G4 / mission point 6 : n'importe quel compte du bureau pouvait être choisi Träger de
-- n'importe quel profil, paie comprise (mesure : 1 Träger ne porte pas son profil — Fahrgemeinschaft).
-- =============================================================================
--  ① public.fix_traeger_1217_an() → boolean : read_from["fix:traeger_profil_1217"] = "an".
--  ② zwilling_profil_traeger_setzen = corps de 20261213121300 (sa seule définition) + sous la clé : refus d'un compte qui
--     ne porte pas le profil (drole ou droles) et refus de tout Träger pour « lohn ». Une liste vide (aufheben) reste permise.
--  ③ zwilling_traeger_lesen = corps de 20261213121300 + sous la clé : `profile` (les profils portés) par compte et
--     `nur_eigene: true`, pour que l'écran ne propose que les porteurs. Clé AUS : la réponse d'hier, au caractère près.
--  ④ public.zwilling_traeger_ohne_profil_lesen() → jsonb (service_role ; agrégats, aucun compte) : les profils dont un
--     Träger choisi et actif ne porte pas le profil. Le cas existant (Fahrgemeinschaft) est SIGNALÉ, jamais modifié.
-- Aucune table, aucune ligne écrite, aucun DELETE, aucune paie lue.
-- INVERSE : supabase/rollback/20261217200200_fix_traeger_profil_inverse.sql (② et ③ au corps de 20261213121300 à l'octet ;
--   ① et ④ retirées).
-- =============================================================================

create or replace function public.fix_traeger_1217_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'fix:traeger_profil_1217' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.fix_traeger_1217_an() from public, anon;
grant execute on function public.fix_traeger_1217_an() to authenticated, service_role;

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
  if public.fix_traeger_1217_an() then   -- FIX-PROFILS G4 : seulement un compte qui porte ce profil ; jamais pour la paie
    if p_profil = 'lohn' and cardinality(v_neu) > 0 then
      raise exception 'Für die Lohnbuchhaltung wird kein Träger gewählt' using errcode = '22023';
    end if;
    if exists (select 1 from unnest(v_neu) k where not exists (select 1 from public.profiles p where p.id = k
                 and (p.drole = p_profil or p_profil = any (coalesce(p.droles, '{}'::text[]))))) then
      raise exception 'Nur Konten, die dieses Profil tragen' using errcode = '22023';
    end if;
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
  v_fix boolean := public.fix_traeger_1217_an();   -- FIX-PROFILS G4 : AUS → la réponse d'hier, au caractère près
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
                            || case when v_fix then jsonb_build_object('profile', to_jsonb(public.zwilling_konto_profile(p.id))) else '{}'::jsonb end
                          order by coalesce(nullif(btrim(p.name), ''), p.email, ''), p.id)
                          from public.profiles p
                         where p.role = 'disposition' and coalesce(p.aktiv, true) and cardinality(public.zwilling_konto_profile(p.id)) > 0), '[]'::jsonb),
    'darf_regeln', public.zwilling_darf_regeln(ich),
    'tag', (now() at time zone 'Europe/Berlin')::date)
    || case when v_fix then jsonb_build_object('nur_eigene', true) else '{}'::jsonb end;
end;
$$;


create or replace function public.zwilling_traeger_ohne_profil_lesen()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'anzahl', count(*),
    'profile', coalesce(jsonb_agg(distinct t.profil), '[]'::jsonb))
    from public.zwilling_profil_traeger t
    join public.profiles p on p.id = t.konto
   where t.entfernt_am is null
     and not (p.drole is not distinct from t.profil or t.profil = any (coalesce(p.droles, '{}'::text[])));
$$;
revoke all on function public.zwilling_traeger_ohne_profil_lesen() from public, anon, authenticated;
grant execute on function public.zwilling_traeger_ohne_profil_lesen() to service_role;
