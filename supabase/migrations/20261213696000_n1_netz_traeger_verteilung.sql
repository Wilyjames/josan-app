-- =============================================================================
-- 20261213696000 · N1 (13.12.2026) — Mission Z1, ligne 182 : le moteur des Abläufe du Netz LIT la règle unique de
--  distribution (zwilling_verteil_profile, le Träger résolu) pour choisir qui porte une étape. Clé
--  read_from["zwilling:eine_verteilung_1213"] (celle de HF4, 20261213690000 : une décision = une clé), AUS par défaut.
-- =============================================================================
-- HIER : netz_motor_traeger(funktion, tag) = tagesbericht_traeger_am (titulaire de la Funktion, absences, Vertretung D1).
--  Le Netz distribuait par Funktion ; la règle « quels profils un compte porte » (zwilling_verteil_profile, 121300 ; avec
--  fix:nur_hauptprofil_1213 : le Träger choisi par la propriétaire, sinon profil principal, sinon secondaire) n'était lue
--  qu'à l'affichage de « Meine Schritte ».
-- CLÉ AN : netz_motor_traeger part de la même réponse ; si la Funktion a un profil du bureau (zwilling_hp_schritt_profil,
--  sa Abteilung) et que le porteur du jour ne porte PAS ce profil selon zwilling_verteil_profile, le porteur devient le
--  premier compte PRÉSENT qui le porte selon zwilling_verteil_profile (ordre des comptes) — la règle est LUE, pas refaite.
--  Personne ne le porte, ou tous absents : le porteur d'hier (jamais personne). La réponse dit 'quelle' = 'verteil_profile',
--  'profil' et 'vorher' quand le porteur change ; sinon elle est celle d'hier, à l'octet. Les paliers 2-4 de
--  netz_motor_empfaenger, les absences et la Vertretung de Funktion ne changent pas.
-- LECTURES : la clé et la liste des comptes d'un profil sont gardées pour l'instruction (cache local : statement_timestamp
--  + écritures dans la transaction d'app_config, profiles, zwilling_profil_traeger) : rien par Vorgang.
-- CLÉ AUS : une lecture de la clé par instruction, puis la réponse d'hier à l'octet.
-- Paie : rien lu, rien changé. Aucun DELETE, aucun DROP. Aucune clé allumée.
-- INVERSE : supabase/rollback/20261213696000_n1_netz_traeger_verteilung_inverse.sql (rend netz_motor_traeger de
--  20261201001100 à l'octet ; n'efface rien).
-- =============================================================================

create or replace function public.netz_verteilung_an()
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.netz_verteilung', true), '');
  v_stempel text;
  v_an boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and split_part(v_c, '#', 2) in ('t', 'f') then
    return split_part(v_c, '#', 2) = 't';
  end if;
  v_an := coalesce((select value ->> 'zwilling:eine_verteilung_1213' from public.app_config where key = 'read_from'), '') = 'an';
  perform set_config('josan.netz_verteilung_lesungen', (coalesce(nullif(current_setting('josan.netz_verteilung_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config('josan.netz_verteilung', v_stempel || '#' || case when v_an then 't' else 'f' end, true);
  return v_an;
end;
$$;
revoke all on function public.netz_verteilung_an() from public, anon, authenticated;
grant execute on function public.netz_verteilung_an() to service_role;

-- les comptes qui portent un profil SELON la règle unique (zwilling_verteil_profile), ordre des comptes ; gardés pour l'instruction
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

create or replace function public.netz_motor_traeger(p_funktion text, p_tag date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v jsonb;   -- N1 (13.12) Mission l. 182 : la réponse d'hier, gardée (hier : retournée telle quelle)
  v_p text;   -- N1 (13.12) : le profil du bureau de la Funktion (hier : —)
  v_t uuid;   -- N1 (13.12) : le porteur du jour (hier : —)
  v_neu uuid;   -- N1 (13.12) : le premier compte présent qui porte le profil selon zwilling_verteil_profile (hier : —)
begin
  if p_funktion is null or to_regprocedure('public.tagesbericht_traeger_am(text,date)') is null then return null; end if;
  v := public.tagesbericht_traeger_am(p_funktion, p_tag);   -- N1 (13.12) : hier « return public.tagesbericht_traeger_am(p_funktion, p_tag); »
  if v is null or not public.netz_verteilung_an() then return v; end if;   -- N1 (13.12) : clé AUS = hier, à l'octet
  v_p := public.zwilling_hp_schritt_profil(p_funktion, null);   -- N1 (13.12) : la Funktion sans profil du bureau : hier
  if v_p is null then return v; end if;
  v_t := nullif(v ->> 'traeger', '')::uuid;
  if v_t is not null and v_t = any (public.netz_verteilung_konten(v_p)) then return v; end if;   -- N1 (13.12) : le porteur du jour porte le profil (selon zwilling_verteil_profile, liste de l'instruction) : hier
  select u.k into v_neu from unnest(public.netz_verteilung_konten(v_p)) with ordinality u(k, o)
   where not public.tagesbericht_abwesend_am(u.k, p_tag) order by u.o limit 1;
  if v_neu is null then return v; end if;   -- N1 (13.12) : personne de présent ne le porte : hier (jamais personne)
  return v || jsonb_build_object('traeger', v_neu, 'art', 'haupt', 'quelle', 'verteil_profile', 'profil', v_p, 'vorher', v_t);   -- N1 (13.12) : la règle LUE
end;
$$;
revoke all on function public.netz_motor_traeger(text, date) from public, anon, authenticated;
grant execute on function public.netz_motor_traeger(text, date) to service_role;
