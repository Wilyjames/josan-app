-- Inverse de 20261224004300_ablauf_schritt_an_traeger_1224 : la fonction retrouve son corps d'avant ; les titulaires déjà écrits
-- sur les faits « netz:funktion_folge:… » sont vidés (ils étaient vides avant). Rejouable.
do $mig$
declare
  d text := pg_get_functiondef('public.zwilling_netz_spiegeln()'::regprocedure);
  a int := position(E'\n      -- JUMEAU-2 1224' in d);
  c_ende constant text := 'where z.id = v_id and z.inhaber is distinct from x.inh;';
  e int;
begin
  if a = 0 then return; end if;
  if position('JUMEAU-2 1224 teile' in d) > 0 then raise exception 'JUMEAU-2 1224 inverse : jouer d''abord l''inverse de 20261224004400' using errcode = 'P0001'; end if;
  e := position(c_ende in d);
  if e < a then raise exception 'JUMEAU-2 1224 inverse : fin du bloc introuvable' using errcode = 'P0001'; end if;
  execute substr(d, 1, a - 1) || substr(d, e + length(c_ende));
  update public.zwilling_fakten set inhaber = '{}'::text[] where id like 'netz:funktion\_folge:%' and inhaber <> '{}'::text[];
end
$mig$;
