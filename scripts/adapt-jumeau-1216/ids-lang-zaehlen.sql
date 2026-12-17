-- =============================================================================
-- C8 (17.12.2026, revu lot 5b) — LECTURE SEULE, agrégats seulement : sur la LISTE EXPLICITE de 20261217200800 et SEULEMENT là,
-- combien de lignes portent un des 8 ids longs (« lang ») ou leur id moteur (« kurz »). À lancer en prod / staging AVANT et
-- APRÈS 200800. Un seul SELECT ; égalités seulement (aucune regex sur ::text) ; aucune autre table lue (ni sicherung*, ni
-- journaux, ni app_state*, ni la paie).
-- Usage : psql "$DB" -f scripts/adapt-jumeau-1216/ids-lang-zaehlen.sql
-- =============================================================================
with paare(lang, kurz) as (
  select * from unnest(array['d1_abwesenheit_urlaub_aenderung_entscheiden', 'd1_einsatzsteuerung_planungsregeln_einstellen', 'd1_einsatzsteuerung_schicht_detail_pflegen', 'd1_einsatzsteuerung_woche_planen_und_senden', 'd1_koordination_aufgabe_zuweisen_und_pruefen', 'd1_koordination_bericht_lesen_und_bearbeiten', 'kraftstoff_ablauf_leitstand_belegverfolgung', 'material_ablauf_uebergabe_nachsorge_chefin'],
                       array['d1_abwesenheit_urlaub_aenderung_f86ff231', 'd1_einsatzsteuerung_planungsreg_2de93a8b', 'd1_einsatzsteuerung_schicht_det_2bb8ee2c', 'd1_einsatzsteuerung_woche_plane_d2f5de71', 'd1_koordination_aufgabe_zuweise_14d384e5', 'd1_koordination_bericht_lesen_u_7f6f9654', 'kraftstoff_ablauf_leitstand_bel_a2319517', 'material_ablauf_uebergabe_nachs_edc9ab74'])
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
