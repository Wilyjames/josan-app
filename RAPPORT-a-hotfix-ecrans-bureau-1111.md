# RAPPORT — A.hotfix-bureau · hotfix « tous les écrans, tablettes et iPad » (11.11)

Ordre (11.11 ~10:20Z) : « Hotfix très très urgent : vérifie que l'application s'adapte bien à tous les écrans
et est responsive, notamment même pour les tablettes et les iPad. »
Ma part : écrans de BUREAU (Cockpit, Dispo, Stammdaten, Verwaltung, Fuhrpark, Material, Statistik, Lohn,
réglages/droits, dialogues, tableaux, menus et navigation). L'autre fenêtre (A.hotfix-ma) : connexion + Mitarbeiter.

Branche : a/hotfix-ecrans-bureau-1111, depuis origin/coord/train-ecrans-5 @fddbebab1e.

## Instrument
`HOTFIX-ECRANS/outils/ecrans-bureau.mjs` — copie élargie de `HOTFIX-TEAM-CSS/outils/ecrans.mjs` (M2) :
app BÂTIE localement (vite build, Supabase factice bank.supabase.co), double pgrest sur PGlite, comptes
p-rolle-<drole>@bank.test ; tout appel hors 127.0.0.1 abandonné et compté. Toutes les vues du menu latéral
du rôle, 35 profils (téléphones, iPad portrait/paysage joués deux fois : UA iPad ET UA Mac + tactile
maxTouchPoints 5, tablette Android, bureau), rotation sans rechargement sur les tablettes.
Mesures par vue : défilement horizontal de page, éléments hors écran (sans défileur), tableaux sans
défileur propre, boutons cachés par une barre fixe (haut au début, bas en fin de défilement), dialogues
plus hauts que l'écran sans défilement, textes rognés sans « … », cibles tactiles < 44 px, navigation.

## Tableau
(en cours)

## POINT D'ARRÊT
Instrument posé ; mesure « avant » en cours sur fddbebab1e.
