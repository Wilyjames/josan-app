-- INVERSE de 20261217200100 (FIX-PROFILS lot 2). Aucun DELETE.
-- ① Chaque ligne écrite par zwilling_vertretung_vorschlag_anwenden() et que personne n'a changée depuis (geaendert_von nul,
--    même valeur que le journal) reprend son `vorher` (vide) ; la trace du retour est écrite dans zwilling_katalog_verlauf.
-- ② Les fonctions de la migration sont retirées. Une Vertretung réglée ensuite par la Leitung reste telle quelle.
do $inv$
declare
  r record;
begin
  if to_regclass('public.zwilling_vertretung') is null then return; end if;
  for r in select distinct on (j.ziel) j.ziel, j.vorher ->> 'vertretung' as vorher, j.nachher ->> 'vertretung' as nachher
             from public.zwilling_katalog_verlauf j
            where j.art = 'vertretung' and j.von_profil = 'vorschlag_1217'
            order by j.ziel, j.am desc loop
    update public.zwilling_vertretung z set vertretung = r.vorher, geaendert_am = now(), geaendert_von = null
     where z.profil = r.ziel and z.geaendert_von is null and z.vertretung is not distinct from r.nachher;
    if found then
      insert into public.zwilling_katalog_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
      values ('vertretung', r.ziel, jsonb_build_object('vertretung', r.nachher), jsonb_build_object('vertretung', r.vorher),
              'Vorschlag zurückgenommen (Inverse 20261217200100)', null, 'vorschlag_1217_zurueck');
    end if;
  end loop;
end
$inv$;

drop function if exists public.zwilling_einzeltraeger_lesen();
drop function if exists public.zwilling_vertretung_vorschlag_anwenden();
drop function if exists public.zwilling_vertretung_vorschlag();
drop function if exists public.fix_vertretung_1217_an();
