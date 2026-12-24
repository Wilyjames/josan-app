-- Inverse de 20261224008300 (JUMEAU-2) : le miroir n'écrit plus `daten.traeger` ; la valeur déjà écrite est retirée des faits.
do $inv$
declare
  d text := pg_get_functiondef('public.zwilling_netz_spiegeln()'::regprocedure);
  n constant text := '
  -- JUMEAU-2 1224 traeger : le fait dit lui-même qui porte le pas
  update public.zwilling_fakten z set daten = coalesce(z.daten, ''{}''::jsonb) || jsonb_build_object(''traeger'', to_jsonb(z.inhaber))
   where z.quelle = ''netz'' and z.offen and z.id like ''netz:funktion\_folge:%'' and (z.daten -> ''traeger'') is distinct from to_jsonb(z.inhaber);';
begin
  if position('JUMEAU-2 1224 traeger' in d) = 0 then raise notice 'inverse 20261224008300 : rien à retirer'; return; end if;
  if position(n in d) = 0 then raise exception 'inverse 20261224008300 : le bloc posé a changé, à retirer à la main'; end if;
  execute replace(d, n, '');
  update public.zwilling_fakten set daten = daten - 'traeger' where quelle = 'netz' and daten ? 'traeger';
end
$inv$;
