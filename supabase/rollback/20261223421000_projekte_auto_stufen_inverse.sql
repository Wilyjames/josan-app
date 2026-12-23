-- Inverse exact de 20261223421000_projekte_auto_stufen.sql : remet les lignes sauvegardées, puis retire la sauvegarde.
-- À jouer AVANT l'inverse de 20261222124200.
do $$
begin
  if to_regclass('public.zwilling_projekte_auto_vorher') is null then return; end if;
  if to_regclass('public.zwilling_ablauf_deckel') is not null then
    delete from public.zwilling_ablauf_deckel d using public.zwilling_projekte_auto_vorher v
     where v.art = 'deckel' and v.id = d.ablauf_id and v.vorher is null;
    insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
    select r.ablauf_id, r.deckel, r.domaene
      from public.zwilling_projekte_auto_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_deckel, v.vorher) r
     where v.art = 'deckel' and v.vorher is not null
    on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  end if;
  delete from public.zwilling_ablauf_stufe s using public.zwilling_projekte_auto_vorher v
   where v.art = 'stufe' and v.id = s.ablauf_id and v.vorher is null;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select r.ablauf_id, r.stufe, r.quelle, r.gesetzt_von, r.gesetzt_am, r.grund
    from public.zwilling_projekte_auto_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_stufe, v.vorher) r
   where v.art = 'stufe' and v.vorher is not null
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = excluded.quelle, gesetzt_von = excluded.gesetzt_von,
    gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
end $$;
drop table if exists public.zwilling_projekte_auto_vorher;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  delete from public.tabellen_klassen where tabelle = 'zwilling_projekte_auto_vorher';
end $kl$;
