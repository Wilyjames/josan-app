-- INVERSE de 20261224019000_hinweis_tueren_deckel_1225 : les deux plafonds reprennent leur ligne d'avant (gardée dans zwilling_plafonds_vorher), seulement si la migration les avait changés.
-- Un niveau monté entre-temps au-dessus du plafond rendu redescend à ce plafond : sans exécuteur, il ne pourrait rien faire de plus.
do $zu$
declare
  v record;
begin
  if to_regclass('public.zwilling_plafonds_vorher') is null or to_regclass('public.zwilling_ablauf_deckel') is null then return; end if;
  for v in select p.id, p.vorher from public.zwilling_plafonds_vorher p where p.art = 'deckel' and p.id in ('D2.anschlaege.erinnern', 'projekte.ablauf.nachtragKreislauf') loop
    if v.vorher is null then delete from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id;
    else
      update public.zwilling_ablauf_deckel d set deckel = (v.vorher ->> 'deckel')::int where d.ablauf_id = v.id;
      update public.zwilling_ablauf_stufe s set stufe = (v.vorher ->> 'deckel')::int where s.ablauf_id = v.id and s.stufe > (v.vorher ->> 'deckel')::int;
    end if;
    delete from public.zwilling_plafonds_vorher p where p.art = 'deckel' and p.id = v.id;
  end loop;
end $zu$;
