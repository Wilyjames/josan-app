-- A6 · 24.12.2026 · LECTURE SEULE pour COORD2. Nombres seulement : aucun nom, aucun numéro de personne, aucun montant.
-- Quatre clés : rien ne change au moment de l'allumage ; `bald_betroffen` = ce qui pourra changer au prochain geste d'une personne du bureau.
--   lohn:abzug_erstattung_1224           personnes à qui il a été retenu trop (le bouton paraît ; l'argent ne part qu'au clic)
--   kraftstoff:teil_rueckforderung_1224  personnes avec une demande accordée sur plusieurs trajets (borne haute : seul un trajet tombé compte)
--   lohn:schon_ausgezahlt_frage_1224     mois rouverts, pas refermés (la question se pose)
--   lohn:nachtrag_ausgleich_1224         mois fermés AVANT la clé : ils n'ont pas la marque, donc 0 par construction ; on compte les mois fermés
-- state:fuelreq absent rend « nicht_beurteilbar » = 1. state:monatsabschluss absent = aucun mois jamais fermé : 0 est alors le vrai nombre.
begin transaction read only;
with f as (select (select value::jsonb from public.app_state where key = 'state:fuelreq') j),
a as (select (select value::jsonb from public.app_state where key = 'state:monatsabschluss') j),
saldo as (select b ->> 'maId' p, sum(nullif(b ->> 'betrag', '')::numeric) s from f, jsonb_array_elements(coalesce(j -> 'bewegungen', '[]')) b where coalesce(b ->> 'maId', '') <> '' group by 1),
abzug as (select l ->> 'maId' p, sum(greatest(0, (l ->> 'betrag')::numeric - coalesce((select sum(nullif(e ->> 'betrag', '')::numeric) from jsonb_array_elements(case jsonb_typeof(l -> 'erstattungen') when 'array' then l -> 'erstattungen' else '[]' end) e), 0))) frei
  from f, jsonb_array_elements(coalesce(j -> 'lohnabzuege', '[]')) l
  where l ->> 'status' = 'bestaetigt' and coalesce(l ->> 'rueckzahlungId', '') = '' and coalesce(l ->> 'maId', '') <> '' and coalesce(nullif(l ->> 'betrag', ''), '0')::numeric > 0 group by 1),
mehrere as (select coalesce(nullif(x ->> 'maId', ''), x ->> 'name') p from f, jsonb_array_elements(coalesce(j -> 'anfragen', '[]')) x
  where jsonb_typeof(x -> 'fahrten') = 'array' and jsonb_array_length(x -> 'fahrten') > 1 and x ->> 'status' in ('angenommen', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen')),
mon as (select k, v, (coalesce(v ->> 'wiedergeoeffnetAm', '') <> '' and coalesce(v ->> 'status', '') <> 'geschlossen') offen_wieder, v ->> 'status' = 'geschlossen' zu
  from a, jsonb_each(case jsonb_typeof(j) when 'object' then j else '{}' end) m(k, v) where k ~ '^\d{4}-\d{2}$')
select 'lohn:abzug_erstattung_1224' schluessel, (select count(*) from abzug) geprueft, 0 sofort_anders, (select count(*) from abzug join saldo using (p) where least(s, frei) >= 0.01) bald_betroffen, (select (j is null)::int from f) nicht_beurteilbar
union all select 'kraftstoff:teil_rueckforderung_1224', (select count(distinct x ->> 'maId') from f, jsonb_array_elements(coalesce(j -> 'anfragen', '[]')) x), 0, (select count(distinct p) from mehrere), (select (j is null)::int from f)
union all select 'lohn:schon_ausgezahlt_frage_1224', (select count(*) from mon), 0, (select count(*) from mon where offen_wieder), 0
union all select 'lohn:nachtrag_ausgleich_1224', (select count(*) from mon where zu), 0, 0, 0;
rollback;
