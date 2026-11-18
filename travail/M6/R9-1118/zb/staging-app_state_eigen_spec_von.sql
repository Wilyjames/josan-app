CREATE OR REPLACE FUNCTION public.app_state_eigen_spec_von(p_gk text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select public.lohn_sakra_zb_spec(p_gk, /* 20261118150000 sakra_zb */ public.kraftstoff_ma_doppel_spec(p_gk, (/* 429410 ma_doppel_lesen */ select case when s.spec ? 'einsatzleitung_ohne'
              then case when public.kraftstoff_geld_einsatzleitung_maske_an()
                        then (s.spec - 'einsatzleitung_ohne')
                             || jsonb_build_object('ohne', coalesce(s.spec -> 'ohne', '[]'::jsonb) || (s.spec -> 'einsatzleitung_ohne'))
                        else s.spec - 'einsatzleitung_ohne' end
              else s.spec end
    from public.app_state_eigen_spec s
   where s.grundschluessel = p_gk
      or (right(s.grundschluessel, 1) = '*'
          and left(p_gk, length(s.grundschluessel) - 1) = left(s.grundschluessel, length(s.grundschluessel) - 1))
   order by (s.grundschluessel = p_gk) desc, length(s.grundschluessel) desc
   limit 1)));
$function$

