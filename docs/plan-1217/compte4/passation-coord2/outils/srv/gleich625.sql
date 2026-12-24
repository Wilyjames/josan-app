begin read only;
do $p$
declare
  r record; t0 timestamptz; v text; aus text := ''; n int; ms int;
begin
  -- ① die Schutz-Urteile aller bekannten Themen : ein Fingerabdruck
  t0 := clock_timestamp();
  select count(*), md5(string_agg(coalesce(public.netz_motor_schutz(a, nr, s), '-'), '|' order by a, nr, s)) into n, v
    from (select distinct ablauf_id a, nr, signal s from public.netz_motor_vorgaenge union select distinct ablauf_id, nr, signal from public.netz_motor_aktionen) x;
  aus := aus || 'schutz ' || n || ' ' || left(coalesce(v, '-'), 12) || ' ' || (extract(epoch from clock_timestamp() - t0) * 1000)::int || 'ms';
  -- ② Stufen des Autopiloten
  select md5(string_agg(coalesce(public.autopilot_bereich(b), '-') || coalesce(public.autopilot_stufe(b)::text, '-') || coalesce(public.zwilling_selbst_wert(b)::text, '-'), '|' order by b)) into v
    from unnest(array['planung','ln','abwesenheit','fuhrpark','unterkunft','material','lohn','projekt','projekte','personal','stammdaten','kommunikation','kraftstoff','geld','aufgaben','qm','dokumente','fahrgemeinschaft']) b;
  aus := aus || ' ; stufen ' || left(coalesce(v, '-'), 12) || ' ; stempel ' || left(md5(public.abwesenheit_stempel_1222()::text), 12) || ' ; wort ' || public.perf_netz_wort_memo_1221_an()::text;
  -- ③ je Profil ein aktives Konto : Dossiers und Platz der letzten Lesung
  for r in select distinct on (role::text) id, role::text rolle from public.profiles where coalesce(aktiv, false) and role::text <> 'mitarbeiter' order by role::text, id loop
    perform set_config('request.jwt.claims', json_build_object('sub', r.id, 'role', 'authenticated')::text, true);
    begin
      t0 := clock_timestamp();
      select md5(coalesce((select jsonb_agg(to_jsonb(d) order by to_jsonb(d)::text)::text from public.netz_dossier_profil_lesen(null) d), '-')) into v;
      ms := (extract(epoch from clock_timestamp() - t0) * 1000)::int;
    exception when others then v := 'F ' || sqlstate; ms := -1; end;
    aus := aus || E'\n' || r.rolle || ' dossiers ' || left(v, 12) || ' ' || ms || 'ms';
    t0 := clock_timestamp();
    v := public.planspiel_fassung_platz();
    aus := aus || ' ; platz ' || left(md5(coalesce(v, '-')), 12) || ' ' || (extract(epoch from clock_timestamp() - t0) * 1000)::int || 'ms';
  end loop;
  raise exception 'ERG %', aus;
end $p$;
rollback;
