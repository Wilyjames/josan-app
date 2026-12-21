-- INVERSE de 20261221900000_planspiel_eingestellt_real.sql : la greffe eing:1 retirée au caractère près (netz_motor_vorgang_oeffnen
-- et zwilling_f2b_greffen_liste), puis le corps de 20261214120200 pour zwilling_selbst_wert, puis les deux aides retirées.
-- Rejouable : une greffe absente n'est pas touchée.
do $eing1$
begin
  if to_regprocedure('public.zwilling_f2b_entgreffen(text,text,text,text)') is null then return; end if;
  perform public.zwilling_f2b_entgreffen('public.netz_motor_vorgang_oeffnen(text,integer,text,text,text,uuid)',
    $m$(v_s ->> 'frist_werktage')::numeric::int else 0 end$m$,
    $n$(v_s ->> 'frist_werktage')::numeric::int else public.zwilling_schritt_frist_standard() end$n$, '/* eing:1 */');
  perform public.zwilling_f2b_entgreffen('public.zwilling_f2b_greffen_liste()',
    $m$(v_s ->> ''frist_werktage'')::numeric::int else 0 end$m$,
    $n$(v_s ->> ''frist_werktage'')::numeric::int else public.zwilling_schritt_frist_standard() end$n$, '/* eing:1 */');
end;
$eing1$;
create or replace function public.zwilling_selbst_wert(p_bereich text)
returns int language sql stable security definer set search_path = '' as $$
  select s.stufe from public.zwilling_selbststaendigkeit s where s.bereich = p_bereich order by s.version desc limit 1;
$$;
drop function if exists public.zwilling_schritt_frist_standard();
drop function if exists public.zwilling_eingestellt_real_an();
