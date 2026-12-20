-- =============================================================================
-- 20261213696200 · N1 (13.12.2026) — Mission A6 (tableau final l. 160, concept ch. 7 et ch. 10) : l'ESCALADE du Netz
--  et le RELAIS tirent leurs destinataires de la règle unique du catalogue (zwilling_verteil_profile, zwilling_vertretung).
--  Clé read_from["netz:eskalation_katalog_1213"] = "an", qui ne joue que si zwilling:katalog_verteilung_1213 et
--  zwilling:eine_verteilung_1213 sont AN. AUS (ou une des deux autres AUS) : hier, à l'octet.
-- =============================================================================
-- HIER : netz_motor_empfaenger(palier, funktion, tag) — palier 2 = la Vertretung de la Funktion (tagesbericht_zuordnungen),
--  palier 4 = tous les comptes actifs qui n'écrivent pas de Tagesbericht ; le Relais (smart_relais_meine_profile) lit
--  drole + droles du compte.
-- CLÉ AN (concept ch. 10, règles 1, 4 et 11) :
--  · palier 2 (vertretung) : la Vertretung DU CATALOGUE du profil du bureau de la Funktion (zwilling_vertretung,
--    règle 11) → le premier compte présent qui porte ce profil selon zwilling_verteil_profile (autre que le porteur) ;
--  · palier 4 (gf) : les comptes présents qui portent « chefin » selon zwilling_verteil_profile (règle 4) ;
--  · personne : l'échelle d'hier (jamais personne) ; paliers 1 (696000) et 3 (Leitung, fonction responsable) inchangés
--    — le concept ne nomme pas de palier Leitung ;
--  · Relais : un compte du bureau lit et répond pour zwilling_verteil_profile(lui) + les profils qu'il remplace
--    aujourd'hui (zwilling_vertreten_von) ; un Mitarbeiter : hier.
-- LECTURES : les trois clés lues en UNE requête, gardées pour l'instruction ; les comptes d'un profil par
--  netz_verteilung_konten (696000), gardés pour l'instruction.
-- netz_verteilung_konten (696000) lit désormais zwilling_verteil_konten (la règle unique, sens « profil → comptes ») au
--  lieu de la refaire compte par compte : même liste, même ordre (prouvé par le banc), moins de lectures.
-- Aucune donnée de santé ni de paie lue. Aucun DELETE, aucun DROP. Aucune clé allumée.
-- INVERSE : supabase/rollback/20261213696200_n1_eskalation_katalog_inverse.sql (rend netz_motor_empfaenger de
--  20261201001100, smart_relais_meine_profile de 20261113432290 et netz_verteilung_konten de 20261213696000 à l'octet ;
--  n'efface rien).
-- =============================================================================

create or replace function public.netz_eskalation_katalog_an()
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.netz_eskalation_katalog', true), '');
  v_stempel text;
  v_an boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and split_part(v_c, '#', 2) in ('t', 'f') then
    return split_part(v_c, '#', 2) = 't';
  end if;
  select coalesce(value ->> 'netz:eskalation_katalog_1213', '') = 'an' and coalesce(value ->> 'zwilling:katalog_verteilung_1213', '') = 'an'
         and coalesce(value ->> 'zwilling:eine_verteilung_1213', '') = 'an'
    into v_an from public.app_config where key = 'read_from';
  v_an := coalesce(v_an, false);
  perform set_config('josan.netz_eskalation_katalog_lesungen', (coalesce(nullif(current_setting('josan.netz_eskalation_katalog_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config('josan.netz_eskalation_katalog', v_stempel || '#' || case when v_an then 't' else 'f' end, true);
  return v_an;
end;
$$;
revoke all on function public.netz_eskalation_katalog_an() from public, anon, authenticated;
grant execute on function public.netz_eskalation_katalog_an() to service_role;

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
  v_p text;   -- N1 (13.12) A6 : le profil du bureau de la Funktion (hier : —)
  v_v text;   -- N1 (13.12) A6 : sa Vertretung dans le catalogue (zwilling_vertretung) (hier : —)
  v_k uuid[];   -- N1 (13.12) A6 : les comptes présents qui portent le profil visé selon zwilling_verteil_profile (hier : —)
begin
  if p_palier in (2, 4) and public.netz_eskalation_katalog_an() then   -- N1 (13.12) A6 : clé netz:eskalation_katalog_1213 (+ katalog_verteilung, eine_verteilung) ; AUS : hier
    if p_palier = 2 then
      v_p := public.zwilling_hp_schritt_profil(p_funktion, null);
      v_v := case when v_p is not null then (select zv.vertretung from public.zwilling_vertretung zv where zv.profil = v_p) end;   -- règle 11 du concept : la Vertretung du profil
    else
      v_v := 'chefin';   -- règle 4 du concept : la Geschäftsführung, selon la règle unique
    end if;
    if v_v is not null then
      select coalesce(array_agg(u.k order by u.o), '{}'::uuid[]) into v_k
        from unnest(public.netz_verteilung_konten(v_v)) with ordinality u(k, o)
       where not public.tagesbericht_abwesend_am(u.k, p_tag) and u.k is distinct from v_t;
      if cardinality(v_k) > 0 then
        return case when p_palier = 2 then array[v_k[1]] else v_k end;   -- palier 2 : une personne, comme hier ; palier 4 : la GF entière, comme hier
      end if;
    end if;   -- personne : l'échelle d'hier ci-dessous
  end if;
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
  if ich is not null and public.netz_eskalation_katalog_an()   -- N1 (13.12) A6 : le Relais va au profil compétent selon la règle unique (hier : drole + droles)
     and exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition' and coalesce(p.aktiv, false)) then
    prs := array(select distinct d from unnest(public.zwilling_verteil_profile(ich)
                   || coalesce((select array_agg(e ->> 'profil') from jsonb_array_elements(public.zwilling_vertreten_von(ich, (now() at time zone 'Europe/Berlin')::date)) e), '{}'::text[])) d
                  where nullif(btrim(coalesce(d, '')), '') is not null order by d);   -- N1 (13.12) A6
  end if;   -- N1 (13.12) A6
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
  v_k := coalesce(public.zwilling_verteil_konten(p_profil), '{}'::uuid[]);   -- N1 (13.12) A6 : la règle unique LUE (121300/610000, ordre des comptes) — hier (696000) : refaite compte par compte avec zwilling_verteil_profile, même liste
  perform set_config('josan.netz_verteilung_konten_lesungen', (coalesce(nullif(current_setting('josan.netz_verteilung_konten_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config(v_name, v_stempel || '#' || array_to_string(v_k, ','), true);
  return v_k;
end;
$$;
revoke all on function public.netz_verteilung_konten(text) from public, anon, authenticated;
grant execute on function public.netz_verteilung_konten(text) to service_role;
