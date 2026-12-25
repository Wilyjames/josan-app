-- Inverse de 20261224018300 : les quatre valeurs d'avant (trois fois le Standard de l'app, une fois 0). Une valeur changée depuis par une personne reste. Rien n'est effacé, le retour est tracé.
do $w$
declare r record;
begin
  for r in update public.zwilling_frist f set aktiv = false, geaendert_am = now()
      from (values ('objektiv', 'beleg_48h', 96), ('objektiv', 'ln_3t', 4), ('relance', 'ln_nachweis', 10)) t(art, element, wert)
     where f.art = t.art and f.element = t.element and f.portee = 'firma' and f.wert = t.wert and f.aktiv and f.geaendert_von is null
     returning f.art, f.element, f.wert, f.einheit loop
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('frist', r.art || ':' || r.element || '@firma', jsonb_build_object('wert', r.wert, 'einheit', r.einheit), null, 'Rückgängig gemacht: Der Wert davor gilt wieder.', null, null);
  end loop;
  update public.zwilling_profilziel_soll set wert = 0, geaendert_am = now() where profil = 'lnb' and ziel = 'ln_3t' and wert = 21 and aktiv and geaendert_von is null;
  if found then
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('soll', 'profilziel:lnb:ln_3t', '{"wert": 21}'::jsonb, '{"wert": 0}'::jsonb, 'Rückgängig gemacht: Der Wert davor gilt wieder.', null, null);
  end if;
end
$w$;
