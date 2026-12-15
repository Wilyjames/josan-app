-- =============================================================================
-- HOTFIX 15.12 · LENTEUR · netz_geld_stufe1_verlauf (~2,4 s) et netz_zwilling_verlauf_roh (~1,6 s) — CHAQUE REQUÊTE de leur corps,
-- et chaque aide sur les MÊMES lignes (A : Abläufe × étapes, comme kunde_geld ; B : les signaux de netz_schutz_klassen).
-- LECTURE SEULE : à jouer dans une transaction read only (ton outil) ; marqueurs set_config de SESSION (false) : ils survivent sans transaction. Format DOK : marqueurs m.tN, un SELECT json final (ms).
-- =============================================================================
select set_config('m.t0', clock_timestamp()::text, false);
-- geld_total
select public.netz_geld_stufe1_verlauf('m');
select set_config('m.t1', clock_timestamp()::text, false);
-- cache
select public.netz_schutz_cache(false);
select set_config('m.t2', clock_timestamp()::text, false);
-- A_n
select count(*) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x;
select set_config('m.t3', clock_timestamp()::text, false);
-- A_schutz
select count(public.netz_motor_schutz(x.id, x.nr, null)) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x;
select set_config('m.t4', clock_timestamp()::text, false);
-- A_kunde_geld
select count(*) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x where public.netz_motor_schutz(x.id, x.nr, null) = 'kunde' and public.netz_kunde_stufe3_geld(x.id, x.nr, null, 'kunde');
select set_config('m.t5', clock_timestamp()::text, false);
-- A_stufe3_geld_seul
select count(public.netz_kunde_stufe3_geld(x.id, x.nr, null, 'kunde')) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x;
select set_config('m.t6', clock_timestamp()::text, false);
-- B_n
select count(*) from (select k.element from public.netz_schutz_klassen k where k.art = 'signal') x;
select set_config('m.t7', clock_timestamp()::text, false);
-- B_schutz
select count(public.netz_motor_schutz(null, null, x.element)) from (select k.element from public.netz_schutz_klassen k where k.art = 'signal') x;
select set_config('m.t8', clock_timestamp()::text, false);
-- B_kunde_geld
select count(*) from (select k.element from public.netz_schutz_klassen k where k.art = 'signal') x where public.netz_motor_schutz(null, null, x.element) = 'kunde' and public.netz_kunde_stufe3_geld(null, null, x.element, 'kunde');
select set_config('m.t9', clock_timestamp()::text, false);
-- B_stufe3_geld_seul
select count(public.netz_kunde_stufe3_geld(null, null, x.element, 'kunde')) from (select k.element from public.netz_schutz_klassen k where k.art = 'signal') x;
select set_config('m.t10', clock_timestamp()::text, false);
-- A_klasse_von
select count(public.netz_schutz_klasse_von(x.id, x.nr, null)) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x;
select set_config('m.t11', clock_timestamp()::text, false);
-- A_lohn_gespeichert
select count(public.netz_echt_alles_lohn_gespeichert(x.id, x.nr, null)) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x;
select set_config('m.t12', clock_timestamp()::text, false);
-- A_lohn_modell
select count(public.netz_echt_alles_lohn_modell(x.name, x.schritte)) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x;
select set_config('m.t13', clock_timestamp()::text, false);
-- A_paie_leitung
select count(public.netz_paie_schritt_leitung(x.id)) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x;
select set_config('m.t14', clock_timestamp()::text, false);
-- A_paie_lohn
select count(public.netz_paie_schritt_lohn(x.id, x.nr, null, x.schritte)) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x where x.nr is not null;
select set_config('m.t15', clock_timestamp()::text, false);
-- A_paie_klasse
select count(public.netz_paie_schritt_klasse(x.id, x.nr, null)) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x where x.nr is not null;
select set_config('m.t16', clock_timestamp()::text, false);
-- A_wortliste
select count(public.netz_schutz_wortliste(lower(x.id || ' ' || x.name || ' ' || x.schritte::text))) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x;
select set_config('m.t17', clock_timestamp()::text, false);
-- A_lohnwort
select count(public.netz_echt_alles_lohnwort(lower(x.id || ' ' || x.name || ' ' || x.schritte::text))) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x;
select set_config('m.t18', clock_timestamp()::text, false);
-- A_norm
select count(public.netz_echt_alles_norm(lower(x.id || ' ' || x.name || ' ' || x.schritte::text))) from (select a.id, a.name, a.schritte, n.nr from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n where a.archiviert_am is null) x;
select set_config('m.t19', clock_timestamp()::text, false);
-- B_klasse_von
select count(public.netz_schutz_klasse_von(null, null, x.element)) from (select k.element from public.netz_schutz_klassen k where k.art = 'signal') x;
select set_config('m.t20', clock_timestamp()::text, false);
-- B_lohn_gespeichert
select count(public.netz_echt_alles_lohn_gespeichert(null, null, x.element)) from (select k.element from public.netz_schutz_klassen k where k.art = 'signal') x;
select set_config('m.t21', clock_timestamp()::text, false);
-- B_wortliste
select count(public.netz_schutz_wortliste(lower(x.element))) from (select k.element from public.netz_schutz_klassen k where k.art = 'signal') x;
select set_config('m.t22', clock_timestamp()::text, false);
-- B_lohnwort
select count(public.netz_echt_alles_lohnwort(lower(x.element))) from (select k.element from public.netz_schutz_klassen k where k.art = 'signal') x;
select set_config('m.t23', clock_timestamp()::text, false);
-- werte
select count(public.netz_motor_werte()) from generate_series(1, 300);
select set_config('m.t24', clock_timestamp()::text, false);
-- echt_alles_tx
select count(public.netz_echt_alles_tx()) from generate_series(1, 300);
select set_config('m.t25', clock_timestamp()::text, false);
-- paie_schritt_tx
select count(public.netz_paie_schritt_tx()) from generate_series(1, 300);
select set_config('m.t26', clock_timestamp()::text, false);
-- roh_total
select public.netz_zwilling_verlauf_roh(28, null);
select set_config('m.t27', clock_timestamp()::text, false);
-- roh_paie
select count(*) from (select distinct jsonb_build_array(z.a, z.n, z.s)::text k, z.a, z.n, z.s from (select x.ablauf_id a, x.nr n, x.quelle s from public.tagesbericht_netz_vorschlaege x where x.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') union select x.ablauf_id, x.nr, x.signal from public.netz_motor_vorgaenge x where x.eroeffnet_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or x.stand = 'offen' or x.geschlossen_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') union select x.ablauf_id, x.nr, x.signal from public.netz_motor_aktionen x where x.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or x.erledigt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or x.zustand in ('vorgeschlagen', 'wartet')) z offset 0) t where public.netz_motor_schutz(t.a, t.n, t.s) is not distinct from 'paie';
select set_config('m.t28', clock_timestamp()::text, false);
-- roh_traeger
select count(public.netz_motor_traeger(f.id, g.t::date)) from public.tagesbericht_funktionen f, generate_series(public.tagesbericht_heute() - 28, public.tagesbericht_heute(), interval '1 day') g(t);
select set_config('m.t29', clock_timestamp()::text, false);
-- roh_vertreten
select count(*) from public.tagesbericht_funktionen f, generate_series(public.tagesbericht_heute() - 28, public.tagesbericht_heute(), interval '1 day') g(t) where exists (select 1 from public.tagesbericht_zuordnungen z where z.funktion_id = f.id and z.art = 'vertretung' and z.archiviert_am is null and z.gueltig_ab <= g.t::date and (z.gueltig_bis is null or z.gueltig_bis >= g.t::date) and not public.tagesbericht_abwesend_am(z.profil_id, g.t::date));
select set_config('m.t30', clock_timestamp()::text, false);
-- roh_schutz_el
with el(art, element) as (select 'ablauf', a.id from public.tagesbericht_ablaeufe a where a.archiviert_am is null union select 'schritt', a.id || '#' || (s ->> 'nr') from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.archiviert_am is null and (s ->> 'nr') ~ '^[1-8]$' union select 'ablauf', v.ablauf_id from public.netz_motor_vorgaenge v where v.eroeffnet_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or v.stand = 'offen' union select 'schritt', v.ablauf_id || '#' || v.nr from public.netz_motor_vorgaenge v where v.eroeffnet_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or v.stand = 'offen' union select 'signal', v.signal from public.netz_motor_vorgaenge v where v.signal is not null and (v.eroeffnet_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') or v.stand = 'offen') union select 'ablauf', p.ablauf_id from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') union select 'schritt', p.ablauf_id || '#1' from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') union select 'signal', p.quelle from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') union select 'signal', x.signal from public.netz_motor_aktionen x where x.signal is not null and x.erstellt_am >= ((public.tagesbericht_heute() - 28)::timestamp at time zone 'Europe/Berlin') union select s.art, s.element from public.netz_motor_stufen s) select count(public.netz_motor_schutz_element(el.art, el.element)), count(*) from el where el.element is not null;
select set_config('m.t31', clock_timestamp()::text, false);
-- roh_schutz_el_n
select count(*) from (select 'ablauf', a.id from public.tagesbericht_ablaeufe a where a.archiviert_am is null union select 'schritt', a.id || '#' || (s ->> 'nr') from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.archiviert_am is null and (s ->> 'nr') ~ '^[1-8]$') e;
select set_config('m.t32', clock_timestamp()::text, false);
-- roh_feiertage
select count(*) from generate_series(public.tagesbericht_heute() - 35, public.tagesbericht_heute() + 120, interval '1 day') g(t) where extract(isodow from g.t) < 6 and not public.netz_motor_werktag(g.t::date);
select set_config('m.t33', clock_timestamp()::text, false);
-- roh_schalter
select public.netz_motor_schalter('netz:stufen_1201'), public.netz_motor_testmodus(), public.netz_echt_standard_frei(), public.netz_echt_alles_frei();
select set_config('m.t34', clock_timestamp()::text, false);
-- roh_werte_pseudo
select public.netz_zwilling_pseudo_werte(public.netz_motor_werte(), null);
select set_config('m.t35', clock_timestamp()::text, false);
-- roh_dossiers
select public.netz_motor_dossiers();
select set_config('m.t36', clock_timestamp()::text, false);
-- roh_gf
select cardinality(public.netz_motor_empfaenger(4, null, public.tagesbericht_heute()));
select set_config('m.t37', clock_timestamp()::text, false);
select json_build_object(
  'geld_total', round(extract(epoch from (current_setting('m.t1')::timestamptz - current_setting('m.t0')::timestamptz)) * 1000, 1),
  'cache', round(extract(epoch from (current_setting('m.t2')::timestamptz - current_setting('m.t1')::timestamptz)) * 1000, 1),
  'A_n', round(extract(epoch from (current_setting('m.t3')::timestamptz - current_setting('m.t2')::timestamptz)) * 1000, 1),
  'A_schutz', round(extract(epoch from (current_setting('m.t4')::timestamptz - current_setting('m.t3')::timestamptz)) * 1000, 1),
  'A_kunde_geld', round(extract(epoch from (current_setting('m.t5')::timestamptz - current_setting('m.t4')::timestamptz)) * 1000, 1),
  'A_stufe3_geld_seul', round(extract(epoch from (current_setting('m.t6')::timestamptz - current_setting('m.t5')::timestamptz)) * 1000, 1),
  'B_n', round(extract(epoch from (current_setting('m.t7')::timestamptz - current_setting('m.t6')::timestamptz)) * 1000, 1),
  'B_schutz', round(extract(epoch from (current_setting('m.t8')::timestamptz - current_setting('m.t7')::timestamptz)) * 1000, 1),
  'B_kunde_geld', round(extract(epoch from (current_setting('m.t9')::timestamptz - current_setting('m.t8')::timestamptz)) * 1000, 1),
  'B_stufe3_geld_seul', round(extract(epoch from (current_setting('m.t10')::timestamptz - current_setting('m.t9')::timestamptz)) * 1000, 1),
  'A_klasse_von', round(extract(epoch from (current_setting('m.t11')::timestamptz - current_setting('m.t10')::timestamptz)) * 1000, 1),
  'A_lohn_gespeichert', round(extract(epoch from (current_setting('m.t12')::timestamptz - current_setting('m.t11')::timestamptz)) * 1000, 1),
  'A_lohn_modell', round(extract(epoch from (current_setting('m.t13')::timestamptz - current_setting('m.t12')::timestamptz)) * 1000, 1),
  'A_paie_leitung', round(extract(epoch from (current_setting('m.t14')::timestamptz - current_setting('m.t13')::timestamptz)) * 1000, 1),
  'A_paie_lohn', round(extract(epoch from (current_setting('m.t15')::timestamptz - current_setting('m.t14')::timestamptz)) * 1000, 1),
  'A_paie_klasse', round(extract(epoch from (current_setting('m.t16')::timestamptz - current_setting('m.t15')::timestamptz)) * 1000, 1),
  'A_wortliste', round(extract(epoch from (current_setting('m.t17')::timestamptz - current_setting('m.t16')::timestamptz)) * 1000, 1),
  'A_lohnwort', round(extract(epoch from (current_setting('m.t18')::timestamptz - current_setting('m.t17')::timestamptz)) * 1000, 1),
  'A_norm', round(extract(epoch from (current_setting('m.t19')::timestamptz - current_setting('m.t18')::timestamptz)) * 1000, 1),
  'B_klasse_von', round(extract(epoch from (current_setting('m.t20')::timestamptz - current_setting('m.t19')::timestamptz)) * 1000, 1),
  'B_lohn_gespeichert', round(extract(epoch from (current_setting('m.t21')::timestamptz - current_setting('m.t20')::timestamptz)) * 1000, 1),
  'B_wortliste', round(extract(epoch from (current_setting('m.t22')::timestamptz - current_setting('m.t21')::timestamptz)) * 1000, 1),
  'B_lohnwort', round(extract(epoch from (current_setting('m.t23')::timestamptz - current_setting('m.t22')::timestamptz)) * 1000, 1),
  'werte', round(extract(epoch from (current_setting('m.t24')::timestamptz - current_setting('m.t23')::timestamptz)) * 1000, 1),
  'echt_alles_tx', round(extract(epoch from (current_setting('m.t25')::timestamptz - current_setting('m.t24')::timestamptz)) * 1000, 1),
  'paie_schritt_tx', round(extract(epoch from (current_setting('m.t26')::timestamptz - current_setting('m.t25')::timestamptz)) * 1000, 1),
  'roh_total', round(extract(epoch from (current_setting('m.t27')::timestamptz - current_setting('m.t26')::timestamptz)) * 1000, 1),
  'roh_paie', round(extract(epoch from (current_setting('m.t28')::timestamptz - current_setting('m.t27')::timestamptz)) * 1000, 1),
  'roh_traeger', round(extract(epoch from (current_setting('m.t29')::timestamptz - current_setting('m.t28')::timestamptz)) * 1000, 1),
  'roh_vertreten', round(extract(epoch from (current_setting('m.t30')::timestamptz - current_setting('m.t29')::timestamptz)) * 1000, 1),
  'roh_schutz_el', round(extract(epoch from (current_setting('m.t31')::timestamptz - current_setting('m.t30')::timestamptz)) * 1000, 1),
  'roh_schutz_el_n', round(extract(epoch from (current_setting('m.t32')::timestamptz - current_setting('m.t31')::timestamptz)) * 1000, 1),
  'roh_feiertage', round(extract(epoch from (current_setting('m.t33')::timestamptz - current_setting('m.t32')::timestamptz)) * 1000, 1),
  'roh_schalter', round(extract(epoch from (current_setting('m.t34')::timestamptz - current_setting('m.t33')::timestamptz)) * 1000, 1),
  'roh_werte_pseudo', round(extract(epoch from (current_setting('m.t35')::timestamptz - current_setting('m.t34')::timestamptz)) * 1000, 1),
  'roh_dossiers', round(extract(epoch from (current_setting('m.t36')::timestamptz - current_setting('m.t35')::timestamptz)) * 1000, 1),
  'roh_gf', round(extract(epoch from (current_setting('m.t37')::timestamptz - current_setting('m.t36')::timestamptz)) * 1000, 1),
  'version', current_setting('server_version'));
