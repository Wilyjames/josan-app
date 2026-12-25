-- INVERSE de 20261224018900_niveaux_chef_1225 : chaque ligne reprend sa valeur d'avant (ou aucune), sauf si quelqu'un l'a réglée depuis : ce choix-là reste.
-- Rien n'est effacé du Verlauf, la trace du retour s'y ajoute. Rejouable (une ligne déjà rendue n'est plus à 3 sans auteur).
do $$
declare
  c_grund constant text := 'Anordnung des Chefs, 25.12.2026 (20261224018900)';
  r record;
  v_id text;
begin
  for r in select * from (select distinct on (v.ziel) v.ziel, v.vorher, v.grund from public.zwilling_regler_verlauf v
            where v.art = 'autonomie' and v.grund in (c_grund, 'Rücknahme 20261224018900') order by v.ziel, v.id desc) x where x.grund = c_grund loop
    if r.ziel like 'ablauf:%' then
      v_id := substr(r.ziel, 8);
      if not exists (select 1 from public.zwilling_ablauf_stufe s where s.ablauf_id = v_id and s.stufe = 3 and s.gesetzt_von is null and s.grund = c_grund) then continue; end if;
      if jsonb_typeof(r.vorher -> 'zeile') is distinct from 'object' then delete from public.zwilling_ablauf_stufe where ablauf_id = v_id;
      else update public.zwilling_ablauf_stufe s set stufe = z.stufe, quelle = z.quelle, gesetzt_von = z.gesetzt_von, gesetzt_am = z.gesetzt_am, grund = z.grund
             from jsonb_populate_record(null::public.zwilling_ablauf_stufe, r.vorher -> 'zeile') z where s.ablauf_id = v_id; end if;
    else
      v_id := r.ziel;
      if not exists (select 1 from public.zwilling_autonomie a where a.katalog_id = v_id and a.stufe = 3 and a.geaendert_von is null) then continue; end if;
      update public.zwilling_autonomie a set stufe = z.stufe, geaendert_am = z.geaendert_am, geaendert_von = z.geaendert_von
        from jsonb_populate_record(null::public.zwilling_autonomie, r.vorher -> 'zeile') z where a.katalog_id = v_id;
    end if;
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', r.ziel, jsonb_build_object('stufe', 3), jsonb_build_object('stufe', r.vorher -> 'stufe'), 'Rücknahme 20261224018900', null, 'chefin');
  end loop;
end $$;
