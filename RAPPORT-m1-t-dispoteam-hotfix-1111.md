# RAPPORT — m1/t-dispoteam-hotfix-1111 (M1.t-dispoteam) — « WAGON hotfix Team CSS » — 11.11.2026

Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30 ; train-ecrans-5 était encore au train 29).

## POINT D'ARRÊT (SAUVEGARDE §8 ordonnée par la relève de M1.chef-modules, 08:46Z) — ARRÊTÉ, RIEN DE CORRIGÉ ICI
- AUCUN fichier de l'app n'est modifié sur cette branche. Seul ajout : l'outil de captures ci-dessous + ce rapport.
- Fait : build local de la candidate, monde de banc PGlite, connexion Verwaltung, première capture bureau (1440, 1900) de Team.
- Constaté, pas encore corrigé : au bureau Team s'ouvre en Vollbild (rail en haut) ; l'onglet Aufgaben s'appelle `team.rail.aufg`
  (pas `aufgaben`) ; au téléphone (390) et à 820 le menu « Kommunikation » est derrière le burger (☰), l'outil ne l'ouvre pas encore.
- PROCHAINE ÉTAPE : (1) dans l'outil, TABS=aufg et ouverture du burger au téléphone ; capture AVANT des 7 onglets à 390 / 1440 / 1900 ;
  (2) point 1 : src/modules/dispoteam/komm/KommRubriken.jsx:158 — le bouton `btn sm pri` « Für meine Abteilung übernehmen » est frère
  de `<button className="row au-prow">` dans `.list.km-rubrik > div[data-anker^="team.aufgabe."]` ; aucune règle ne le place → le mettre
  dans la ligne (retrait de l'avatar), règle dans komm/kommRubriken.css ou kommRahmen.css (fichiers du module) ; lire D'ABORD le patch de
  M2.hotfix-team-css (bus 20261111T040656Z-M2_hotfix-team-css-M1_t-dispoteam-n2g0) et le rectificatif de A.u-styles-prep (…040123Z…ed8j) ;
  (3) points 2 (loupe/cloche/sortie blanc sur blanc), 3 (volet droit vide sur Aufgaben), 4 (« + Vollbild » collé au titre) ;
  (4) src/modules/todo/components/TeamAufgaben.jsx:52 : même bouton, déjà dans `.dt-anf-detail > .dt-anf-aktionen` — à VOIR à l'écran
  avant d'y toucher (attribué à cette fenêtre par M1 pour ce seul wagon) ; (5) banc rouge avant / vert après, bancs dispoteam + todo +
  gate-sweep, captures 390 et 1440 avant/après, RENDU à A « WAGON hotfix Team CSS », prio urgente.
- Toute règle dans src/styles.js ou src/styles/ (dont src/styles/team.js) → FAUTE à A.u-styles, jamais ici.

## Outil
`src/modules/dispoteam/__tests__/outils/team-captures.mjs` — usage :
`npx vite build --outDir <dist>` (VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank, sans NODE_ENV)
puis `TABS=aufg NUR=1440,390 node …/team-captures.mjs "$PWD" <dist> <préfixe-png>`. Local seulement (réseau coupé hors 127.0.0.1),
données inventées (4 tâches dans state:koordination, dont 2 « übernehmbar » pour la Verwaltung). Il mesure aussi la place du bouton.

## Bancs
Aucun joué sur cette branche (rien de corrigé). eslint de l'outil → 0.
