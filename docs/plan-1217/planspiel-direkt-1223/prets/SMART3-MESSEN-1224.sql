-- ZWILLING-SMART-3 (24.12.2026) — MESURE DES LECTURES, sur le projet de TEST. Lecture seule : rien n'est écrit, aucun nom n'est rendu, seulement des tailles et des temps.
-- Pour : la nuit au serveur (zwilling-nacht) et l'Ersatz sans bureau ouvert. À jouer requête par requête, avec le rôle de service ; rendre les cinq résultats.

-- ① combien et quel poids (Ko) : les clés que la fonction lit
select key, round(length(value) / 1024.0, 1) as kb from public.app_state
 where key in ('plan:index', 'app:stammdaten', 'state:verf', 'state:antraege', 'state:qualis', 'state:fuhrpark', 'state:material', 'state:unterkunft', 'state:verwaltung', 'state:conf', 'state:conf2')
 order by 2 desc;

-- ② le temps de ces lectures
explain (analyze, buffers) select key, value from public.app_state
 where key in ('plan:index', 'app:stammdaten', 'state:verf', 'state:antraege', 'state:qualis', 'state:fuhrpark', 'state:material', 'state:unterkunft', 'state:verwaltung');

-- ③ les semaines utiles : nombre et poids (Ko) du paquet
with m as (select array_agg(distinct monday::date) as l from public.plan_wochen where deleted_at is null and kopf is not null and monday::date between current_date - 34 and current_date + 21)
select cardinality(l) as wochen, round(length(public.netz_plan_wochen_lesen(l)::text) / 1024.0, 1) as kb from m;

-- ④ le temps de cette lecture
explain (analyze, buffers)
select public.netz_plan_wochen_lesen((select array_agg(distinct monday::date) from public.plan_wochen where deleted_at is null and kopf is not null and monday::date between current_date - 34 and current_date + 21));

-- ⑤ les ordres d'Ersatz : combien, dans quel état (aucun contenu)
select status, stufe, count(*) as zahl, count(*) filter (where status = 'faellig' and einspruch_bis < now() - interval '5 minutes') as seit_5_min_faellig
  from public.zwilling_auftraege where ablauf = 'D1.app.ersatzKette' group by 1, 2 order by 1, 2;
