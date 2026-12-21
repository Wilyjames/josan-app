-- =============================================================================
-- C8 (17.12.2026, revu lot 5b) — LECTURE SEULE, agrégats seulement : sur la LISTE EXPLICITE de 20261217200800 et SEULEMENT là,
-- combien de lignes portent un des 18 ids longs (pose 1217-d) (« lang ») ou leur id moteur (« kurz »). À lancer en prod / staging AVANT et
-- APRÈS 200800. Un seul SELECT ; égalités seulement (aucune regex sur ::text) ; aucune autre table lue (ni sicherung*, ni
-- journaux, ni app_state*, ni la paie).
-- Usage : psql "$DB" -f scripts/adapt-jumeau-1216/ids-lang-zaehlen.sql
-- =============================================================================
with paare(lang, kurz) as (
  select * from unnest(array['d1_abwesenheit_urlaub_aenderung_entscheiden', 'd1_einsatzsteuerung_planungsregeln_einstellen', 'd1_einsatzsteuerung_schicht_detail_pflegen', 'd1_einsatzsteuerung_woche_planen_und_senden', 'd1_koordination_aufgabe_zuweisen_und_pruefen', 'd1_koordination_bericht_lesen_und_bearbeiten', 'd2_tagesbericht_netz_eskalation_einstellen', 'd2_tagesbericht_netz_vorschlag_entscheiden', 'd4_notifications_glocke_dispo_bearbeiten__2', 'd4_notifications_schicht_avis_entscheiden', 'd5_zwilling_regler_ausfall_vertretung_regeln', 'd5_zwilling_regler_ereignis_start_anzeige', 'd5_zwilling_regler_fg_szenario_uebernehmen', 'd5_zwilling_regler_plan_gesendet_nachziehen', 'kraftstoff_ablauf_leitstand_belegverfolgung', 'material_ablauf_uebergabe_nachsorge_chefin', 'projekte_ablauf_nachtrag_nachweis_terrain', 'projekte_ablauf_projekt_doku_unterschrift'],
                       array['d1_abwesenheit_urlaub_aenderung_f86ff231', 'd1_einsatzsteuerung_planungsreg_2de93a8b', 'd1_einsatzsteuerung_schicht_det_2bb8ee2c', 'd1_einsatzsteuerung_woche_plane_d2f5de71', 'd1_koordination_aufgabe_zuweise_14d384e5', 'd1_koordination_bericht_lesen_u_7f6f9654', 'd2_tagesbericht_netz_eskalation_b8b6ea51', 'd2_tagesbericht_netz_vorschlag_bd98528a', 'd4_notifications_glocke_dispo_b_7437cf9c', 'd4_notifications_schicht_avis_e_367f5b0a', 'd5_zwilling_regler_ausfall_vert_f48d9bdd', 'd5_zwilling_regler_ereignis_sta_8defdf01', 'd5_zwilling_regler_fg_szenario_4e4cffb8', 'd5_zwilling_regler_plan_gesende_aad6ffb1', 'kraftstoff_ablauf_leitstand_bel_a2319517', 'material_ablauf_uebergabe_nachs_edc9ab74', 'projekte_ablauf_nachtrag_nachwe_e6772dc7', 'projekte_ablauf_projekt_doku_un_32c03a39'])
), formen as (
  select 'lang' as form, lang as id from paare union all select 'kurz', kurz from paare
), schritte as (
  select f.form, f.id, f.id || '#' || g as element from formen f cross join generate_series(1, 40) g
)
select 'jumeau_katalog_1216' as tabelle, 'ablauf_id' as spalte,
       count(*) filter (where f.form = 'lang') as lang, count(*) filter (where f.form = 'kurz') as kurz
  from public.jumeau_katalog_1216 k join formen f on k.ablauf_id = f.id
union all
select 'signale_v2_plan', 'ablauf',
       count(*) filter (where x.form = 'lang'), count(*) filter (where x.form = 'kurz')
  from public.signale_v2_plan s
  join (select form, id as element from formen union all select form, element from schritte) x on s.ablauf = x.element
union all
select 'netz_motor_stufen', 'element',
       count(*) filter (where x.form = 'lang'), count(*) filter (where x.form = 'kurz')
  from public.netz_motor_stufen m
  join (select form, 'ablauf' as art, id as element from formen union all select form, 'schritt', element from schritte) x
    on m.art = x.art and m.element = x.element;
