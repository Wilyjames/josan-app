-- ============================================================
--  TRAIN 4 (18.10.2026) — LNB ENTRE AU STANDARD DU DOMAINE SAKRA.
--
--  Decision de Wilfrid, 18.10.2026 : « AJOUTE lnb au domaine sakra
--  (le canal Sakra est son metier ecrit) ». Le code la porte depuis
--  cb176afcb (roles.js, SCHREIB_BEREICHE.sakra.standard : master, chefin,
--  teamleiter, einsatzleiter, lnb), et l'ecran du LN-Management tient le
--  segment « Sakra-Kanal » (LnManagementView.jsx, ancre lnb-sakra-kanal).
--
--  La matrice cote serveur (BUGS-947-001, app_state_bereich_standard) doit
--  dire la meme chose : sans cette ligne, la porte REST refuse au
--  LN-Management d'ecrire le canal que l'ecran lui donne, et le banc l15
--  (josan-v2-001, clause 6 « le semis ne peut pas deriver du code ») le
--  compte comme une derive.
-- ============================================================
insert into public.app_state_bereich_standard (bereich, drole)
values ('sakra', 'lnb')
on conflict (bereich, drole) do nothing;

-- ============================================================
--  ET LE TROISIEME DOMAINE DES NICHTKONFORMITAETEN (train 4, meme nuit).
--
--  Wilfrid, 18.10.2026 : « instruis les quatre cas GOOD ACTOR … » puis la
--  decision de famille — les Massnahmen (Sofortmassnahme, Massnahme avec
--  responsable et delai, correction faite) reviennent AUSSI a l'Einsatzleiter
--  « sous le controle du Qualitaetsmanager » (Q4 du 07.10, mot pour mot),
--  tandis que l'evaluation reste a nichtkonformitaet et la cloture a la
--  direction. Le code le porte (roles.js nichtkonformitaet_massnahme +
--  lib/audit/nichtkonformitaeten.js, torWache je) ; la matrice serveur doit
--  dire la meme chose : la cle state:nichtkonformitaeten s'ecrit par
--  l'UNION de ses domaines, et le nouveau domaine a son standard.
-- ============================================================
insert into public.app_state_schreibmatrix (grundschluessel, bereich)
values ('state:nichtkonformitaeten', 'nichtkonformitaet_massnahme')
on conflict (grundschluessel, bereich) do nothing;

insert into public.app_state_bereich_standard (bereich, drole) values
  ('nichtkonformitaet_massnahme', 'master'),
  ('nichtkonformitaet_massnahme', 'chefin'),
  ('nichtkonformitaet_massnahme', 'teamleiter'),
  ('nichtkonformitaet_massnahme', 'qm'),
  ('nichtkonformitaet_massnahme', 'einsatzleiter')
on conflict (bereich, drole) do nothing;
