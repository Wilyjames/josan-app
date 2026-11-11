# RAPPORT m1/c-ma1-1111 (M1.c-ma1 : modules ma, maTabbarB2 ; + dossier src/ma attribué par M1 le 11.11)

Branche neuve depuis origin/coord/train-ecrans-5 @ac82d59cc9. AUCUNE ligne de code écrite : lecture seulement.

## Fait
- Déjà touché par d'autres : a/lot-m-ma-schnell-1111 @e970f0207c (7 commits) ne touche ni src/modules/ma ni src/modules/maTabbarB2 ; aucune ligne « ma » / « maTabbarB2 » dans groupe-1…7.md. Aucun commit propre des lots K, C, H, L, J dans ces dossiers.
- Bancs de départ (codes nus) : `npx vitest run src/modules/ma src/modules/maTabbarB2` → code 0 (ATTENTION : le motif « src/modules/ma » attrape tous les dossiers ma* : 369 fichiers, 2498 tests ; pour le module seul, viser src/modules/ma/) ; `npx eslint src/modules/ma src/modules/maTabbarB2` → code 0.
- Lus en entier : ma/maPlanLogik.js, maPlanSchirm.jsx, maVers.js, meineUnterschriften.js, MeineUnterschriften.jsx, maWocheKalender.jsx, lnZiel.js ; maTabbarB2/demoDaten.js (passif, lu seulement par maTeamB2/seedPalette) et l'en-tête de son banc.

## Pistes relevées à la lecture — NON PROUVÉES (aucun banc rouge écrit, aucune mesure)
1. ma/lnZiel.js:14 — la Schicht est cherchée par tag + nom seulement ; `f.baustelle` n'est pas lu. Deux Schichten le même jour : la ligne « LEISTUNGSNACHWEIS FEHLT » peut mener au mauvais bloc. À vérifier avec la forme de `lnFehltFuerMa`.
2. ma/maWocheKalender.jsx:34 — l'heure du jour est celle de `s[0]` (ordre de la liste), pas de la Schicht la plus tôt ; `startZeit` rend "" pour un texte sans hh:mm (affiche « · »).
3. ma/meineUnterschriften.js:76 — une confirmation PSA SANS nom est comptée comme la sienne ; à vérifier d'où vient `psaq` dans App.jsx (par personne ou partagé).
4. ma/maPlanSchirm.jsx:104-109 (MaErinnerungen) — le commentaire dit « das führende Emoji wird nicht mehr gezeigt », le code rend tt("⏰ …"), "🔔 ", "🔕 ", tt("🚗 …") sans `ohneEmoji` ; le banc src/__tests__/r3637-ma-plan-schirm.test.jsx:193 (« keine Emojis ») est vert : lire ce qu'il affirme vraiment avant de conclure.
Pas encore regardé : serveur, lenteur, collisions, CSS 390/820/1440 ; le dossier src/ma en entier.

## Migrations
Aucune (plage 20261111415800–20261111416199 intacte).

## POINT D'ARRÊT — SAUVEGARDE §8, 11.11 ~09:10Z
Arrêt sur ordre du coordinateur M1. Rien à rendre sur cette branche (aucun code). Reprendre : prouver ou écarter les pistes 1 à 4 (banc rouge d'abord), puis la revue en profondeur de ma, maTabbarB2 et src/ma. Les trois autres branches du poste (a/rev-maheute-1111, a/rev-matabbar-1111, a/rev-mab3-1111) ont chacune leur RAPPORT à la racine, avec les fautes reçues et non traitées (PR-ma-f-02, V-14, V-17, V-18, V-19).
