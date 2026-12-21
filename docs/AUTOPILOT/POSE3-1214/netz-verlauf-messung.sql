-- =============================================================================
-- HOTFIX 14.12 · LENTEUR · netz_zwilling_verlauf(28) — mesure PAR MORCEAU en prod. LECTURE SEULE.
-- Chaque ligne : EXPLAIN (ANALYZE) d'un SELECT (aucune écriture : les fonctions mesurées sont stable/lecture).
-- Lire « Execution Time » de chaque bloc. À jouer en rôle postgres (les fonctions sont service_role seul).
-- Les morceaux = le corps de netz_zwilling_verlauf_roh (20261202000520) et de netz_zwilling_verlauf (20261204200010).
-- =============================================================================
-- 0) volumes
select (select count(*) from public.tagesbericht_funktionen) funktionen, (select count(*) from public.tagesbericht_ablaeufe) ablaeufe,
       (select count(*) from public.netz_motor_vorgaenge) vorgaenge, (select count(*) from public.netz_motor_aktionen) aktionen,
       (select count(*) from public.tagesbericht_netz_vorschlaege) vorschlaege, (select count(*) from public.netz_motor_stufen) stufen,
       (select count(*) from public.netz_motor_aktionen x where x.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or x.erledigt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or x.zustand in ('vorgeschlagen', 'wartet')) aktionen_28,
       (select count(*) from public.netz_motor_vorgaenge x where x.eroeffnet_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or x.stand = 'offen' or x.geschlossen_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin')) vorgaenge_28,
       octet_length(public.netz_zwilling_verlauf_roh(28, null)::text) roh_octets;
-- 1) le tout (sans sel), puis avec le sel (ce que rend la RPC)
explain (analyze, timing off, summary on) select public.netz_zwilling_verlauf_roh(28, null);
explain (analyze, timing off, summary on) select public.netz_perf_salzen(public.netz_zwilling_verlauf_roh(28, null), 'mesure');
-- 2) les ajouts de la RPC
explain (analyze, timing off, summary on) select public.netz_geld_stufe1_verlauf('mesure');
explain (analyze, timing off, summary on) select public.netz_eskalation_ketten();
-- 3) les morceaux de roh
explain (analyze, timing off, summary on) select count(*) from (select distinct jsonb_build_array(z.a, z.n, z.s)::text k, z.a, z.n, z.s from (select x.ablauf_id a, x.nr n, x.quelle s from public.tagesbericht_netz_vorschlaege x where x.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') union select x.ablauf_id, x.nr, x.signal from public.netz_motor_vorgaenge x where x.eroeffnet_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or x.stand = 'offen' or x.geschlossen_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') union select x.ablauf_id, x.nr, x.signal from public.netz_motor_aktionen x where x.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or x.erledigt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or x.zustand in ('vorgeschlagen', 'wartet')) z offset 0) t where public.netz_motor_schutz(t.a, t.n, t.s) is not distinct from 'paie';
explain (analyze, timing off, summary on) select count(public.netz_motor_traeger(f.id, g.t::date)) from public.tagesbericht_funktionen f, generate_series(public.tagesbericht_heute() - 28, public.tagesbericht_heute(), interval '1 day') g(t);
explain (analyze, timing off, summary on) with el(art, element) as (select 'ablauf', a.id from public.tagesbericht_ablaeufe a where a.archiviert_am is null union select 'ablauf', v.ablauf_id from public.netz_motor_vorgaenge v where v.eroeffnet_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or v.stand = 'offen' union select 'schritt', v.ablauf_id || '#' || v.nr from public.netz_motor_vorgaenge v where v.eroeffnet_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or v.stand = 'offen' union select 'signal', v.signal from public.netz_motor_vorgaenge v where v.signal is not null and (v.eroeffnet_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or v.stand = 'offen') union select 'signal', p.quelle from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') union select 'signal', x.signal from public.netz_motor_aktionen x where x.signal is not null and x.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') union select s.art, s.element from public.netz_motor_stufen s) select count(public.netz_motor_schutz_element(el.art, el.element)) from el where el.element is not null;
explain (analyze, timing off, summary on) select public.netz_motor_dossiers();
explain (analyze, timing off, summary on) select public.netz_motor_empfaenger(4, null, public.tagesbericht_heute());
explain (analyze, timing off, summary on) select jsonb_agg(to_jsonb(a)) from (select * from public.netz_motor_aktionen x where (x.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or x.erledigt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or x.zustand in ('vorgeschlagen', 'wartet')) order by x.erstellt_am desc limit 5000) a;
-- 4) les appels réels (pg_stat_statements, si présent) : moyenne et max de la RPC et des fonctions internes
select left(query, 100) q, calls, round(mean_exec_time) moy_ms, round(max_exec_time) max_ms from pg_stat_statements
 where query ilike '%netz_zwilling_verlauf%' or query ilike '%netz_geld_stufe1_verlauf%' or query ilike '%netz_motor_dossiers%' order by total_exec_time desc limit 10;
