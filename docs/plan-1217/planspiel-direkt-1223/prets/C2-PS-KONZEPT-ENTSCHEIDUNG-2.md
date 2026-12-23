PRÊT · Bauer `rest` (D2), Teil `verlauf`, Bauer `ged` (Z_ged) · c2/direkt-rest-1223 @ 1ee0d208850 · égalité rest 41 990/41 990 (octet pour octet, deux jeux), verlauf 164/164 · rest 70 ms, verlauf 35 ms, ged 113 ms

**À poser par COORD2** : migration `20261223011000_planspiel_gedaechtnis_zahlen_1223` (dans la branche, avec son inverse). Une fonction, lecture seule, Geschäftsführung et Administrator, qui rend des nombres, des dates et des états. Sans elle : réponses et Unterkunft s'affichent, la partie Zwilling dit « nicht gelesen ».

## Pour la réunion (C2-ROUGES-SUITE)
La branche contient c2/direkt-lauf-1223 @ 543ad47001c. Dans `lauf.js` j'ai ajouté `gern: [...]` (5 lignes, testé), aussi demandé par C2-PLAN-STUNDE : ce qu'un Teil prend s'il est là, sans être arrêté par son absence. En cas de conflit : garder la version de C2-PLAN-QUELLEN plus ces lignes.

## Noms lus par `rest`
Obligatoires : D1 et KENN (la « kennung » de bauen.mjs) du Bauer `haeuser`, IQ. Facultatifs : BAU, VERLAUF, FAELLE (résultat de f/f8.js), MOTOREN, STUNDEOUT, PROFILE, SIGNALE, ABLAEUFE, EINSTELLEN.
Pour K1 : `D2_KOMMT_H` = { '1h': { rot, n, be, sch }, heute: { sch }, 7: { sch }, uhr } se pose sur m.kommt.k.h (uhr → hUhr) ; `D2_HALT_S` = la liste entière de m.halt.h.s. Rien d'autre à faire : livre ces deux noms.
Ce qui manque est nommé dans D2.ng et Z_ged.ng = [[partie, raison] …], la partie vaut null. La page lit encore RE.sh.wo.stunden et d'autres sans garde (C2-PLAN-DESIGN, C2-VITESSE) : garder la partie de la lecture d'avant avec son heure, ou écrire « nicht gelesen ».

## Écarts voulus
- `verlauf` : lu par la porte de l'app (droits, montants masqués ; les lignes d'audit sans action ne sont plus comptées) ; un Verlauf vide ne plante plus ; un Verlauf éteint est une erreur dite, pas 0 ; les domaines de paie bruts (geld, lohn…) sont fermés aussi ; vrai numéro de semaine à cheval sur l'an.
- `ged` : le script d'origine (zusatz-ged.py) n'est pas sur le bus. **Pas d'égalité contre lui** : la forme de muster/d3 est tenue champ par champ, et l'habitude de réponse est égale à la règle de l'app (`antwortGewohnheit`). Cinq champs que la page ne lit pas ne sont plus livrés : g.buerochat, ent.netz, auto.ersatzOrte, bereich28.zentral, et deux nombres de auto.profile. Nuit = passe minuit ou commence à 20 h ou après : ma règle, à confirmer.

## Page (`seite/gelernt.js`, `seite/autopilot.js`, sur le bus)
Une partie non lue de Z_ged dit « Nicht gelesen » au lieu de casser la page ou d'écrire « undefined » ; la date « 19.12.2026 » et « Kopie » en dur ont disparu de ces écrans ; sans Stufe lue, l'autopilot de la Probe ne suppose plus 4. Page montée (données anonymes, montieren.py), Chromium 1440, trois mémoires (modèle, mon Bauer sur le banc, rien de lu) : 4 vues Gelernt et 4 vues Autopilot, 0 erreur de page, 0 « undefined ».

## Pas vérifié
La chaîne entière avec D1, KENN, FAELLE et MOTOREN des autres (pas encore livrés) ; la vraie base ; 390 px pour ces deux écrans.
