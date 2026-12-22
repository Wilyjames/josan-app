-- C2 22.12 · banc de l'app montée (planspiel:konzept_auftrag_daten_1222) — DONNÉES INVENTÉES du monde R33 (aucune vraie base).
-- Le monde n'a aucun projet : deux projets inventés. Probe A est rattaché par son A-NUMMER seule (celle des Kästen de
-- « Karlsruhe Gbf » du monde), avec une Art et une priorité ; Probe B par le NOM de la Baustelle, sans rien (« nicht hinterlegt »).
insert into public.app_state (key, value, version) values ('state:projekte',
  '[{"id":"probe-a","titel":"Probe A (erfunden)","kunde":"Musterkunde","pnr":"P-900","anrs":["A-2270"],"baustellen":[]},{"id":"probe-b","titel":"Probe B (erfunden)","kunde":"Musterkunde","pnr":"P-901","anrs":[],"baustellen":["BÜ Wiesloch"]}]', 1)
on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1;
insert into public.projekt_auftrag (projekt_kv_id, auftragsart, vertragsprioritaet) values ('probe-a', 'fest', 1) on conflict do nothing;
insert into public.v2_los_stand (los, stand, nachweis) values
  ('L0', 'geliefert', 'Sechs Versuche nachgestellt (erfunden)'),
  ('L1', 'in_arbeit', null)
on conflict do nothing;
