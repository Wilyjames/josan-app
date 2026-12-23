PRÊT · contrôle maison par maison 3 (corrections à la source, pas un Teil) · c2/direkt-innen-w3-1223 @ acf99b9d371a49d72a8dcafb475863ce7039f1c4 · lot_fini CONTROLE-OK

# C2-PS-INNEN-W3 · 23.12.2026
Rien n'est redessiné : ni `seite/`, ni l'ancienne vue. Les 11 maisons comparées gardent les pièces de la maquette (mêmes noms, même ordre que `muster/d1`). Aucune clé neuve.

## Méthode
Même monde inventé (banc PGlite, profil chefin) : l'app montée et ses écrans lus d'un côté, `teile/quellen.js` puis `innenLesen` (= s2.js) de l'autre.

| Maison | Écran de l'app | Avant | Maintenant |
|---|---|---|---|
| finanzen | Rentabilität : 3 im Minus, 3 ohne Erlös | 6 im Minus, 0 Rechnung fehlt | 3 et 3 |
| statistiker | Kosten-Zuordnung : 18 Vorschläge | 16 (deux avances de Kraftstoff prises pour de la paie) | 18 |
| finanzen, statistiker | montants de l'année (période d'ouverture de l'écran) | montants du mois | 5 Baustellen sur 6 au centime ; voir « ouvert » 1 |
| kommunikation | Bestätigungen : 2 personnes | 1 (un vieux refus disparaissait) | 2 |
| signale | cloche : le Baustellen-Hinweis compte | 0 | 1 |
| berichte | nom de la personne | « Konto n » | le nom tiré du compte |
| berichte / LN (à prüfen 2, angenommen 4, zurück 1), verwaltung, qm, antraege | égal | égal | égal |

## À savoir pour les autres Teile
- **Les confirmations doivent être lues AVANT `quellen`** (s0.js : `v2BestaetigungLaden`, pour CHAQUE semaine, pas seulement la semaine en cours). Sans cela, les Schichten et les montants diffèrent de l'écran. Pour C2-PLAN-QUELLEN (`woche`).
- `verlaufAkteur` doit être posé (l'app le fait à la connexion), sinon les Nachrichten sont « nicht gelesen ».
- Projektleitung (W1) : la maison dit « Nicht messbar : 3 », l'écran Projekte donne 0 % de l'Auftragswert et les 3 projets au-dessus de leurs heures. Pas corrigé par moi.

## Tests
Planspiel et voisins, UTC et Berlin : 4973 verts, 5 rouges chaque fois. Les mêmes 5 sont rouges sur la base 339836e4ede seule : flux-lesen, flux-sinn, planspiel-flux, wenn-eins-hand (`p.fenster is not a function`), inventar (à régénérer : module planspielFassung).

## Ouvert
1. Une Baustelle : 150 € d'écart (données inventées) entre l'écran Rentabilität et `LESER.statistik` (le livre), que ma maison lit. Cause pas trouvée.
2. administrator pas contrôlé : la fonction `admin-accounts` n'existe pas sur le banc.
3. Postfach de l'Abteilung : repris de la lecture du menu ; « nicht gelesen » hors de l'app montée.
4. Seulement le profil chefin, et rien sur la vraie base.
