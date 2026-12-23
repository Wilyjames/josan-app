PRÊT · Teile `folgen` (ROH, VORG), `wochenwelt` (WO, KO, FUNKNAME), `signale` (SIGNALE) + `nichtGelesen.js` · c2/direkt-signale-1223 @ 0fbbeb5693f · égalité 3/3, monde plein et monde sans cas · 23 + 23 + 70 ms
PRÊT · la page dit « nicht gelesen » pour chaque partie manquante : `seite/abnahme/ausfall.mjs` 18/18 (1440), `ausfall-direkt.mjs` 10/10, `pruefen-direkt.mjs` 223/223 sur la page réunie du 23.12.
FINI · une lecture tombée n'est plus un zéro : `direkt/gefallen.js` · c2/direkt-gefallen-1223 @ 297cc70f8f4, sur h96b @ 95cbba9b7a7 · 881/881 en UTC et Berlin

**Épreuve dans l'app montée** (`ausfall-app.mjs`, 1440 et 390, clés fassung_1223 et v2_fahrzeug_kette_1223) : 34/34. Trois sources coupées pendant que la ville est ouverte : la page nomme la source, garde l'ancienne valeur, donne son heure, revient seule en 9 à 33 s. Deux coupées dès la première ouverture : « nicht gelesen », aucun 0 en haut de la page.
**Épreuve des lectures** (`ausfall-lesungen.mjs`) : les 111 lectures coupées une par une, 0 muette. Joué avant les deux dernières retouches (relance seule dans le même passage, `rest`), pas rejoué en entier depuis.
**La règle** : `frisch.js` (K7) garde les clés `app_state`, `gefallen.js` les tables et les fonctions serveur. Le Teil n'est pas livré, il est relu seul. Un voisin qui calculait au même moment recommence aussitôt, seul. Une fonction absente (404) est nommée sans rien retenir. Un droit retiré efface aussi l'ancienne valeur.
**Reste** : `zwilling_messung_lesen` tombée est nommée, mais le profil de la Leitung dit encore « keine bereit » au lieu de « 1 bereit », et `client_fehler_uebersicht` laisse un compte à 0 dans `stunde`. Cela vient des calculs de l'app, pas des Teile.
**Risque connu** : une fonction serveur qui échoue tout le temps garde sa partie sur l'ancienne valeur, ou absente, aussi longtemps qu'elle échoue.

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
