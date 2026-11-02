-- =============================================================================
-- 20260903090000_q13_drei_profile_rechte.sql
-- Q13 — TROIS PROFILS EXISTAIENT POUR LA BASE ET N'Y POUVAIENT RIEN.
-- 03.09.2026 — WILFRID TRANCHE (Q13) : « toutes les questions ont comme réponse
-- ta recommandation ». La recommandation, la voici, et elle est étroite : la
-- base recopie EXACTEMENT ce que l'application montre déjà à ces trois-là —
-- rien de plus, et jamais un euro de paie.
-- =============================================================================
--
--  CE QUI L'A FAIT NAÎTRE. La migration 20260903031700 (ce matin) a rendu leur
--  rôle serveur à `unterkunft`, `fahrgemeinschaft` et `projektmanager` : le
--  déclencheur pose enfin `profiles.rolle`, le jeton porte enfin le claim
--  `user_role`. Son propre texte dit la limite qu'elle laissait derrière elle,
--  mot pour mot : « ELLE NE DONNE AUCUN DROIT … ces trois-là comptent
--  aujourd'hui ZÉRO ligne » dans `public.role_permissions` — contre 22 pour
--  `verwaltung`, 23 pour `einsatzleiter`, 12 pour `statistiker`. Un compte qui
--  existe et ne peut rien : mieux qu'un compte que la base ne nomme pas, pas
--  encore le but.
--
--  LA RÈGLE POSÉE, ET SA BORNE. On ne décide pas ici ce que ces métiers
--  DEVRAIENT voir : on recopie ce que l'application leur montre DÉJÀ, écran par
--  écran, depuis `DISPO_ALLOW` (src/lib/roles.js, l.171/l.176/l.241) et
--  `STATS_BASE` (l.135 : plan, quartal, bilanz, monat, postfach, datencenter).
--  Le masquage d'écran n'est pas une frontière (TEST 2, 13.08) — mais il est un
--  INVENTAIRE fidèle, et c'est comme inventaire qu'il sert ici. Élargir la
--  matrice au-delà de cet inventaire serait ouvrir un droit que personne n'a
--  demandé ; la rétrécir en deçà serait promettre un écran vide.
--
--  LA TRADUCTION, ÉCRAN → PERMISSION, mesurée dans le seed 20260718990000 :
--
--   · `plan` (Wochenplan, LECTURE — aucun de ces trois n'écrit le planning)
--       → `plan.select` (le seed : baustellen/schichten/zuweisungen/
--         ansprechpartner/checkins). PAS `plan.write`, PAS `plan.anlegen`,
--         PAS `baustellen.write`.
--       → `mitarbeiter.select` avec lui : dans le seed, ces deux permissions
--         portent EXACTEMENT la même liste de douze rôles, et pour cause — un
--         planning sans le nom des personnes est une grille vide. C'est aussi
--         la donnée que ces trois métiers manipulent en propre : qui dort où,
--         qui monte dans quelle voiture, qui est sur quel projet.
--
--   · `abwesenheiten` (unterkunft, fahrgemeinschaft ; commentaire du 08.08 :
--     « les ABSENCES — un absent libère un lit, c'est la donnée qui commande le
--     taux d'occupation »)
--       → `presence.select`. PAS `presence.write` : décider une Freigabe est
--         gardé ailleurs par `darfEntscheiden = ["einsatzleiter","master",
--         "chefin"]` (relevé au n°403, 02.09) — ces deux profils LISENT.
--
--   · `fzliste` + `fzzuord` (fahrgemeinschaft seul ; commentaire du 08.08 :
--     « la flotte en lecture — savoir qui a une voiture est la condition d'un
--     covoiturage »)
--       → `fuhrpark.select`. PAS `fuhrpark.write`, PAS `fuhrpark.kosten.write`.
--
--   · `rentab` (projektmanager seul : le Soll commandé contre l'Ist exécuté)
--       → `rentabilitaet.select`. PAS `kosten.zuordnen`, PAS `kosten.write` :
--         il lit la rentabilité, il ne déplace aucun coût.
--
--  CE QUI NE DONNE AUCUNE PERMISSION, ET POURQUOI CE N'EST PAS UN OUBLI :
--   · `unterkunft`, `fahrgemeinschaft`, `projekte` (les écrans-métier
--     eux-mêmes) — ils vivent dans le KV `app_state`, qu'aucune permission
--     nommée ne garde : la lecture y passe par `app_state_lesbar`, qui rend
--     `true` hors paie et hors Personalakte. Leur donner une ligne ici
--     n'ouvrirait rien et laisserait croire à une serrure qui n'existe pas.
--   · `datencenter`, `quartal`, `bilanz`, `monat` — même KV, même raison.
--   · `postfach` — la question mérite d'être posée en clair, parce que
--     `chat.archiv.select` existe. Le seed la donne à sept rôles, et PAS à
--     `lohn`, `verwaltung`, `materialwirtschaft`, `ln_manager`, qui portent
--     pourtant tous `postfach` par STATS_BASE. La lecture PRUDENTE est donc
--     celle qui ne crée pas un précédent : ces trois-là entrent avec le même
--     jeu que les quatre profils au menu identique. Si Wilfrid veut ouvrir
--     l'archive des chantiers à un métier de plus, cela se décide ici, en une
--     ligne, et pas par ricochet.
--   · `msgs`, `todos`, `konto`, `showroom` — chacun n'y voit que le sien, par
--     policy « propres lignes ». `todos.uebersicht` / `todos.zuweisen` restent
--     à GF/Teamleiter/Admin.
--
--  CE QU'ELLE NE DONNE JAMAIS, et c'est écrit pour être relu : ni
--  `lohn.select`, ni `lohn.write`, ni `lohnsatz.select` (la permission née le
--  même jour, migration 20260903091000), ni `verwaltung.write`, ni
--  `personal.select`. Aucun de ces trois écrans ne montre un salaire, un taux
--  horaire ou un dossier du personnel — et la matrice ne doit pas être le
--  premier endroit où l'un d'eux en verrait un.
--
--  RÉSULTAT MESURÉ, en une phrase : `unterkunft` passe de 0 à 3 permissions,
--  `fahrgemeinschaft` de 0 à 4, `projektmanager` de 0 à 3 — et zéro des trois
--  ne touche la paie. Le banc scripts/db-test.mjs (section Y) le compte
--  nommément, des deux côtés : ce qui est donné et ce qui reste fermé.
--
--  Idempotente : ON CONFLICT DO NOTHING, rien d'autre. Double application
--  vérifiée au banc PGlite.
-- =============================================================================

-- 1) UNTERKUNFT — le Wochenplan (qui travaille où), les personnes, les absences.
insert into public.role_permissions (rolle, permission) values
  ('unterkunft',        'plan.select'),
  ('unterkunft',        'mitarbeiter.select'),
  ('unterkunft',        'presence.select')
on conflict do nothing;

-- 2) FAHRGEMEINSCHAFT — les trois mêmes, plus la flotte EN LECTURE : sans
--    savoir qui a une voiture, il n'y a pas de covoiturage à composer.
insert into public.role_permissions (rolle, permission) values
  ('fahrgemeinschaft',  'plan.select'),
  ('fahrgemeinschaft',  'mitarbeiter.select'),
  ('fahrgemeinschaft',  'presence.select'),
  ('fahrgemeinschaft',  'fuhrpark.select')
on conflict do nothing;

-- 3) PROJEKTMANAGER — le Wochenplan, les personnes, la rentabilité par
--    chantier. Pas d'absences : son menu ne porte pas `abwesenheiten`.
insert into public.role_permissions (rolle, permission) values
  ('projektmanager',    'plan.select'),
  ('projektmanager',    'mitarbeiter.select'),
  ('projektmanager',    'rentabilitaet.select')
on conflict do nothing;
