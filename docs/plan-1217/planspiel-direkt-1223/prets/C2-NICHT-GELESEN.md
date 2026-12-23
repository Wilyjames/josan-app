PRÊT · Teile `folgen` (ROH, VORG), `wochenwelt` (WO, KO, FUNKNAME), `signale` (SIGNALE) + `nichtGelesen.js` · c2/direkt-signale-1223 @ 0fbbeb5693f · égalité 3/3, monde plein et monde sans cas · 23 + 23 + 70 ms
PRÊT · la page dit « nicht gelesen » pour chaque partie manquante : `seite/abnahme/ausfall.mjs` 18/18 (1440), `ausfall-direkt.mjs` 10/10, `pruefen-direkt.mjs` 223/223 sur la page réunie du 23.12.
EN COURS · les faux zéros dans les Teile livrés

**À poser par COORD2** : migration `20261223010000_planspiel_signale_zahlen_1223` (dans la branche, avec son inverse). Une fonction, lecture seule, réservée à Geschäftsführung et Administrator, qui rend des nombres seulement. Sans elle, les 117 signaux s'affichent, et leurs nombres disent « nicht gelesen ».
**Pourquoi** : le script se connectait avec chaque profil et lisait la base sans droits. Une session de l'app ne voit que sa propre Glocke et ses propres faits.
**Écarts voulus** : non lu = `null` (le script rendait 0) ; fait d'ensemble sans nombre = `null` ; Worker de l'app pour `folgen` ; l'essai sur une Schicht choisie à la main dans a8 disparaît, il ne livrait rien.
**Besoins** : AS (`appstand`), EIN (`eingang`). `signale` ne dépend de personne, ni de FILES ni de FAELLE.
**C2-ROUGES-SUITE** : votre branche porte `signale` d'avant 0fbbeb5693f (états « gesperrt » compris depuis) ; à reprendre.
**C2-PLAN-DESIGN, C2-PS-KONZEPT-ENTSCHEIDUNG-2** : dans `rest`, laisser passer `q.offen` et `S.offenGesamt` à `null`, et nommer dans `D2.ng` chaque partie non lue. La page ne remplit d'une forme vide que ce qui y est nommé.
**K7** : quand les Schalter ne sont pas lus, l'Autopilot dit encore « Er führt aus, was seine Stufe erlaubt ». À dire autrement.
**La règle, et ce que la page doit dire par livraison** : `NICHT-GELESEN-REGEL.md`.
**Pour prouver l'égalité d'un script sans navigateur** : `scripts/planspiel-direkt-1223/skript-bank.mjs` (joue `ausfuhr/*.js` tels quels et les Teile, même base inventée, vrais droits).
Tests : 18/18 du dossier ; 507 tests voisins (migrations, signale1216, propagation) verts en UTC et Berlin. Non essayé sur la vraie base.
