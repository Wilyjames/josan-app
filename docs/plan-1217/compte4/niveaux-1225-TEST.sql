-- ESSAI de 20261224018900_niveaux_chef_1225 (base de test ; puis production) : se joue avant et après, ne change rien.
-- Attendu AVANT : 89 | 32 | 0 · APRÈS : 3 | 28 | 95 à 96 (la Ersatzkette seulement si son Bereich donne moins de 3).
select (select count(*) from public.zwilling_autonomie where stufe = 2) as katalog_auf_2,
       (select count(*) from public.zwilling_ablauf_stufe where stufe = 2) as ablaeufe_auf_2,
       (select count(*) from public.zwilling_regler_verlauf where grund = 'Anordnung des Chefs, 25.12.2026 (20261224018900)') as gesetzt;
-- Attendu à tout moment : 0 (la paie jamais au-dessus de 3).
select count(*) as lohn_ueber_3 from public.zwilling_ablauf_stufe s join public.zwilling_ablauf_kette k using (ablauf_id) where k.paie and s.stufe > 3;
-- Attendu à tout moment : aus.
select value ->> 'autopilot:geld_1214' as geld_autopilot from public.app_config where key = 'read_from';
-- Attendu APRÈS : cinq lignes à 3.
select ablauf_id, stufe from public.zwilling_ablauf_stufe where ablauf_id in ('DL.lohn.kraftstoffAbzugEntscheiden', 'DL.lohn.fuhrparkAbzugEntscheiden', 'DL.lohn.vorschussAbziehen', 'DL.lohn.klaerungFall', 'DL.lohn.sammelFreigabe') order by 1;
