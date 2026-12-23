-- Inverse exact de 20261223423000 : remet les lignes sauvegardées de D2.anschlaege.erinnern. AVANT l'inverse de 421000.
do $$
begin
  if to_regclass('public.zwilling_projekte_auto_vorher') is null then return; end if;
  if to_regclass('public.zwilling_ablauf_deckel') is not null then
    delete from public.zwilling_ablauf_deckel d using public.zwilling_projekte_auto_vorher v
     where v.art = 'deckel' and v.id = 'D2.anschlaege.erinnern' and v.id = d.ablauf_id and v.vorher is null;
    update public.zwilling_ablauf_deckel d set deckel = (v.vorher ->> 'deckel')::int, domaene = v.vorher ->> 'domaene' from public.zwilling_projekte_auto_vorher v
     where v.art = 'deckel' and v.id = 'D2.anschlaege.erinnern' and v.id = d.ablauf_id and v.vorher is not null;
  end if;
  delete from public.zwilling_ablauf_stufe s using public.zwilling_projekte_auto_vorher v
   where v.art = 'stufe' and v.id = 'D2.anschlaege.erinnern' and v.id = s.ablauf_id and v.vorher is null;
  update public.zwilling_ablauf_stufe s set stufe = r.stufe, quelle = r.quelle, gesetzt_von = r.gesetzt_von, gesetzt_am = r.gesetzt_am, grund = r.grund
    from public.zwilling_projekte_auto_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_stufe, v.vorher) r
   where v.art = 'stufe' and v.id = 'D2.anschlaege.erinnern' and v.id = s.ablauf_id and v.vorher is not null;
  delete from public.zwilling_projekte_auto_vorher where id = 'D2.anschlaege.erinnern';
end $$;
