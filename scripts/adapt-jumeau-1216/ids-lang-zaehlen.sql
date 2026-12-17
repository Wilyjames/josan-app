-- =============================================================================
-- C8 (17.12.2026) — LECTURE SEULE, agrégats seulement : combien de lignes, par table et colonne, portent un des 8 ids d'Ablauf
-- de plus de 40 caractères (« lang ») ou leur id moteur (« kurz », 20261217200800). À lancer en prod / staging AVANT et APRÈS
-- 200800. Aucune écriture (un seul SELECT) ; aucune valeur rendue, seulement des comptes ; la paie (lohn*) n'est pas lue.
-- Usage : psql "$DB" -f scripts/adapt-jumeau-1216/ids-lang-zaehlen.sql
-- =============================================================================
with spalten as (
  select c.table_name as t, c.column_name as k
    from information_schema.columns c
    join information_schema.tables tb on tb.table_schema = c.table_schema and tb.table_name = c.table_name and tb.table_type = 'BASE TABLE'
   where c.table_schema = 'public'
     and (c.data_type in ('text', 'character varying', 'jsonb') or (c.data_type = 'ARRAY' and c.udt_name in ('_text', '_varchar')))
     and c.table_name !~ '^lohn'
), zahlen as (
  select t, k,
    (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from public.%I where %I::text ~ %L', t, k,
      '(^|[^a-z0-9_])(d1_abwesenheit_urlaub_aenderung_entscheiden|d1_einsatzsteuerung_planungsregeln_einstellen|d1_einsatzsteuerung_schicht_detail_pflegen|d1_einsatzsteuerung_woche_planen_und_senden|d1_koordination_aufgabe_zuweisen_und_pruefen|d1_koordination_bericht_lesen_und_bearbeiten|kraftstoff_ablauf_leitstand_belegverfolgung|material_ablauf_uebergabe_nachsorge_chefin)([^a-z0-9_]|$)'), false, true, '')))[1]::text::bigint as lang,
    (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from public.%I where %I::text ~ %L', t, k,
      '(^|[^a-z0-9_])(d1_abwesenheit_urlaub_aenderung_f86ff231|d1_einsatzsteuerung_planungsreg_2de93a8b|d1_einsatzsteuerung_schicht_det_2bb8ee2c|d1_einsatzsteuerung_woche_plane_d2f5de71|d1_koordination_aufgabe_zuweise_14d384e5|d1_koordination_bericht_lesen_u_7f6f9654|kraftstoff_ablauf_leitstand_bel_a2319517|material_ablauf_uebergabe_nachs_edc9ab74)([^a-z0-9_]|$)'), false, true, '')))[1]::text::bigint as kurz
    from spalten
)
select t as tabelle, k as spalte, lang, kurz from zahlen where lang > 0 or kurz > 0 order by 1, 2;
