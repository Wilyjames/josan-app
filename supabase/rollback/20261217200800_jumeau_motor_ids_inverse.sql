-- INVERSE de 20261217200800 (C8) : chaque id moteur redevient l'id long du code, dans les mêmes colonnes (mêmes exclusions :
-- paie, journaux, app_state). Une colonne bornée à 40 caractères (contrainte) garde l'id moteur — signalé par une notice.
do $m$
declare
  r record;
  p record;
  v_alt text;
  v_ausdruck text;
  v_typ text;
  n bigint;
  v_summe bigint := 0;
begin
  create temp table if not exists c8_motor_paare (lang text primary key, kurz text not null unique) on commit drop;
  delete from c8_motor_paare;
  insert into c8_motor_paare (lang, kurz) values
    ('d1_abwesenheit_urlaub_aenderung_entscheiden', 'd1_abwesenheit_urlaub_aenderung_f86ff231'),
    ('d1_einsatzsteuerung_planungsregeln_einstellen', 'd1_einsatzsteuerung_planungsreg_2de93a8b'),
    ('d1_einsatzsteuerung_schicht_detail_pflegen', 'd1_einsatzsteuerung_schicht_det_2bb8ee2c'),
    ('d1_einsatzsteuerung_woche_planen_und_senden', 'd1_einsatzsteuerung_woche_plane_d2f5de71'),
    ('d1_koordination_aufgabe_zuweisen_und_pruefen', 'd1_koordination_aufgabe_zuweise_14d384e5'),
    ('d1_koordination_bericht_lesen_und_bearbeiten', 'd1_koordination_bericht_lesen_u_7f6f9654'),
    ('kraftstoff_ablauf_leitstand_belegverfolgung', 'kraftstoff_ablauf_leitstand_bel_a2319517'),
    ('material_ablauf_uebergabe_nachsorge_chefin', 'material_ablauf_uebergabe_nachs_edc9ab74');
  select string_agg(kurz, '|' order by kurz) into v_alt from c8_motor_paare;
  for r in
    select c.table_name as t, c.column_name as k, c.data_type as d, c.udt_name as u
      from information_schema.columns c
      join information_schema.tables tb on tb.table_schema = c.table_schema and tb.table_name = c.table_name and tb.table_type = 'BASE TABLE'
     where c.table_schema = 'public'
       and c.is_generated = 'NEVER' and c.is_updatable = 'YES'
       and (c.data_type in ('text', 'character varying', 'jsonb') or (c.data_type = 'ARRAY' and c.udt_name in ('_text', '_varchar')))
       and c.table_name !~ '^lohn'                                              -- paie : jamais lue, jamais touchée
       and c.table_name !~ '(_verlauf|_journal|_spur|_anpassung|_log|_audit)$'   -- journaux : la trace d'hier reste telle quelle
       and c.table_name not in ('app_state', 'app_state_history', 'c8_motor_paare')   -- l'état client : compté, pas réécrit
     order by 1, 2
  loop
    v_typ := case when r.d = 'jsonb' then 'jsonb' when r.d = 'ARRAY' then 'text[]' else 'text' end;
    v_ausdruck := format('%I::text', r.k);
    for p in select * from c8_motor_paare order by lang loop
      v_ausdruck := format('regexp_replace(%s, %L, %L, %L)', v_ausdruck,
        '(^|[^a-z0-9_])' || p.kurz || '([^a-z0-9_]|$)', '\1' || p.lang || '\2', 'g');
    end loop;
    begin
      execute format('update public.%I set %I = (%s)::%s where %I::text ~ %L', r.t, r.k, v_ausdruck, v_typ, r.k,
        '(^|[^a-z0-9_])(' || v_alt || ')([^a-z0-9_]|$)');
      get diagnostics n = row_count;
    exception when others then
      n := 0; raise notice 'C8 200800⁻¹ : %.% garde l''id moteur (% %)', r.t, r.k, sqlstate, sqlerrm;
    end;
    if n > 0 then raise notice 'C8 200800⁻¹ : %.% — % ligne(s)', r.t, r.k, n; v_summe := v_summe + n; end if;
  end loop;
  raise notice 'C8 200800⁻¹ : % ligne(s) en tout', v_summe;
end $m$;
