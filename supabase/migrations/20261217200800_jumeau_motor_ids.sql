-- =============================================================================
-- 20261217200800 · REPRISE 17.12.2026 (C8) — les 8 ids d'Ablauf de plus de 40 caractères, EN PROD : 20261216400000 y est
-- appliquée depuis le 17.12 ~01h (jumeau_katalog_1216 : 58 lignes sur ces 8 ids) et concept:jumeau_ablaeufe_1216 y est AN.
-- Le client (katalogTor, C8 lot 4) lit désormais l'id MOTEUR (src/lib/zwilling/motorId1217.js : 31 caractères + « _ » +
-- FNV-1a, 40 caractères) ; cette migration fait passer les données serveur au même id, pour que client et serveur concordent.
--
-- Ce qu'elle réécrit : dans chaque colonne text / varchar / jsonb / text[] des tables de public, chaque occurrence EXACTE d'un des
-- 8 ids (bornée par un caractère hors [a-z0-9_] : « id », « id#3 », « funktion_folge:id:… », « ablauf_fristgerecht:id ») —
-- jumeau_katalog_1216.ablauf_id, signale_v2_plan.ablauf (3 lignes), et toute autre table qui en porterait (réglages, ancres,
-- Fristen, Stufen, moteur…). Seules les lignes qui contiennent un id long sont touchées.
-- Ce qu'elle laisse : la paie (lohn*, jamais lue) ; les journaux (*_verlauf, *_journal, *_spur, *_anpassung, *_log, *_audit :
-- la trace d'hier reste telle quelle) ; app_state (l'état client : à compter, lecture seule, scripts/adapt-jumeau-1216/ids-lang-zaehlen.sql).
-- Une table qui refuse elle-même la réécriture (déclencheur ou contrainte : ex. netz_schutz_klassen, « Art und Element sind
-- unveränderlich ») est laissée telle quelle, avec une notice ; ids-lang-zaehlen.sql la compte (à revoir à la main).
-- Idempotente : rejouée, aucune ligne réécrivable ne contient plus d'id long → rien. Aucun DELETE, aucun schéma changé.
-- Inverse : supabase/rollback/20261217200800_jumeau_motor_ids_inverse.sql (rend les ids longs ; une colonne bornée à 40 garde l'id
-- moteur, signalé).
-- =============================================================================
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
  select string_agg(lang, '|' order by lang) into v_alt from c8_motor_paare;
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
        '(^|[^a-z0-9_])' || p.lang || '([^a-z0-9_]|$)', '\1' || p.kurz || '\2', 'g');
    end loop;
    begin
      execute format('update public.%I set %I = (%s)::%s where %I::text ~ %L', r.t, r.k, v_ausdruck, v_typ, r.k,
        '(^|[^a-z0-9_])(' || v_alt || ')([^a-z0-9_]|$)');
      get diagnostics n = row_count;
    exception when others then
      -- la table refuse elle-même la réécriture (ex. netz_schutz_klassen : « Art und Element sind unveränderlich ») :
      -- rien n'y change, c'est dit tout haut, et ids-lang-zaehlen.sql la compte.
      n := 0;
      raise notice 'C8 200800 : %.% laissée telle quelle (% %), à revoir à la main', r.t, r.k, sqlstate, sqlerrm;
    end;
    if n > 0 then raise notice 'C8 200800 : %.% — % ligne(s)', r.t, r.k, n; v_summe := v_summe + n; end if;
  end loop;
  raise notice 'C8 200800 : % ligne(s) en tout', v_summe;
end $m$;
