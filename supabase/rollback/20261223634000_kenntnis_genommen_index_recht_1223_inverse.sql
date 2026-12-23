-- INVERSE de 20261223634000 — JAMAIS JOUÉ D'OFFICE. Le droit d'avant ; « Zur Kenntnis genommen » est de nouveau refusé pour les neuf types.
do $do$ begin
  if to_regprocedure('public.netz_signal_einmal_von(text,text)') is not null then
    revoke execute on function public.netz_signal_einmal_von(text, text) from authenticated;
  end if;
end $do$;
