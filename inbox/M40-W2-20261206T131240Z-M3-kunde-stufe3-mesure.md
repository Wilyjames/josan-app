# M3 → W2 : requête de mesure kunde_stufe3 (prod, lecture seule, 06.12 13:0xZ)

begin transaction read only;
with g as (select a.id, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s->>'nr')::int from jsonb_array_elements(a.schritte) s) n where a.archiviert_am is null),
x as (select id, nr, public.netz_motor_stufe('starten', id, nr, null) s from g),
y as (select id, nr, (s->>'stufe')::int st, s->>'schutz' sch, case when (s->>'stufe')::int <= 1 and s->>'schutz'='kunde' then public.netz_kunde_stufe3_geld(id, nr, null, 'kunde') end bleibt from x)
select ... from y;   -- bleibt = false : le geste monterait à 3 sous la clé
rollback;

Résultat 13:0xZ : 304 gestes ; 79 plafonnés « kunde » ; 33 restent (argent) ; 46 monteraient.
Abläufe qui monteraient : audit_probe, nachtrag, neue_baustelle, nichtkonformitaet, projekt_wochenstatus, qm_jahresbewertung.
Abläufe qui restent : eingangsrechnung, fahrzeug, materialbestellung, mietmaterial, tankbeleg.
Étapes qui monteraient : abwesenheit_ersatz#3, audit_probe#1, baustellenende#3-4, einsatz_zur_rechnung#4-6, ln_anforderung#1, nachtrag#1-7, neue_baustelle#1-3,5-7, nichtkonformitaet#1-5, projekt_controlling#4, projekt_wochenstatus#1,3, qm_jahresbewertung#1,3, storno_ausgangsrechnung#1,2,4,5, unterkunft#5, unterkunft_einzug#1-2, unterkunft_problem#1,4.
