PRÊT · Teile `folgen` (ROH, VORG), `wochenwelt` (WO, KO, FUNKNAME), `signale` (SIGNALE) + `nichtGelesen.js` · c2/direkt-signale-1223 @ 0fbbeb5693f · égalité 3/3, monde plein et monde sans cas · 23 + 23 + 70 ms
PRÊT · la page dit « nicht gelesen » pour chaque partie manquante : `seite/abnahme/ausfall.mjs` 18/18 (1440), `ausfall-direkt.mjs` 10/10, `pruefen-direkt.mjs` 223/223 sur la page réunie du 23.12.
FINI · les faux zéros dans tous les Teile : `direkt/gefallen.js` · c2/direkt-gefallen-1223 @ ac689297b9c (sur h96 @ 95a507a0713) · 833/833 en UTC et Berlin

**Ce que l'épreuve a montré** : `scripts/planspiel-direkt-1223/ausfall-lesungen.mjs` coupe une par une les 111 lectures d'un passage. Avant : presque toutes muettes, les 74 Teile « fertig », les coûts passaient de « 6 unvollständig » à 0, `zwilling_ablauf_stufen_lesen` tombée = 1 429 zéros dans les réglages, et rien n'était relu. Après : 0 muette.
**Ce qui change** : les clés `app_state` restent à `frisch.js` (K7). `gefallen.js` fait de même pour les tables et les fonctions serveur : la dernière bonne valeur tient 5 min avec son heure, sinon le Teil se livre et la source est nommée ; il est relu seul. `sagen.js` : une ligne par source tombée, plus une par Teil ; une source éteinte exprès se tait.
**À reprendre par C2-ROUGES-SUITE** : réunir c2/direkt-gefallen-1223 dans h96. `direkt/__tests__/stunde.test.js:7` a un import inutilisé (eslint rouge), pas de moi.
**À décider par K7 ou COORD2** : à la toute première ouverture, une seule clé mineure tombée (photos, Auditmappen) laisse la carte entière absente jusqu'à la relecture. Je n'ai pas changé cette règle.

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
