-- Inverse de 20261224011500 (JUMEAU-2) : sans magasin des contrats, la mesure « leer » redevient « nicht gemessen ».
do $inv$
declare
  d text := pg_get_functiondef('public.zwilling_messung_q_leer(text)'::regprocedure);
  n constant text := '
  -- JUMEAU-2 1224 vertraege leer : aucun contrat saisi = lu et vide
  if v_v is null and not exists (select 1 from public.app_state s where s.key = ''state:unterkunft_vertraege'') then v_v := ''{"vertraege": []}''::jsonb; end if;';
begin
  if position('JUMEAU-2 1224 vertraege leer' in d) = 0 then raise notice 'inverse 20261224011500 : rien à retirer'; return; end if;
  if position(n in d) = 0 then raise exception 'inverse 20261224011500 : le bloc posé a changé, à retirer à la main'; end if;
  execute replace(d, n, '');
end
$inv$;
