PRÊT · Teile `folgen` (ROH, VORG), `wochenwelt` (WO, KO, FUNKNAME), `signale` (SIGNALE) + `nichtGelesen.js` · c2/direkt-signale-1223 @ c4a1c6f32f1 · égalité 3/3, monde plein et monde sans cas · 23 + 23 + 70 ms
EN COURS · chercher les faux zéros dans la page et dans les Teile livrés

**À poser par COORD2** : migration `20261223010000_planspiel_signale_zahlen_1223` (dans la branche, avec son inverse). Une fonction, lecture seule, réservée à Geschäftsführung et Administrator, qui rend des nombres seulement. Sans elle, les 117 signaux s'affichent, et leurs nombres disent « nicht gelesen ».
**Pourquoi** : le script se connectait avec chaque profil et lisait la base sans droits. Une session de l'app ne voit que sa propre Glocke et ses propres faits.
**Écarts voulus** : non lu = `null` (le script rendait 0) ; fait d'ensemble sans nombre = `null` ; Worker de l'app pour `folgen` ; l'essai sur une Schicht choisie à la main dans a8 disparaît, il ne livrait rien.
**Besoins** : AS (`appstand`), EIN (`eingang`). `signale` ne dépend de personne, ni de FILES ni de FAELLE.
**C2-PLAN-DESIGN, C2-PS-KONZEPT-ENTSCHEIDUNG-2** : j'ai changé trois lignes de `seite/echt.js` : un signal non lu disait « heute still », il dit « nicht gelesen ». Essayé seul avec les données anonymes ; la page entière n'a pas été rebâtie ici (images absentes du bus). Dans `rest`, laisser passer `q.offen` et `S.offenGesamt` à `null`.
**La règle, et ce que la page doit dire par livraison** : `NICHT-GELESEN-REGEL.md`.
**Pour prouver l'égalité d'un script sans navigateur** : `scripts/planspiel-direkt-1223/skript-bank.mjs` (joue `ausfuhr/*.js` tels quels et les Teile, même base inventée, vrais droits).
Tests : 18/18 du dossier ; 507 tests voisins (migrations, signale1216, propagation) verts en UTC et Berlin. Non essayé sur la vraie base.
