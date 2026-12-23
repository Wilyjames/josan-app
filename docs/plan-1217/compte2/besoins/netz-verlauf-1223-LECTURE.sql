-- C2-VITESSE-SERVEUR (23.12.2026) — LECTURE pour COORD2, en production. R2 finit par un rollback. Aucun contenu rendu : des nombres et des durées.
-- But : savoir quelle PARTIE de netz_zwilling_verlauf et de netz_eskalation_lesen prend le temps. Mon banc n'a presque rien dans ces tables et répond en 0,5 s.

-- R1 · les tailles
select (select count(*) from public.tagesbericht_netz_vorschlaege where erstellt_am > now() - interval '30 days') as vorschlaege,
       (select count(*) from public.netz_motor_vorgaenge where eroeffnet_am > now() - interval '30 days' or stand = 'offen') as vorgaenge,
       (select count(*) from public.netz_motor_aktionen where erstellt_am > now() - interval '30 days' or zustand in ('vorgeschlagen', 'wartet')) as aktionen,
       (select count(*) from public.netz_motor_stufen) as stufen, (select count(*) from public.netz_schutz_klassen) as klassen,
       (select count(*) from public.tagesbericht_ablaeufe where archiviert_am is null) as ablaeufe, (select count(*) from public.tagesbericht_funktionen where archiviert_am is null) as funktionen,
       (select count(*) from public.tagesbericht_zuordnungen) as zuordnungen, (select count(*) from public.netz_wort_memo_1221) as memo_mots,
       (select octet_length(value) from public.app_state where key = 'state:ketten') as ketten_octets, (select octet_length(value) from public.app_state where key = 'state:koordination') as koordination_octets;

-- R2 · les durées, partie par partie (deux passages : p = 1 à froid, p = 2 tout de suite après)
begin;
set local statement_timeout = '120s';
select set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'chefin' and coalesce(aktiv, true) limit 1), 'role', 'authenticated')::text, true) is not null as compte_direction;
create temp table mess (nr int generated always as identity, p int, was text, ms numeric, n bigint) on commit drop;
do $m$
declare t timestamptz; k bigint; i int;
begin
  for i in 1..2 loop
    t := clock_timestamp(); select octet_length(public.netz_zwilling_verlauf(30)::text) into k; insert into mess(p, was, ms, n) values (i, 'verlauf entier (octets)', extract(epoch from clock_timestamp() - t) * 1000, k);
    t := clock_timestamp(); select octet_length(public.netz_eskalation_lesen()::text) into k; insert into mess(p, was, ms, n) values (i, 'eskalation entiere (octets)', extract(epoch from clock_timestamp() - t) * 1000, k);
    t := clock_timestamp(); select jsonb_array_length(public.netz_motor_dossiers()) into k; insert into mess(p, was, ms, n) values (i, 'netz_motor_dossiers', extract(epoch from clock_timestamp() - t) * 1000, k);
    t := clock_timestamp(); select octet_length(public.netz_geld_stufe1_verlauf(null)::text) into k; insert into mess(p, was, ms, n) values (i, 'netz_geld_stufe1_verlauf', extract(epoch from clock_timestamp() - t) * 1000, k);
    t := clock_timestamp(); select count(public.netz_motor_traeger(f.id, g::date)) into k from public.tagesbericht_funktionen f, generate_series(current_date - 30, current_date, interval '1 day') g;
    insert into mess(p, was, ms, n) values (i, 'porteurs (fonction x jour)', extract(epoch from clock_timestamp() - t) * 1000, k);
    t := clock_timestamp();
    select count(*) + count(public.netz_motor_schutz(z.a, z.n, z.s)) * 0 into k from (
      select ablauf_id a, nr n, quelle s from public.tagesbericht_netz_vorschlaege where erstellt_am > now() - interval '30 days'
      union select ablauf_id, nr, signal from public.netz_motor_vorgaenge where eroeffnet_am > now() - interval '30 days' or stand = 'offen'
      union select ablauf_id, nr, signal from public.netz_motor_aktionen where erstellt_am > now() - interval '30 days' or zustand in ('vorgeschlagen', 'wartet')) z;
    insert into mess(p, was, ms, n) values (i, 'verdicts de protection', extract(epoch from clock_timestamp() - t) * 1000, k);
    t := clock_timestamp(); select count(public.netz_motor_schutz_element('signal', x.signal)) into k from (select distinct signal from public.netz_motor_vorgaenge where signal is not null and (eroeffnet_am > now() - interval '30 days' or stand = 'offen')) x;
    insert into mess(p, was, ms, n) values (i, 'verdicts par signal', extract(epoch from clock_timestamp() - t) * 1000, k);
  end loop;
end $m$;
select p, was, round(ms) as ms, n from mess order by nr;
rollback;
