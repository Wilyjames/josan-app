-- INVERSE de 20261224011100_ersatz_deckel_hoch_1224 : le plafond de D1.app.ersatzKette reprend sa ligne d'avant (gardée dans zwilling_plafonds_vorher),
-- seulement si la migration l'avait changé. Le niveau réglé n'a jamais été touché : il reste. La table zwilling_plafonds_vorher reste (elle appartient à 20261223158300).
do $zu$
declare
  v_id constant text := 'D1.app.ersatzKette';
  v record;
begin
  if to_regclass('public.zwilling_plafonds_vorher') is null or to_regclass('public.zwilling_ablauf_deckel') is null then return; end if;
  select * into v from public.zwilling_plafonds_vorher p where p.art = 'deckel' and p.id = v_id;
  if not found then return; end if;
  if v.vorher is null then delete from public.zwilling_ablauf_deckel d where d.ablauf_id = v_id;
  else update public.zwilling_ablauf_deckel d set deckel = (v.vorher ->> 'deckel')::int where d.ablauf_id = v_id; end if;
  delete from public.zwilling_plafonds_vorher p where p.art = 'deckel' and p.id = v_id;
end $zu$;
