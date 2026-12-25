-- ZWILLING-SMART-3 : retire tout ce que SMART3-TESTDATEN-ERSATZ-1225.sql a posé (et ce que l'app a inscrit dans ces deux Baustellen). Rejouable. TEST seulement.
begin;
do $probe$
declare
  v_master uuid; v_lese jsonb; v_r jsonb; v_rest jsonb; w record;
begin
  delete from public.zwilling_auftraege where schluessel like 'smart3-probe:%';   -- les verdicts partent avec (cascade)
  select id into v_master from public.profiles where drole = 'master' and coalesce(role, '') <> 'mitarbeiter' and coalesce(aktiv, true) limit 1;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', v_master, 'role', 'authenticated')::text, true);
  for w in select distinct pw.tag from public.plan_wochen pw join public.plan_bloecke b on b.woche_id = pw.id join public.schichten s on s.block_id = b.id where s.roh ->> 13 like 'smart3-%' and pw.deleted_at is null loop
    v_lese := public.plan_woche_lesen(w.tag);
    select coalesce(jsonb_agg(k.b order by k.i), '[]'::jsonb) into v_rest from jsonb_array_elements(v_lese #> '{woche,blocks}') with ordinality k (b, i)
     where not exists (select 1 from jsonb_array_elements(k.b -> 'd') d where d ->> 13 like 'smart3-%');
    v_r := public.plan_woche_schreiben(w.tag, jsonb_set(v_lese -> 'woche', '{blocks}', v_rest), v_lese -> 'gelesen');
    if coalesce((v_r ->> 'ok')::boolean, false) is not true then raise exception 'Plan nicht geschrieben : %', coalesce(v_r ->> 'code', v_r::text); end if;
  end loop;
  perform set_config('request.jwt.claims', '', true);
  -- les Nachweise par paquets de quinze : le miroir refuse d'en retirer plus de vingt d'un coup
  loop
    update public.app_state set version = version + 1, value = jsonb_set(value::jsonb, '{maDokumente}', (select coalesce(jsonb_agg(m order by i), '[]'::jsonb)
        from (select m, i, coalesce(m ->> 'id', '') like 'smart3-%' probe, count(*) filter (where coalesce(m ->> 'id', '') like 'smart3-%') over (order by i) nr from jsonb_array_elements(value::jsonb -> 'maDokumente') with ordinality x (m, i)) y where not probe or nr > 15))::text
     where key = 'state:verwaltung' and exists (select 1 from jsonb_array_elements(value::jsonb -> 'maDokumente') d where d ->> 'id' like 'smart3-%');
    exit when not found;
  end loop;
  update public.app_state set version = version + 1, value = jsonb_set(value::jsonb, '{mitarbeiter}', (select coalesce(jsonb_agg(m order by i), '[]'::jsonb) from jsonb_array_elements(value::jsonb -> 'mitarbeiter') with ordinality x (m, i) where coalesce(m ->> 'id', '') not like 'smart3-%'))::text
   where key = 'app:stammdaten' and value like '%smart3-%';
  update public.app_state set version = version + 1, value = (value::jsonb || jsonb_build_object(
      'dokumentTypen', (select coalesce(jsonb_agg(m order by i), '[]'::jsonb) from jsonb_array_elements(value::jsonb -> 'dokumentTypen') with ordinality x (m, i) where coalesce(m ->> 'id', '') not like 'smart3-%'),
      'maFunktionen', (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(value::jsonb -> 'maFunktionen') x (k, v) where k not like 'smart3-%')))::text
   where key = 'state:verwaltung' and value like '%smart3-%';
  update public.app_state set version = version + 1, value = (select coalesce(jsonb_agg(m order by i), '[]'::jsonb) from jsonb_array_elements(value::jsonb) with ordinality x (m, i) where coalesce(m ->> 'id', '') not like 'smart3-%')::text
   where key = 'state:antraege' and value like '%smart3-%';
  -- les copies du miroir dans les tables
  delete from public.ma_dokumente where source_key like 'smart3-dok-%';
  delete from public.dokument_typen where source_key = 'smart3-typ';
  delete from public.mitarbeiter where source_key like 'smart3-%' or source_key like 'ma:smart3-%';
end
$probe$;
commit;
select (select count(*) from public.zwilling_auftraege where schluessel like 'smart3-probe:%') as auftraege, (select count(*) from public.schichten where roh ->> 13 like 'smart3-%') as schichten,
       (select count(*) from public.app_state where key in ('app:stammdaten', 'state:verwaltung', 'state:antraege') and value like '%smart3-%') as reste,
       (select count(*) from public.mitarbeiter where source_key like '%smart3-%') + (select count(*) from public.ma_dokumente where source_key like 'smart3-%') + (select count(*) from public.dokument_typen where source_key like 'smart3-%') as tabellen;
