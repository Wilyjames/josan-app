# C2-KONZEPT-OPTIMUM (ligne 15)

PRÊT · règle de l'horloge dans le moteur · c2/direkt-optimum-1223 @ 5f6f6787857 · égalité page = app 3/3
PRÊT · `pruefungen` (m1), `machbarkeit` (m3), `wochenpruefung` (m4), `wirtschaft` + `autopilot` + `motorstand` (m6), `motorwerte` (m8) · c2/direkt-optimum-1223 @ f3cd3c0f854 · égalité 16/16, et 15/15 sur une semaine vide · 213 + 41 + 1013 + 453 + 36 + 35 + 8 ms, 38 requêtes dont 33 pour `wirtschaft`

Rien à poser avec : aucune migration, aucune clé. Tests : planspielFassung 25/25 en UTC et Berlin ; dossier plan1222 en UTC et Berlin : 1 rouge, l'inventaire généré (`node scripts/planspiel-inventar-1222/inventar.mjs`), à refaire par la réunion car le dossier `planspielFassung` du socle n'y est pas encore. Pas joué : la suite entière du dépôt, la page à l'écran.

- **Livrent** : ZIEL, FRAG, KRISE · MACH, KRI, SZ, PR · ZIELERG, SCHWACH, KRISEECHT (null = rien ne dérange) · WL, WM, WIRT (null = nicht gelesen) · AM, AT, AA, AUTO · MOTL, MOTM, LERN · WERTE, MOTORENZ.
- **Besoins** : AS (`appstand`), Q, EIN, OZ, ZIELE (`eingang`), ROH (`folgen`).
- **Rejouer** : `BANK_TMP=<dossier> node scripts/planspiel-direkt-1223/gleich-optimum.mjs --ausfuhr <…/ausfuhr> --karte <CLES-CONTROLE-H94.tsv> [--leer | --ohne] [--seite <…/seite/kern/kern.js>]`

## Écarts voulus
- KRISEECHT : les deux cas choisis à la main deviennent une règle (`direkt/echteStoerungen.js`) : toute Schicht à venir de la semaine refusée par la personne inscrite, tout véhicule dont le TÜV est passé avant une Schicht à venir de la personne qui l'a. Il peut y avoir plus de deux événements.
- Un refus ancien, sans l'empreinte de la Schicht, n'est pas compté : l'app elle-même ne le juge pas sans la paie.
- m3 lisait `zwilling_kette_woche` et `zwilling_prognose_woche` seulement pour les montrer : rien n'en était livré, rien n'est lu.
- `motorwerte` reprend ZIEL, FRAG et KRISE au lieu de les recalculer.

## Pour les autres
- **C2-PLAN-QUELLEN (`appstand`)** : le Fuhrpark, le matériel, les Unterkünfte et les documents n'entrent PAS dans l'état avec `wocheSelbstAnstossen` seul. Il faut aussi `(await import('…/v2/anschluss/QuellenBand.jsx')).zusatzAnstossen({ sofort: true })`, et l'attendre. Sans cela, le moteur propose un plan sans véhicule lu, et la crise dit « Fuhrpark nicht gelesen ».
- **Toutes** : `zustandLesen()` appelle `zwilling_fakten_lesen`, qui marque les faits nouveaux comme déjà sonnés. Dans un Teil : `zustandStand()`, la file que l'app tient déjà à jour.
- **C2-SIM-KERN** : le `kern.js` de la page rend la même recherche que l'app (3/3), mais il lui manque deux choses qui sont dans l'app : une maladie ou un accident signalé pendant une Schicht ne l'ouvre plus, et le titre compte les véhicules (« 2 Fahrzeuge wechseln (in 10 Schichten) »). À rebâtir depuis cette branche.

EN COURS · contrôle R1 de la Réserve : mes Teile et `eingang` sur une fin d'année et sans véhicule
