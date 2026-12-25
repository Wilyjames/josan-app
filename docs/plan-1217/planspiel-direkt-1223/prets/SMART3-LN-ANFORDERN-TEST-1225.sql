-- ZWILLING-SMART-3, 25.12.2026 : « LN ANFORDERN » UND « PLANUNGSFALL ERLEDIGEN » ALLEIN, BEWEIS AM TEST-PROJEKT (niemals in Produktion).
-- Voraussetzung : 20261224018000, dann 20261224018100 gesetzt. Erfundene Aufträge, erfundene Baustelle, kein Name, kein Konto genannt (es wird ein Büro-Profil des Projekts genommen).
-- JEDER BLOCK MACHT SICH SELBST RÜCKGÄNGIG : er endet mit « raise exception », die Meldung IST das Ergebnis (SQLSTATE P0001, « BEWEIS … »). Nichts bleibt stehen :
-- keine Schalter, keine Aufträge, keine Glocke. Block für Block ausführen. Gut : überall « ja ». Ein « NEIN » oder ein anderer Fehler : Schlüssel nicht anschalten.

-- ① Die Liste des Servers, die Rechte.
do $b$
declare l text[] := public.zwilling_fund_neu_gesten();
begin
  raise exception 'BEWEIS 1 · zwei Schritte: % · Gast darf nicht: % · die Liste ist nicht aus der App lesbar: %',
    case when l = array['ln.ln.anfordern.lnAnfordern', 'pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen'] then 'ja' else 'NEIN' end,
    case when not has_function_privilege('anon', 'public.zwilling_auftrag_hebung_halt(uuid, text)', 'execute') then 'ja' else 'NEIN' end,
    case when not has_function_privilege('authenticated', 'public.zwilling_fund_neu_gesten()', 'execute') then 'ja' else 'NEIN' end;
end $b$;

-- ② Der Einspruch : angekündigt, ein Druck, der Auftrag geht auch nach der Frist nicht mehr los. Daneben einer ohne Einspruch : der wird fällig.
do $b$
declare ich uuid := (select id from public.profiles where drole in ('chefin', 'master') and coalesce(aktiv, true) order by drole limit 1); a uuid; b uuid; l jsonb; n int; r text := '';
begin
  if ich is null then raise exception 'BEWEIS 2 · NEIN: kein Büro-Profil in diesem Projekt'; end if;
  update public.app_config set value = value || '{"concept:vernetzung_1217":"an","vernetzung:ausfuehrer_1217":"an","zwilling:regler_1213":"an"}'::jsonb where key = 'read_from';
  insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, stufe, status, einspruch_bis, entwurf) values ('beweis-1225-a', 'ln.ln.anfordern.lnAnfordern', 'D2.ln.anfordern', 'ln.lnAnfordern', 4, 'einspruch_frist', now() + interval '24 hours', '{"key":"beweis_1225_0","titel":"Beispielhausen Bf","von":"2026-12-14","bis":"2026-12-18","empfaenger":"0"}') returning id into a;
  insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, stufe, status, einspruch_bis, entwurf) values ('beweis-1225-b', 'ln.ln.anfordern.lnAnfordern', 'D2.ln.anfordern', 'ln.lnAnfordern', 4, 'einspruch_frist', now() + interval '24 hours', '{"key":"beweis_1225_1","titel":"Musterdorf Bf","von":"2026-12-14","bis":"2026-12-18","empfaenger":"0"}') returning id into b;
  perform set_config('request.jwt.claims', json_build_object('sub', ich, 'role', 'authenticated')::text, true); set local role authenticated;
  l := public.zwilling_auftraege_lesen(array['einspruch_frist']);
  select count(*) into n from jsonb_array_elements(l) x where (x ->> 'id')::uuid in (a, b) and x ->> 'einspruch_bis' is not null and x -> 'entwurf' ->> 'titel' is not null;
  r := r || ' · beide angekündigt, mit Baustelle und Frist: ' || case when n = 2 then 'ja' else 'NEIN' end;
  perform public.zwilling_auftrag_nein(a, null);
  l := public.zwilling_auftraege_lesen(array['einspruch_frist']);
  select count(*) into n from jsonb_array_elements(l) x where (x ->> 'id')::uuid = a;
  r := r || ' · nach dem Einspruch neu gelesen, wartet nicht mehr: ' || case when n = 0 then 'ja' else 'NEIN' end;
  reset role;
  update public.zwilling_auftraege set einspruch_bis = now() - interval '1 minute' where id in (a, b);
  perform public.vernetzung_tick();
  r := r || ' · Frist vorbei, der mit Einspruch bleibt liegen: ' || case when (select status from public.zwilling_auftraege where id = a) = 'einspruch' then 'ja' else 'NEIN' end
         || ' · der andere wird fällig: ' || case when (select status from public.zwilling_auftraege where id = b) = 'faellig' then 'ja' else 'NEIN' end;
  raise exception 'BEWEIS 2%', r;
end $b$;

-- ③ Der Grund ist weg (Nachweis da, oder jemand hat selbst gefragt) : erst notiert, nach 24 Stunden mit Begründung zurückgezogen. Beide Schritte.
do $b$
declare ich uuid := (select id from public.profiles where drole in ('chefin', 'master') and coalesce(aktiv, true) order by drole limit 1); a uuid; g text; x public.zwilling_auftraege; r text := '';
begin
  if ich is null then raise exception 'BEWEIS 3 · NEIN: kein Büro-Profil in diesem Projekt'; end if;
  update public.app_config set value = value || '{"concept:vernetzung_1217":"an","vernetzung:ausfuehrer_1217":"an","zwilling:regler_1213":"an"}'::jsonb where key = 'read_from';
  perform set_config('request.jwt.claims', json_build_object('sub', ich, 'role', 'authenticated')::text, true);
  foreach g in array array['ln.ln.anfordern.lnAnfordern', 'pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen'] loop
    insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status) values ('beweis-1225-' || g, g, 'D2.ln.anfordern', 4, 'faellig') returning id into a;
    set local role authenticated; perform public.zwilling_auftrag_hebung_halt(a, 'fakt_weg'); reset role;
    select * into x from public.zwilling_auftraege where id = a;
    r := r || ' · ' || g || ' notiert: ' || case when x.status = 'faellig' and x.ergebnis ? 'fakt_fehlt_seit' then 'ja' else 'NEIN' end;
    update public.zwilling_auftraege set ergebnis = jsonb_build_object('fakt_fehlt_seit', now() - interval '25 hours') where id = a;
    set local role authenticated; perform public.zwilling_auftrag_hebung_halt(a, 'fakt_weg'); reset role;
    select * into x from public.zwilling_auftraege where id = a;
    r := r || ', nach einem Tag zurückgezogen: ' || case when x.status = 'verworfen' and x.grund like 'Automatisch zurückgezogen%' then 'ja' else 'NEIN' end;
  end loop;
  raise exception 'BEWEIS 3%', r;
end $b$;

-- ④ Ein Gerät hat den Auftrag genommen und schweigt : solange es ihn hält, wird nichts notiert ; danach « unklar », eine Person schaut nach. Nie « nichts wurde geschrieben ».
do $b$
declare ich uuid := (select id from public.profiles where drole in ('chefin', 'master') and coalesce(aktiv, true) order by drole limit 1); a uuid; x public.zwilling_auftraege; r text := '';
begin
  if ich is null then raise exception 'BEWEIS 4 · NEIN: kein Büro-Profil in diesem Projekt'; end if;
  update public.app_config set value = value || '{"concept:vernetzung_1217":"an","vernetzung:ausfuehrer_1217":"an","zwilling:regler_1213":"an"}'::jsonb where key = 'read_from';
  perform set_config('request.jwt.claims', json_build_object('sub', ich, 'role', 'authenticated')::text, true);
  insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, reserviert_mal, reserviert_marke, reserviert_bis) values ('beweis-1225-u', 'ln.ln.anfordern.lnAnfordern', 'D2.ln.anfordern', 4, 'faellig', 1, gen_random_uuid(), now() + interval '10 minutes') returning id into a;
  set local role authenticated; perform public.zwilling_auftrag_hebung_halt(a, 'fakt_weg'); reset role;
  select * into x from public.zwilling_auftraege where id = a;
  r := r || ' · noch gehalten, nichts notiert: ' || case when x.status = 'faellig' and not coalesce(x.ergebnis, '{}'::jsonb) ? 'fakt_fehlt_seit' then 'ja' else 'NEIN' end;
  update public.zwilling_auftraege set reserviert_bis = now() - interval '1 minute' where id = a;
  set local role authenticated; perform public.zwilling_auftrag_hebung_halt(a, 'fakt_weg');
  r := r || ' · losgelassen, eine Person sieht ihn unter « unklar »: ' || case when public.zwilling_auftrag_unklar_lesen()::text like '%' || a::text || '%' then 'ja' else 'NEIN' end; reset role;
  select * into x from public.zwilling_auftraege where id = a;
  r := r || ' · Stand « unklar »: ' || case when x.status = 'fehler' and x.ergebnis ->> 'fehler' = 'unklar' then 'ja' else 'NEIN' end;
  raise exception 'BEWEIS 4%', r;
end $b$;

-- ⑤ Was nicht geht : ein Mitarbeiter, ein anderer Schritt, « plafond_aus » auf diesen Schritt.
do $b$
declare ich uuid := (select id from public.profiles where drole in ('chefin', 'master') and coalesce(aktiv, true) order by drole limit 1); ma uuid := (select id from public.profiles where role = 'mitarbeiter' and coalesce(aktiv, true) limit 1); a uuid; b uuid; r text := '';
begin
  if ich is null then raise exception 'BEWEIS 5 · NEIN: kein Büro-Profil in diesem Projekt'; end if;
  update public.app_config set value = value || '{"concept:vernetzung_1217":"an","vernetzung:ausfuehrer_1217":"an","zwilling:regler_1213":"an"}'::jsonb where key = 'read_from';
  insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status) values ('beweis-1225-r1', 'ln.ln.anfordern.lnAnfordern', 'D2.ln.anfordern', 4, 'faellig') returning id into a;
  insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status) values ('beweis-1225-r2', 'nk.schliessen', 'D2.ln.anfordern', 4, 'faellig') returning id into b;
  perform set_config('request.jwt.claims', json_build_object('sub', ich, 'role', 'authenticated')::text, true); set local role authenticated;
  begin perform public.zwilling_auftrag_hebung_halt(b, 'fakt_weg'); r := r || ' · anderer Schritt abgelehnt: NEIN'; exception when sqlstate '22023' then r := r || ' · anderer Schritt abgelehnt: ja'; end;
  begin perform public.zwilling_auftrag_hebung_halt(a, 'plafond_aus'); r := r || ' · plafond_aus abgelehnt: NEIN'; exception when sqlstate '22023' then r := r || ' · plafond_aus abgelehnt: ja'; end;
  if ma is null then r := r || ' · Mitarbeiter: kein Profil da, nicht geprüft';
  else
    perform set_config('request.jwt.claims', json_build_object('sub', ma, 'role', 'authenticated')::text, true);
    begin perform public.zwilling_auftrag_hebung_halt(a, 'fakt_weg'); r := r || ' · Mitarbeiter abgelehnt: NEIN'; exception when insufficient_privilege then r := r || ' · Mitarbeiter abgelehnt: ja'; end;
    begin r := r || ' · Mitarbeiter liest keine Aufträge: ' || case when coalesce(public.zwilling_auftraege_lesen(array['einspruch_frist'])::text, '') like '%"id"%' then 'NEIN' else 'ja' end; exception   -- fix:403_rest_1218 : leere Liste statt Absage
      when insufficient_privilege then r := r || ' · Mitarbeiter liest keine Aufträge: ja'; end;
  end if;
  raise exception 'BEWEIS 5%', r;
end $b$;

-- ⑥ Danach : nichts ist geblieben (0), und der Schalter steht wie vorher.
select count(*) as geblieben from public.zwilling_auftraege where schluessel like 'beweis-1225-%';
select coalesce(value ->> 'vernetzung:ln_anfordern_1225', '(nicht gesetzt)') as ln_anfordern, coalesce(value ->> 'vernetzung:konflikt_weg_1225', '(nicht gesetzt)') as konflikt_weg, coalesce(value ->> 'zwilling:angekuendigt_1225', '(nicht gesetzt)') as angekuendigt from public.app_config where key = 'read_from';
