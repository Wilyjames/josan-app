begin;
set local statement_timeout = '150s';
do $m$
declare t timestamptz; k bigint; i int; erg jsonb := '[]'::jsonb;
begin
  perform set_config('request.jwt.claims', json_build_object('sub', (select id from public.profiles where drole = 'chefin' and coalesce(aktiv, true) limit 1), 'role', 'authenticated')::text, true);
  for i in 1..2 loop
    t := clock_timestamp(); select octet_length(public.netz_zwilling_verlauf(30)::text) into k; erg := erg || jsonb_build_array(jsonb_build_object('p', i, 'was', 'verlauf entier (octets)', 'ms', round((extract(epoch from clock_timestamp() - t) * 1000)::numeric), 'n', k));
    t := clock_timestamp(); select octet_length(public.netz_eskalation_lesen()::text) into k; erg := erg || jsonb_build_array(jsonb_build_object('p', i, 'was', 'eskalation entiere (octets)', 'ms', round((extract(epoch from clock_timestamp() - t) * 1000)::numeric), 'n', k));
    t := clock_timestamp(); select jsonb_array_length(public.netz_motor_dossiers()) into k; erg := erg || jsonb_build_array(jsonb_build_object('p', i, 'was', 'netz_motor_dossiers', 'ms', round((extract(epoch from clock_timestamp() - t) * 1000)::numeric), 'n', k));
    t := clock_timestamp(); select octet_length(public.netz_geld_stufe1_verlauf(null)::text) into k; erg := erg || jsonb_build_array(jsonb_build_object('p', i, 'was', 'netz_geld_stufe1_verlauf', 'ms', round((extract(epoch from clock_timestamp() - t) * 1000)::numeric), 'n', k));
    t := clock_timestamp(); select count(public.netz_motor_traeger(f.id, g::date)) into k from public.tagesbericht_funktionen f, generate_series(current_date - 30, current_date, interval '1 day') g;
    erg := erg || jsonb_build_array(jsonb_build_object('p', i, 'was', 'porteurs (fonction x jour)', 'ms', round((extract(epoch from clock_timestamp() - t) * 1000)::numeric), 'n', k));
    t := clock_timestamp();
    select count(*) + count(public.netz_motor_schutz(z.a, z.n, z.s)) * 0 into k from (
      select ablauf_id a, nr n, quelle s from public.tagesbericht_netz_vorschlaege where erstellt_am > now() - interval '30 days'
      union select ablauf_id, nr, signal from public.netz_motor_vorgaenge where eroeffnet_am > now() - interval '30 days' or stand = 'offen'
      union select ablauf_id, nr, signal from public.netz_motor_aktionen where erstellt_am > now() - interval '30 days' or zustand in ('vorgeschlagen', 'wartet')) z;
    erg := erg || jsonb_build_array(jsonb_build_object('p', i, 'was', 'verdicts de protection', 'ms', round((extract(epoch from clock_timestamp() - t) * 1000)::numeric), 'n', k));
    t := clock_timestamp(); select count(public.netz_motor_schutz_element('signal', x.signal)) into k from (select distinct signal from public.netz_motor_vorgaenge where signal is not null and (eroeffnet_am > now() - interval '30 days' or stand = 'offen')) x;
    erg := erg || jsonb_build_array(jsonb_build_object('p', i, 'was', 'verdicts par signal', 'ms', round((extract(epoch from clock_timestamp() - t) * 1000)::numeric), 'n', k));
  end loop;

  raise exception 'R2ERG %', erg::text;
end $m$;
