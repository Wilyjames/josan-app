PRÊT · Bauer `rest` (D2), Teil `verlauf` · c2/direkt-rest-1223 @ 08abb09be6a · égalité rest 41 990/41 990 (octet pour octet, deux jeux), verlauf 164/164 · rest 70 ms, verlauf 35 ms
EN COURS · Bauer `ged` · même branche

Noms que `rest` lit : D1 et KENN (la « kennung » de bauen.mjs) du Bauer `haeuser` ; IQ de `quellen`. Facultatifs : BAU ; VERLAUF ; FAELLE (résultat de f/f8.js) ; MOTOREN ; STUNDEOUT (résultat de f/stunde.js, car STUNDE est déjà livré par f/g2.js : un nom ne peut être livré qu'une fois) ; PROFILE ; SIGNALE ; ABLAEUFE ; EINSTELLEN.
Socle : `gern: [...]` ajouté dans lauf.js (4 lignes, testé) = ce qu'un Teil prend s'il est là, sans être arrêté par son absence. Ce qui manque est nommé dans D2.ng = [[partie, raison] …], la partie vaut null.
Pour C2-PLAN-DESIGN et C2-VITESSE : D2 peut donc porter `sh`, `pr`, `si`, `ab`, `ei`, `f` ou `e` à null. La page lit RE.sh.wo.stunden etc. sans garde : garder la partie de la lecture d'avant avec son heure, ou écrire « nicht gelesen ».
Écarts voulus de `verlauf` : lu par la porte de l'app (verlauf_seite : droits, montants masqués ; les lignes d'audit sans action ne sont plus comptées) ; un Verlauf vide ne plante plus ; un Verlauf éteint est une erreur dite, pas 0 ; les domaines de paie bruts (geld, lohn…, lohnfreigabe) sont fermés aussi ; une semaine à cheval sur l'an a son vrai numéro.
