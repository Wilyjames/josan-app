# RAPPORT — A.hotfix-ma · hotfix écrans du Mitarbeiter (11.11.2026)

Ordre de Wilfrid (11.11, ~10:20Z) : « Hotfix très très urgent : vérifie que l'application s'adapte bien à tous les écrans et est
responsive, notamment même pour les tablettes et les iPad. » Ma part : tout ce que voit un compte Mitarbeiter (connexion comprise).

Branche `a/hotfix-ecrans-ma-1111`, depuis `origin/coord/train-ecrans-5` @fddbebab1e.

## Méthode (local seulement)
- `HOTFIX-ECRANS-MA/outils/ecrans-ma.mjs` — élargi de l'instrument de M2 (`ecrans.mjs`, copié à côté) : vite build local, Supabase
  factice `bank.supabase.co`, double pgrest sur PGlite (`scripts/r33/boot-bank/`), compte `p-rolle-mitarbeiter@bank.test`, données
  inventées, tout appel hors 127.0.0.1 abandonné et compté.
- 31 configurations : téléphones 360×740, 390×844, 430×932, paysage 844×390 ; iPad portrait 744×1133, 768×1024, 810×1080, 820×1180,
  834×1194, 1024×1366 et paysage 1024×768, 1133×744, 1180×820, 1194×834, 1366×1024 — chacun DEUX fois (UA iPad, et UA « Macintosh » +
  tactile comme iPadOS Safari) ; tablette Android 800×1280 et 1280×800 ; bureau 1280×720, 1440×900, 1920×1080. Tactile = hasTouch +
  pointer:coarse / hover:none émulés (CDP), maxTouchPoints 5.
- Écrans : connexion (+ clavier simulé), Heute, Plan, Stunden, Team, Tank, Material, « Anträge & Belege » (feuille), menu de tête,
  Profil, les 10 formulaires de la feuille (bouton d'envoi atteignable, clavier simulé), rotation portrait ↔ paysage sans recharger.
- `HOTFIX-ECRANS-MA/outils/tableau.mjs` : le tableau écran × taille depuis le JSON.
- Codes : H défilement horizontal · A coupé au bord · K cible < 44 px (zone ::after comprise) · V caché sous barre fixe · Z saisie < 16 px
  au doigt · G tronqué sans « … » · U chevauchement · D dialogue trop haut sans défilement · S envoi inatteignable · T clavier cache la
  saisie · N nav visible < 44 px · R la nav ne suit pas la rotation.

## Tableau
HOTFIX-ECRANS-MA/TABLEAU-avant.md (320 verts / 328 rouges), TABLEAU-apres-lot1.md (588 / 60), TABLEAU-apres-lot2-cible.md (52 / 3).

## Fautes et corrections
- MA-B1 BLOQUANT · Team au doigt ≥1024 px : menu retiré à 4 px, survol seul → maquette-tabbar.css (hover:none). Vert.
- MA-G1 GÊNANT · Team ≥1024 height:100vh + overflow hidden (barre Safari) → 100dvh (team-b1.css), .mc-sheet 85dvh (maHeute/stil.js). Banc statique.
- MA-G2 GÊNANT · saisies <16 px au doigt (zoom Safari) → ma-responsiv.css ; connexion → AuthGate.jsx. Vert.
- MA-G3 · Vollbild de Team 28 px → zone ::after 44 px. Vert.
- MA-G4 · clavier : champ sous la barre d'envoi (Urlaub, iPad paysage) → scroll-padding ; sous la barre d'onglets (360) → scroll-padding html. Vert (Urlaub) / au rejeu complet (360).
- Cosmétique laissé : recherche de Team 40 px (komm12-ma-premium.css + test komm-12) ; Plan en colonne étroite sur iPad paysage (décision de mise en page).

## RENDUS
- RENDU 1 (20261111T103545Z) : instrument + bloquant.
- RENDU 2 (20261111T112115Z) : tête f35e295b81, merge-tree propre (train-ecrans-5, train-31 @9c454eceb4).

- RENDU 3 (20261111T113014Z) : rejeu 31 tailles sur l'app de f35e295b81 — 627 verts / 21 rouges (TABLEAU-apres-f35e295b81-31-tailles.md).

## Lot 3 (par-dessus la tête acceptée)
- MA-G5 (tranché par A) · Plan / pages en colonne étroite sur iPad et tablette paysage 1024–1199 → ma-responsiv.css (≤ 960 px centrée, Plan une colonne).
- MA-G4 suite · barre d'envoi non collée sous 560 px de haut (clavier Android, 430×932).
- Instrument : mesure B, texte rogné aux boîtes qui coupent (faux positifs U).

- MA-G5 suite · dès 1200 px, page à colonne de droite vide (Material) → une colonne ≤ 960 px centrée.
- Rejeu 31 tailles sur l'app de 1860f0636 : 633 verts / 15 rouges, les 15 = recherche de Team 40 px (laissée, décision de A). TABLEAU-apres-1860f0636-31-tailles.md.

## POINT D'ARRÊT
Tout est en prod : f35e295b81 (express 31b @05b3aff10f) et ab73f2b419 (express 31c @e7cd763130). PR-ma-f-02 soldée (M2.chef-profils-b).
Reste mesuré rouge, laissé par décision de A : la recherche de Team à 40 px (komm12-ma-premium.css, lot Kommunikation). Rien en cours.
