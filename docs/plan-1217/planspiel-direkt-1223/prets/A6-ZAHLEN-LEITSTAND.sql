-- A6 · 24.12.2026 · LECTURE SEULE. Nombres seulement : aucun nom, aucun numéro de personne, aucun montant.
-- kraftstoff:nicht_durchgefuehrt_lesen_1224 : combien de cas « Rückzahlung » paraîtraient au Leitstand au moment de l'allumage.
--   sofort_hoechstens = demandes accordées, sans Rückzahlung, dont la Schicht (semaine, Kasten, jour, ligne) porte le constat « nicht durchgeführt ».
--   C'est une borne haute : l'écran ne montre que les semaines chargées, compare encore le nom, et ôte ce qui est déjà au compte.
-- state:fuelreq ou state:durchfuehrung absent : nicht_beurteilbar = 1.
begin transaction read only;
with f as (select (select value::jsonb from public.app_state where key = 'state:fuelreq') j),
d as (select (select value::jsonb from public.app_state where key = 'state:durchfuehrung') j),
nicht as (select distinct split_part(w.k, '_', 1) tag, s.k platz from d, jsonb_each(case jsonb_typeof(j) when 'object' then j else '{}' end) w(k, v),
  jsonb_each(case jsonb_typeof(w.v -> 'schichten') when 'object' then w.v -> 'schichten' else '{}' end) s(k, v) where s.v ->> 'st' = 'nicht_durchgefuehrt'),
anf as (select x ->> 'id' id, regexp_match(x ->> 'schichtId', '^(.+)_(\d+)_(\d+)_(\d+)$') m from f, jsonb_array_elements(coalesce(j -> 'anfragen', '[]')) x
  where x ->> 'status' in ('angenommen', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen')),
schon as (select r ->> 'anfrageId' id from f, jsonb_array_elements(coalesce(j -> 'rueckzahlungen', '[]')) r where r ->> 'status' is distinct from 'storniert')
select 'kraftstoff:nicht_durchgefuehrt_lesen_1224' schluessel, (select count(*) from anf) geprueft,
  (select count(*) from anf where m is not null and id not in (select id from schon where id is not null)
     and exists (select 1 from nicht n where n.tag = m[1] and n.platz = 'b' || m[2] || ':t' || m[3] || ':p' || m[4])) sofort_hoechstens,
  (select count(*) from nicht) feststellungen, (select ((select j from f) is null or (select j from d) is null)::int) nicht_beurteilbar;
rollback;
