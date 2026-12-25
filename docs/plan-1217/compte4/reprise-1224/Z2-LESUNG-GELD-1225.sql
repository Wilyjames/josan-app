-- Z2 · 25.12.2026 — ARGENT : ce que l'historique dit de chaque valeur de réglage. SELECT seuls. Comptes, moyennes, médianes : aucun nom, aucune id, aucune plaque.
-- Pour REGLER-100-1225.md n° 3. Une requête par « @ », chacune seule : si l'une échoue, les autres comptent quand même.

-- @1 les valeurs réglées aujourd'hui (prix du litre, consommation auto et bus, seuils de marge, marge visée) et où elles sont
select a.key, v.feld, v.wert from public.app_state a
  cross join lateral (select nullif(a.value, '')::jsonb j) k
  cross join lateral (values ('preis', coalesce(k.j ->> 'preis', k.j #>> '{stammdaten,preis}')), ('verbrauch', coalesce(k.j ->> 'verbrauch', k.j #>> '{stammdaten,verbrauch}')),
    ('verbrauchBus', coalesce(k.j ->> 'verbrauchBus', k.j #>> '{stammdaten,verbrauchBus}')), ('verbrauchAuto', coalesce(k.j ->> 'verbrauchAuto', k.j #>> '{einstellungen,verbrauchAuto}')),
    ('margeZiel', k.j ->> 'margeZiel'), ('margeGruen', k.j ->> 'margeGruen'), ('margeOrange', k.j ->> 'margeOrange'), ('datenqualitaet', coalesce(k.j ->> 'qualitaetMin', k.j ->> 'datenqualitaet')), ('verwaltungskosten', k.j ->> 'verwaltungskostenProzent')) v(feld, wert)
 where a.key in ('state:conf', 'state:conf2', 'state:finanzen', 'state:statistik_wirtschaftregeln', 'state:fuelreq', 'state:unterkunft_entscheidung_regeln') and jsonb_typeof(k.j) = 'object' and v.wert is not null order by 2, 1;

-- @2 les noms de champs (sans valeur) des réglages, pour ne rien oublier
select a.key, f feld from public.app_state a, lateral jsonb_object_keys(case when jsonb_typeof(nullif(a.value, '')::jsonb) = 'object' then nullif(a.value, '')::jsonb else '{}'::jsonb end) f
 where a.key in ('state:statistik_wirtschaftregeln', 'state:unterkunft_entscheidung_regeln') order by 1, 2;

-- @3 prix du litre payé, par mois : tickets qui portent les litres et le montant (0,80 à 3,50 €/l, le reste est une faute de frappe)
with t as (select left(coalesce(e.daten #>> '{beleg,datum}', e.daten ->> 'ts', e.daten ->> 'am', ''), 7) monat,
         nullif(replace(coalesce(e.daten #>> '{beleg,belegBetrag}', ''), ',', '.'), '') eur, nullif(replace(coalesce(e.daten #>> '{beleg,liter}', e.daten ->> 'liter', ''), ',', '.'), '') l
         from public.kraftstoff_kv_eintraege e where e.quelle = 'state:fuelreq' and e.teil = 'anfragen'),
z as (select monat, eur::numeric / nullif(l::numeric, 0) p from t where eur ~ '^\d+(\.\d+)?$' and l ~ '^\d+(\.\d+)?$')
select monat, count(*) tickets, round(avg(p), 3) moyenne, round((percentile_cont(0.5) within group (order by p))::numeric, 3) mediane from z where p between 0.8 and 3.5 group by 1 order by 1;

-- @4 combien de tickets ont un montant, des litres, les deux
select count(*) demandes, count(*) filter (where e.daten #>> '{beleg,belegBetrag}' is not null) avec_montant, count(*) filter (where coalesce(e.daten #>> '{beleg,liter}', e.daten ->> 'liter') is not null) avec_litres
  from public.kraftstoff_kv_eintraege e where e.quelle = 'state:fuelreq' and e.teil = 'anfragen';

-- @5 consommation : ce que les tickets disent par véhicule (euros du ticket / prix réglé / km de la demande), au moins trois demandes par véhicule
with q as (select coalesce(e.daten ->> 'fahrzeugTyp', 'auto') typ, md5(coalesce(e.daten ->> 'fahrzeugId', e.daten ->> 'maId', '')) fz, nullif(e.daten ->> 'kmBerechnet', '') km, nullif(replace(coalesce(e.daten #>> '{beleg,belegBetrag}', ''), ',', '.'), '') eur
         from public.kraftstoff_kv_eintraege e where e.quelle = 'state:fuelreq' and e.teil = 'anfragen'),
f as (select typ, fz, count(*) n, sum(km::numeric) km, sum(eur::numeric) eur from q where km ~ '^\d+(\.\d+)?$' and eur ~ '^\d+(\.\d+)?$' group by 1, 2 having count(*) >= 3 and sum(km::numeric) >= 300)
select typ, count(*) fahrzeuge, sum(n) demandes, round(sum(eur) / sum(km) * 100, 2) euro_je_100km, round((percentile_cont(0.5) within group (order by eur / km * 100))::numeric, 2) mediane_euro_je_100km from f group by 1;

-- @6 consommation inscrite dans la fiche des véhicules
select coalesce(x ->> 'typ', x ->> 'art', '?') typ, count(*) fahrzeuge, count(*) filter (where nullif(x ->> 'verbrauch', '') is not null) mit_verbrauch, round(avg(nullif(replace(x ->> 'verbrauch', ',', '.'), '')::numeric), 1) moyenne
  from public.app_state a, jsonb_array_elements(case when jsonb_typeof(nullif(a.value, '')::jsonb -> 'fahrzeuge') = 'array' then nullif(a.value, '')::jsonb -> 'fahrzeuge' else '[]'::jsonb end) x where a.key = 'state:fuhrpark' group by 1;

-- @7 coût d'un véhicule par jour : dépenses des 180 derniers jours par sorte, et nombre de véhicules
with f as (select nullif(a.value, '')::jsonb j from public.app_state a where a.key = 'state:fuhrpark'),
k as (select x from f, jsonb_array_elements(case when jsonb_typeof(j -> 'kfzKosten') = 'array' then j -> 'kfzKosten' else '[]'::jsonb end) x)
select coalesce(x ->> 'typ', x ->> 'art', '?') sorte, coalesce(x ->> 'rhythmus', '-') rythme, count(*) lignes, round(avg(nullif(replace(x ->> 'betrag', ',', '.'), '')::numeric), 2) moyenne, (select count(*) from f, jsonb_array_elements(case when jsonb_typeof(j -> 'fahrzeuge') = 'array' then j -> 'fahrzeuge' else '[]'::jsonb end)) fahrzeuge
  from k group by 1, 2 order by 3 desc;

-- @8 prix d'une nuit par personne : loyer du mois / (lits × 30), et loyer / nuits vraiment dormies en novembre
with u as (select nullif(a.value, '')::jsonb j from public.app_state a where a.key = 'state:unterkunft'),
h as (select x ->> 'id' id, nullif(replace(coalesce(x ->> 'kostenMonat', x ->> 'kosten_monat', ''), ',', '.'), '')::numeric miete, nullif(coalesce(x ->> 'plaetze', x ->> 'betten'), '')::numeric plaetze
        from u, jsonb_array_elements(case when jsonb_typeof(j -> 'unterkuenfte') = 'array' then j -> 'unterkuenfte' else '[]'::jsonb end) x where nullif(replace(coalesce(x ->> 'kostenMonat', x ->> 'kosten_monat', ''), ',', '.'), '') ~ '^\d+(\.\d+)?$' and coalesce(x ->> 'plaetze', x ->> 'betten', '') ~ '^\d+$'),
n as (select x ->> 'id' id, sum(greatest(0, least(coalesce(nullif(b ->> 'bis', '')::date, date '2026-12-01'), date '2026-12-01') - greatest((b ->> 'von')::date, date '2026-11-01'))) naechte
        from u, jsonb_array_elements(case when jsonb_typeof(j -> 'unterkuenfte') = 'array' then j -> 'unterkuenfte' else '[]'::jsonb end) x, jsonb_array_elements(case when jsonb_typeof(x -> 'belegungen') = 'array' then x -> 'belegungen' else '[]'::jsonb end) b where b ->> 'von' ~ '^\d{4}-\d\d-\d\d$' group by 1)
select count(*) logements, round(avg(h.miete / nullif(h.plaetze * 30, 0)), 2) par_lit_moyenne, round((percentile_cont(0.5) within group (order by h.miete / nullif(h.plaetze * 30, 0)))::numeric, 2) par_lit_mediane,
       round(sum(h.miete) filter (where n.naechte > 0) / nullif(sum(n.naechte), 0), 2) par_nuit_dormie_novembre, sum(n.naechte) nuits_novembre
  from h left join n on n.id = h.id where h.miete > 0 and h.plaetze > 0;

-- @9 matériel : articles avec prix, prix moyen et médian d'une pièce, articles sans prix
with m as (select x from public.app_state a, jsonb_array_elements(case when jsonb_typeof(nullif(a.value, '')::jsonb -> 'artikel') = 'array' then nullif(a.value, '')::jsonb -> 'artikel' else '[]'::jsonb end) x where a.key = 'state:material'),
p as (select nullif(replace(x ->> 'preis', ',', '.'), '') p from m)
select count(*) artikel, count(*) filter (where p ~ '^\d+(\.\d+)?$' and p::numeric > 0) mit_preis, round(avg(p::numeric) filter (where p ~ '^\d+(\.\d+)?$' and p::numeric > 0), 2) moyenne,
       round((percentile_cont(0.5) within group (order by case when p ~ '^\d+(\.\d+)?$' and p::numeric > 0 then p::numeric end))::numeric, 2) mediane from p;

-- @10 valeurs standard déjà changées par la direction
select schluessel, wert, aktiv, geaendert_am::date from public.standardwerte order by 1;

-- @11 marge : factures par mois, nombre seulement, et si l'année est assez longue pour fixer un objectif
select to_char(r.created_at, 'YYYY-MM') mois, count(*) factures from public.rechnungen r group by 1 order by 1;

-- @12 budgets : projets, combien ont un budget ou un LV
select count(*) projekte, count(*) filter (where coalesce(x ->> 'budget', '') not in ('', '0')) mit_budget, count(*) filter (where jsonb_typeof(x -> 'lv') = 'array' and jsonb_array_length(x -> 'lv') > 0) mit_lv
  from public.app_state a, jsonb_array_elements(case when jsonb_typeof(nullif(a.value, '')::jsonb -> 'projekte') = 'array' then nullif(a.value, '')::jsonb -> 'projekte' else '[]'::jsonb end) x where a.key = 'state:projekte';
