-- Inverse de 20261223143100 : les corps de 142000 et 143000. À jouer AVANT l'inverse de 143000.
do $zu$
begin
  if to_regprocedure('public.zwilling_stau_aufraeumen_basis(timestamptz)') is not null then
    execute replace(pg_get_functiondef('public.zwilling_stau_aufraeumen_basis(timestamptz)'::regprocedure), 'zwilling_stau_glocken_paket()', 'zwilling_stau_glocken_inaktiv()');
  end if;
  if to_regprocedure('public.zwilling_meldungen_ablegen(timestamptz)') is not null then
    execute replace(pg_get_functiondef('public.zwilling_meldungen_ablegen(timestamptz)'::regprocedure), 'limit 1000)', 'limit 5000)');
  end if;
end
$zu$;
drop function if exists public.zwilling_stau_glocken_paket();
