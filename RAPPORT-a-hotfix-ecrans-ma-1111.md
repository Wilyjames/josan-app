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
Voir HOTFIX-ECRANS-MA/TABLEAU-avant.md et TABLEAU-apres.md (rempli à la fin du balayage).

## Fautes
(voir RENDU 1 et la section du même nom plus bas, tenue à jour)

## POINT D'ARRÊT
Balayages avant/après en cours.
