-- =============================================================================
-- INVERSE de 20261213696150_n1_verteilung_an_zurueck : l'état de 20261213696000, mot pour mot (netz_verteilung_an de
-- 696000, netz_motor_traeger de 696000). N'efface rien : netz_eine_verteilung_an() reste (plus appelée), sans droit client.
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
