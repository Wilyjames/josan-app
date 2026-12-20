-- =============================================================================
-- HOTFIX 15.12 · LENTEUR · netz_geld_stufe1_verlauf (2,5–5 s) — l'hypothèse « variables de session ». LECTURE SEULE.
-- Les caches par instruction (netz_schutz_cache : josan.nsk_<md5> ; netz_echt_alles_lohn_gespeichert : josan.nea_<md5>) posent
-- UNE variable de session PAR ligne de netz_schutz_klassen (set_config, local). Sur une connexion NEUVE, chacune est une
-- variable nouvelle ; avant Postgres 16, chaque nouvelle variable re-trie toute la liste (coût quadratique). Sur une connexion
-- qui les a déjà vues, elles existent : bien moins cher. D'où la variance (DOK : connexion neuve à chaque essai).
-- À JOUER SUR UNE CONNEXION NEUVE, dans l'ordre, rôle postgres, transaction read only. set_config ne touche que la session.
-- =============================================================================
-- 0) la version et le volume
show server_version;
select count(*) klassen, count(*) filter (where art = 'signal') signale, (select count(*) from public.tagesbericht_ablaeufe where archiviert_am is null) ablaeufe
  from public.netz_schutz_klassen;
select count(*) josan_vars_vorher from pg_settings where name like 'josan.%';
-- 1) trois fois de suite, MÊME connexion : si l'hypothèse tient, 1er appel lent, 2e et 3e bien plus rapides
explain (analyze, timing off, summary on) select public.netz_geld_stufe1_verlauf('mesure');
select count(*) josan_vars_nach_1 from pg_settings where name like 'josan.%';
explain (analyze, timing off, summary on) select public.netz_geld_stufe1_verlauf('mesure');
explain (analyze, timing off, summary on) select public.netz_geld_stufe1_verlauf('mesure');
-- 2) le même effet, à nu : 1 000 variables NOUVELLES, puis les 1 000 MÊMES (session seule, aucune donnée)
explain (analyze, timing off, summary on) select count(set_config('josan_mesure.k' || g, 'x', true)) from generate_series(1, 1000) g;
explain (analyze, timing off, summary on) select count(set_config('josan_mesure.k' || g, 'x', true)) from generate_series(1, 1000) g;
-- 3) le verlauf brut, maintenant que la connexion a ses variables
explain (analyze, timing off, summary on) select public.netz_zwilling_verlauf_roh(28, null);
explain (analyze, timing off, summary on) select public.netz_zwilling_verlauf_roh(28, null);
-- 4) le porteur du jour (traeger f×j, 337 ms) : ses morceaux
explain (analyze, timing off, summary on) select count(public.tagesbericht_traeger_am(f.id, g.t::date)) from public.tagesbericht_funktionen f, generate_series(public.tagesbericht_heute() - 28, public.tagesbericht_heute(), interval '1 day') g(t);
explain (analyze, timing off, summary on) select count(public.netz_motor_traeger(f.id, g.t::date)) from public.tagesbericht_funktionen f, generate_series(public.tagesbericht_heute() - 28, public.tagesbericht_heute(), interval '1 day') g(t);
explain (analyze, timing off, summary on) select count(public.zwilling_hp_schritt_profil(f.id, null)) from public.tagesbericht_funktionen f, generate_series(public.tagesbericht_heute() - 28, public.tagesbericht_heute(), interval '1 day') g(t);
