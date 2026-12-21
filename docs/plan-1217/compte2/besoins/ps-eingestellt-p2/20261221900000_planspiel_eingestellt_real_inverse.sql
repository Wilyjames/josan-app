-- INVERSE de 20261221900000_planspiel_eingestellt_real.sql : le corps de 20261214120200 pour zwilling_selbst_wert.
create or replace function public.zwilling_selbst_wert(p_bereich text)
returns int language sql stable security definer set search_path = '' as $$
  select s.stufe from public.zwilling_selbststaendigkeit s where s.bereich = p_bereich order by s.version desc limit 1;
$$;
drop function if exists public.zwilling_schritt_frist_standard();
drop function if exists public.zwilling_eingestellt_real_an();
