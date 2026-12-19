# App réelle · NAMEN — qui voit quels noms (pose n, 19.12.2026, fenêtre V2-TERRAIN)

Demande COORD : prouver dans la **vraie app**, sur la tête de la pose n, trois choses.
- ① Chaque profil du bureau (BUERO, pris dans `role_permissions`) voit les vrais noms de tous les Mitarbeiter.
- ② Le Mitarbeiter voit « Du » pour lui-même et aucun autre nom, aucune ville, aucun motif d'absence. Il a sa Liste (son
  onglet « Plan ») et pas de Planspiel.
- ③ 0 pageerror, 0 hôte extérieur.
- La carte Leitung corrigée (A25) est comprise dans la preuve.

Les noms sont **masqués** (P1…P5) dans les captures et dans les json.

## Base et méthode

- **Commit** : `reprise/terrain-a25-kennung-1219` @ `3d28389c20` = pose-1218-n-essai `e1a1bffb40` + A25. La branche de ce rapport
  part de ce commit.
- **Build** : `vite build` avec des adresses FACTICES (staging `https://bank.supabase.co`, prod `127.0.0.1:9`, clés bidon).
  0 hôte Supabase réel dans `dist` (le script s'arrête sinon).
- **Service** : le dist est servi en statique sous `bank.staging.localhost` → 127.0.0.1. Chaque appel Supabase est répondu
  par le double PGlite r33 du commit (toutes les migrations, RLS par compte). Tout autre hôte est coupé et compté : 0.
- **Clés** :
  - toutes celles du relevé prod (`docs/plan-1217/einstellung/ist-prod-1219-0050.json`, 1 734 clés, valeurs telles quelles) ;
  - plus, sur AN : `concept:planspiel_1215`, `planspiel:liste_1218`, `planspiel:innen_ansicht_1218`,
    `planspiel:innen_wochenplan_1218` (la vue intérieure demande ces deux clés), `concept:v2_ecran_terrain_1217`,
    `concept:v2_echte_daten_1217` et `fix:v2_leitung_kennung_1219` (A25).
- **BUERO** : lu dans `public.role_permissions` (15 rôles distincts → drole par `ROLLE_ZU_DROLE` de l'app), jamais
  d'une liste écrite dans le script. Résultat : master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff,
  fuhrpark, verwaltung, lohn, material, lnb, unterkunft, fahrgemeinschaft, projektmanager, qm. Aucun rôle mitarbeiter.
- **Comptes** : un par profil (`p-rolle-<drole>@bank.test`) ; le Mitarbeiter est lié à P1 dans les Stammdaten.
- **Navigateur** : Chromium 390×844 et 1280×900, les deux largeurs pour chaque profil.
- **Script** : `scripts/terrain-namen-1219/namen.mjs --dist <dist> --prod <relevé> --sortie <hors dépôt> --breite 390|1280`.
  Code 0 = vert.

### Ce que fait le script, par profil du bureau

1. Connexion, puis Mein digitaler Zwilling › **Planspiel** : la ville est montée, « Du bist … ».
2. La vue intérieure **Wochenplan** (élément `bed.gleis`). Elle est ouverte par la fonction de la ville elle-même
   (`PL_SEITE.innen`, la même que le clic : un clic SVG à la souris tombe sur le bâtiment voisin). Les noms sont comptés
   dans le seul conteneur du Planspiel : le menu « MITARBEITER-ANSICHT », qui nomme aussi tout le monde, ne compte pas.
3. La **carte Leitung** « Heute auf den Baustellen » (hôte Disposition › Wochenplan). Aucune Kennung (id d'un Mitarbeiter)
   ne doit y paraître ; à 390, elle est visible (carte « téléphone seulement »).

### Ce que fait le script, pour le Mitarbeiter

- Il vérifie l'absence du Planspiel : ni entrée de menu, ni ville, ni bouton.
- Il vérifie l'absence de la carte Leitung.
- Il lit les onglets **Heute** et **Plan** (sa liste de Schichten de la KW).
- Dans ces deux onglets, il vérifie :
  - « Du » ;
  - aucun autre nom, sauf le **Sakra de sa propre Schicht**, voulu (décision COORD 19.12 : information de sécurité du
    métier, déjà en prod) ;
  - aucune ville ni adresse sur les lignes de ce Sakra ;
  - aucun motif d'absence (Krank…, Urlaub, Kur, Arzt…).

## Résultat

| | 390 | 1280 |
|---|---|---|
| 15 BUERO · Planspiel monté | ✅ 15/15 | ✅ 15/15 |
| 15 BUERO · Wochenplan : 5/5 vrais noms | ✅ 15/15 | ✅ 15/15 |
| 15 BUERO · carte Leitung : 0 Kennung | ✅ 15/15 (visible, vrais noms) | ✅ 15/15 (cachée par design, 0 Kennung) |
| Mitarbeiter · pas de Planspiel, pas de carte Leitung | ✅ | ✅ |
| Mitarbeiter · « Du », aucun autre nom (hors Sakra voulu), aucun motif, aucune ville | ✅ | ✅ |
| pageerror | 0 | 0 |
| hôte extérieur | 0 | 0 |
| code | 0 | 0 |

- **Carte Leitung (A25)** : à 390, chaque profil du bureau lit « Team besetzbar, aber noch zu bestätigen: P5 (300: …);
  P1 (100: …) », c'est-à-dire de vrais noms (masqués ici). Sans la clé A25, la même carte montre la Kennung : recette V2
  `recette-an-c1-1218`, rc=1, « Kennung statt Name ».
- **Mitarbeiter** : les seules lignes nominatives sont « Sakra: P3 ⭐ » et les phrases d'aide qui nomment ce même Sakra.
  Aucune ville ni aucun motif sur ces lignes.
- **Ville** : les Stammdaten du monde r33 ne portent pas d'adresse de personne. Le contrôle « aucune ville » porte donc sur
  la forme : un code postal, une rue avec un numéro, ou « , Ville » en fin de ligne sur les lignes nominatives.

## Ce qui n'est PAS prouvé ici

- **La Liste du Planspiel** (`planspiel:liste_1218`) : elle n'est montée nulle part sur cette tête, car `listeSchichtSetzen`
  n'a aucun appelant. Elle **attend H6** (lot de P, A40 de CORRECTIONS-AUDIT).
- **La règle des noms elle-même** : la vue intérieure du Planspiel décide « nom ou pas » par `PLANSPIEL_PROFILE`, une liste
  écrite à la main (`host/innen.js:217`), et non par `role_permissions`. Elle contient aujourd'hui les mêmes 15 profils
  (la preuve passe), mais c'est A39, QUELLEN.
- **Données** : celles du monde du double r33, inventées. Le temps réel est factice (les websockets répondent, rien n'est
  poussé).

## Captures (noms masqués) et détails

Dossier `app-reelle-namen/` :
- `pose-n-390-buero-master-390-2-wochenplan.png` : Wochenplan intérieur, vrais noms (P1…P5) ;
- `pose-n-1280-buero-chefin-1280-2-wochenplan.png` : idem à 1280 ;
- `pose-n-1280-buero-lohn-1280-1-stadt.png` : la ville, « Du bist Lohnbuchhaltung » ; (capture NON posée dans le dépôt — nom de fichier contenant « lohn », règle de paie ; reste sur reprise/terrain-namen-1219)
- `pose-n-390-buero-teamleiter-390-3-leitung.png`, `pose-n-390-buero-qm-390-3-leitung.png` : la carte Leitung avec des
  noms, sans Kennung ;
- `pose-n-390-mitarbeiter-390-heute.png`, `pose-n-390-mitarbeiter-390-plan.png`, `pose-n-1280-mitarbeiter-1280-plan.png` :
  l'app du Mitarbeiter ;
- `pose-n-390-ergebnis.json`, `pose-n-1280-ergebnis.json` : chaque cas, masqué.
