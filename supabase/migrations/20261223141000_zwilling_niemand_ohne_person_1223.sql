-- =============================================================================
-- 20261223141000 · C2-BLOCKADEN lot 3 (ordre du Chef, 23.12.2026) — RIEN N'EST ADRESSÉ À PERSONNE. À poser par COORD2.
-- CONSTAT : zwilling_fakten_lesen montre un fait aux comptes qui portent son profil ; profil sans compte actif et sans Vertretung absente
--   ce jour : personne ne le voit. netz_motor_empfaenger rend une liste vide quand personne ne porte l'étape : le rappel s'arrête là.
-- CE QUE POSE CE FICHIER, sous la clé zwilling:ersatz_person_1223 (AUS : les réponses d'hier, à l'identique)
--   ① zwilling_ersatz_profil(profil) : le profil lui-même s'il a un compte actif et déjà ouvert une fois ; sinon sa Vertretung, l'Einsatzleitung, la Geschäftsführung,
--      l'Administrator, le premier qui a un compte actif. « lohn » : jamais remplacé (null).
--   ② zwilling_fakten_lesen : le remplaçant voit aussi les faits du profil sans personne. Jamais un fait protégé.
--   ③ netz_motor_empfaenger : palier vide → le palier suivant, jusqu'à la Geschäftsführung. Jamais pour une étape de la paie. Le corps d'hier
--      s'appelle netz_motor_empfaenger_basis, inchangé.
-- La cloche n'est pas touchée : glocke_empfaenger a déjà son repli (profil sans personne → Administrator).
-- DROITS : aucun changement dans role_permissions.
-- Inverse : supabase/rollback/20261223141000_zwilling_niemand_ohne_person_1223_inverse.sql · Banc : src/__tests__/c2-blockaden-1223/
-- =============================================================================
create or replace function public.zwilling_konto_benutzt(p_uid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  -- compte inconnu d'auth, ou colonne absente : on le croit utilisé (jamais un remplaçant de trop)
  select p_uid is not null and not exists (select 1 from auth.users u where u.id = p_uid and to_jsonb(u) ? 'last_sign_in_at' and to_jsonb(u) ->> 'last_sign_in_at' is null);
$$;
-- Un compte actif mais JAMAIS OUVERT ne lit rien : il ne compte pas comme une personne (STAU v2, § 4 : le remplaçant de deux profils est dans ce cas).
create or replace function public.zwilling_traeger_konten(p_profil text)
returns uuid[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(k), '{}'::uuid[]) from unnest(public.zwilling_verteil_konten(p_profil)) k where public.zwilling_konto_benutzt(k);
$$;
create or replace function public.zwilling_ersatz_profil(p_profil text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  v text;
begin
  if p_profil is null or not (p_profil = any (public.zwilling_buero_profile())) then return null; end if;
  if cardinality(public.zwilling_traeger_konten(p_profil)) > 0 then return p_profil; end if;
  if p_profil = 'lohn' then return null; end if;   -- la paie n'a pas de remplaçant automatique
  foreach v in array array_remove(array[(select t.vertretung from public.zwilling_vertretung t where t.profil = p_profil),
                                        'einsatzleiter', 'chefin', 'master']::text[], null) loop
    if v <> p_profil and v <> 'lohn' and cardinality(public.zwilling_traeger_konten(v)) > 0 then return v; end if;
  end loop;
  return null;
end;
$$;
revoke all on function public.zwilling_konto_benutzt(uuid) from public, anon, authenticated;
revoke all on function public.zwilling_traeger_konten(text) from public, anon, authenticated;
grant execute on function public.zwilling_konto_benutzt(uuid) to service_role;
grant execute on function public.zwilling_traeger_konten(text) to service_role;
revoke all on function public.zwilling_ersatz_profil(text) from public, anon, authenticated;
grant execute on function public.zwilling_ersatz_profil(text) to service_role;

-- les profils sans personne que CE compte remplace ; clé AUS : aucun
create or replace function public.zwilling_ersetzt_profile(p_uid uuid)
returns text[] language sql stable security definer set search_path = '' as $$
  select case when coalesce((select c.value ->> 'zwilling:ersatz_person_1223' from public.app_config c where c.key = 'read_from'), '') <> 'an' then '{}'::text[]
    else (select coalesce(array_agg(b), '{}'::text[]) from unnest(public.zwilling_buero_profile()) b
           where cardinality(public.zwilling_traeger_konten(b)) = 0 and public.zwilling_ersatz_profil(b) = any (public.zwilling_verteil_profile(p_uid))) end;
$$;
revoke all on function public.zwilling_ersetzt_profile(uuid) from public, anon, authenticated;
grant execute on function public.zwilling_ersetzt_profile(uuid) to service_role;

do $lesen$
declare
  v text := pg_get_functiondef('public.zwilling_fakten_lesen()'::regprocedure);
  alt constant text := '  v_netz := public.zwilling_netz_spiegeln();';
begin
  if position('zwilling_ersetzt_profile' in v) > 0 then return; end if;
  if (length(v) - length(replace(v, alt, ''))) / length(alt) <> 1 then
    raise exception 'zwilling_fakten_lesen n''est pas le corps attendu : rien posé';
  end if;
  execute replace(v, alt, '  vertr := vertr || public.zwilling_ersetzt_profile(ich);   -- 20261223141000 : les profils sans compte actif' || chr(10) || alt);
end
$lesen$;

do $um$
begin
  if to_regprocedure('public.netz_motor_empfaenger_basis(integer,text,date)') is null then
    alter function public.netz_motor_empfaenger(integer, text, date) rename to netz_motor_empfaenger_basis;
  end if;
end
$um$;
create or replace function public.netz_motor_empfaenger(p_palier int, p_funktion text, p_tag date)
returns uuid[] language plpgsql stable security definer set search_path = '' as $$
declare
  v uuid[] := public.netz_motor_empfaenger_basis(p_palier, p_funktion, p_tag);
  w uuid[];
  i int;
begin
  if exists (select 1 from unnest(v) k where public.zwilling_konto_benutzt(k)) or p_palier is null or p_palier not between 1 and 3
     or coalesce((select c.value ->> 'zwilling:ersatz_person_1223' from public.app_config c where c.key = 'read_from'), '') <> 'an'
     or coalesce(p_funktion, '') ~* 'lohn|vorschuss|gehalt' or public.zwilling_hp_schritt_profil(p_funktion, null) = 'lohn' then
    return v;
  end if;
  for i in p_palier + 1 .. 4 loop
    w := public.netz_motor_empfaenger_basis(i, p_funktion, p_tag);
    if exists (select 1 from unnest(w) k where public.zwilling_konto_benutzt(k)) then
      return (select array_agg(distinct k) from unnest(coalesce(v, '{}'::uuid[]) || w) k);   -- celui d'hier reste adressé, s'il existe
    end if;
  end loop;
  return v;
end;
$$;
revoke all on function public.netz_motor_empfaenger_basis(int, text, date) from public, anon, authenticated;
revoke all on function public.netz_motor_empfaenger(int, text, date) from public, anon, authenticated;
grant execute on function public.netz_motor_empfaenger_basis(int, text, date) to service_role;
grant execute on function public.netz_motor_empfaenger(int, text, date) to service_role;
