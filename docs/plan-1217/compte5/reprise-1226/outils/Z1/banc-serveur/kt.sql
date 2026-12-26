\timing on
\o /dev/null
select sum(length(jsonb_build_object('id', k.id, 'd', k.domaene, 'm', k.modul, 'b', k.bildschirm, 'e', k.eintrag, 'fr', k.erklaerung,'a', k.ausloeser, 'h', k.heute, 'art', k.art, 'v', to_jsonb(k.profile), 'vorschlag', to_jsonb(k.profile_vorschlag),'herkunft', k.herkunft, 'geaendert_am', k.geaendert_am)::text)) from zwilling_katalog k;
select count(*) from (select * from zwilling_katalog k order by k.domaene,k.modul,k.id) x;
select count(*) from zwilling_autonomie_stufen_1222();
select jsonb_agg(jsonb_build_object('art', a.art, 'element', a.element, 'id', a.katalog_id, 'sicher', a.sicher) order by a.art, a.element) from public.zwilling_anker a;
