-- Inverse de 20261223158300, à jouer APRÈS celui de 158400. Remet les lignes d'avant ; un niveau qu'une personne a changé depuis reste.
do $zu$
begin
  if to_regclass('public.zwilling_plafonds_vorher') is null or to_regclass('public.zwilling_ablauf_deckel') is null then return; end if;
  delete from public.zwilling_ablauf_deckel d using public.zwilling_plafonds_vorher v where v.art = 'deckel' and v.id = d.ablauf_id and v.vorher is null;
  update public.zwilling_ablauf_deckel d set deckel = (v.vorher ->> 'deckel')::int
    from public.zwilling_plafonds_vorher v where v.art = 'deckel' and v.id = d.ablauf_id and v.vorher is not null;
  delete from public.zwilling_ablauf_stufe s using public.zwilling_plafonds_vorher v
   where v.art = 'stufe' and v.id = s.ablauf_id and v.vorher is null and s.gesetzt_von is null;
  update public.zwilling_ablauf_stufe s set stufe = r.stufe, quelle = r.quelle, gesetzt_am = r.gesetzt_am, grund = r.grund
    from public.zwilling_plafonds_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_stufe, v.vorher) r
   where v.art = 'stufe' and v.id = s.ablauf_id and v.vorher is not null and s.gesetzt_von is null;
end $zu$;
drop table if exists public.zwilling_plafonds_vorher;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then delete from public.tabellen_klassen where tabelle = 'zwilling_plafonds_vorher'; end if;
end $kl$;
