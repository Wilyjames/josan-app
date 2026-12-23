-- INVERSE de 20261223305000_josan_stufe_zuweisen_1223 : chaque ligne reprend son réglage d'avant (ou aucun), sauf si quelqu'un l'a
-- réglée depuis (geaendert_von rempli, ou autre niveau) : ce choix-là reste. La trace du retour s'ajoute, rien n'est effacé du Verlauf.
do $$
declare
  r record;
begin
  for r in select distinct on (v.ziel) v.ziel, v.vorher from public.zwilling_regler_verlauf v
            where v.art = 'autonomie' and v.ziel in ('9963932999', '0cbe5a38d1') and v.grund like '%(20261223305000)'
            order by v.ziel, v.id desc loop
    if not exists (select 1 from public.zwilling_autonomie a where a.katalog_id = r.ziel and a.stufe = 3 and a.geaendert_von is null) then continue; end if;
    if r.vorher ->> 'zeile' is null then delete from public.zwilling_autonomie where katalog_id = r.ziel;
    else update public.zwilling_autonomie set stufe = (r.vorher ->> 'zeile')::int, geaendert_am = now() where katalog_id = r.ziel; end if;
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', r.ziel, jsonb_build_object('stufe', 3), jsonb_build_object('stufe', public.zwilling_autonomie_stufe(r.ziel)), 'Rücknahme 20261223305000', null, 'chefin');
  end loop;
end $$;
