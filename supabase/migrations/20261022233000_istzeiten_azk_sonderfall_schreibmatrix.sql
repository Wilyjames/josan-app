-- ============================================================
--  ISTZEITEN (22.10.2026) — DEUX MAGASINS DU LOHN ENTRENT A LA MATRICE.
--
--  Ordres de Wilfrid du 22.10 : « on bezahlt tjr 8 stunden » (15 h 05, le
--  plancher avec ses Sonderfaelle motives) et le reglage manuel de l'AZK par
--  le Lohnmanager (23 h, ligne de correction motivee, pli unique). Le code
--  porte les deux portes depuis 5e1e25bc6 (volet 4,
--  modules/lohn/sonderfall.js) et 8b8ae15bf (ordre 1, modules/lohn/azk.js),
--  chacune sous `torWache("lohn")`.
--
--  La matrice cote serveur (BUGS-947-001, app_state_schreibmatrix) doit dire
--  la meme chose : sans ces lignes, la porte REST refuserait au Lohnbuero
--  d'ecrire ce que ses ecrans lui donnent, et le banc l15 (josan-v2-001,
--  clause 6 « le semis ne peut pas deriver du code ») le compte comme une
--  derive. Le domaine `lohn` existe deja avec son standard (roles.js) :
--  aucune ligne de app_state_bereich_standard ne change.
--
--  ECRITE, JAMAIS APPLIQUEE PAR CETTE LIGNE (§9) : la pose appartient a la
--  coordination.
-- ============================================================
insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:azkkorrektur', 'lohn'),
  ('state:lohnsonderfall', 'lohn')
on conflict (grundschluessel, bereich) do nothing;
