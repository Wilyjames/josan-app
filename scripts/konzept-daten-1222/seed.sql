-- C2 22.12 · banc de l'app montée (planspiel:konzept_auftrag_daten_1222) — DONNÉES INVENTÉES du monde R33 (aucune vraie base).
-- Le premier projet du monde qui a des chantiers reçoit une Art et une priorité ; les autres restent « nicht hinterlegt ».
-- Deux Lose reçoivent un Stand ; les six autres restent « nicht hinterlegt ».
insert into public.projekt_auftrag (projekt_kv_id, auftragsart, vertragsprioritaet)
select p ->> 'id', 'fest', 1
  from public.app_state s, jsonb_array_elements(case when jsonb_typeof(s.value::jsonb) = 'array' then s.value::jsonb else '[]'::jsonb end) p
 where s.key = 'state:projekte' and jsonb_typeof(p -> 'baustellen') = 'array' and jsonb_array_length(p -> 'baustellen') > 0
 limit 1
on conflict do nothing;
insert into public.v2_los_stand (los, stand, nachweis) values
  ('L0', 'geliefert', 'Sechs Versuche nachgestellt (erfunden)'),
  ('L1', 'in_arbeit', null)
on conflict do nothing;
