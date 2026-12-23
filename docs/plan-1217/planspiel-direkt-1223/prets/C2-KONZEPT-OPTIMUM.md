# C2-KONZEPT-OPTIMUM (ligne 15)

PRÊT · règle de l'horloge dans le moteur · c2/direkt-optimum-1223 @ 5f6f6787857 · égalité page = app 3/3
PRÊT · `pruefungen` (m1), `machbarkeit` (m3), `wochenpruefung` (m4), `wirtschaft` + `autopilot` + `motorstand` (m6), `motorwerte` (m8) · c2/direkt-optimum-1223 @ 2d146f375de · égalité 16/16, et 15/15 sur une semaine vide · 213 + 41 + 1013 + 453 + 36 + 35 + 8 ms, 38 requêtes dont 33 pour `wirtschaft`

Rien à poser avec : aucune migration, aucune clé. Tests : planspielFassung 25/25 en UTC et Berlin ; dossier plan1222 en UTC et Berlin : 1 rouge, l'inventaire généré (`node scripts/planspiel-inventar-1222/inventar.mjs`), à refaire par la réunion car le dossier `planspielFassung` du socle n'y est pas encore. Pas joué : la suite entière du dépôt, la page à l'écran.

- **Livrent** : ZIEL, FRAG, KRISE · MACH, KRI, SZ, PR · ZIELERG, SCHWACH, KRISEECHT (null = rien ne dérange) · WL, WM, WIRT (null = nicht gelesen) · AM, AT, AA, AUTO · MOTL, MOTM, LERN · WERTE, MOTORENZ.
- **Besoins** : AS (`appstand`), Q, EIN, OZ, ZIELE (`eingang`) ; ROH (`folgen`) si elle est là (`gern`, socle de h96).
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

## Contrôle R1 de la Réserve, fait
- **Mes Teile** contre les scripts d'origine : jeudi 31.12.2026 23:30, dimanche 03.01.2027 23:58, lundi 04.01.2027 00:05, zéro véhicule : tout est égal.
- **Passage complet par le vrai socle** (h96 @ f032e84fca6 + `motoren` + ma branche, réunis sans conflit, 158 tests verts, monde inventé) : 10 à 14 s. Tout ce qui a ses besoins est calculé, jusqu'à MOTOREN ; le 31.12. sans véhicule et la semaine vide aussi (là sans `folgen` ni les moteurs : mon banc n'avait pas posé la session, corrigé ensuite). Pas calculés faute de livreur : `stunde` (BAU, FILES, PROFIL15) et `rest` (D1, KENN).
- **Les plus lents** (Node, premier passage, machine chargée) : `szenen` 2,3 à 4,1 s, `einst_katalog` 1,1 à 1,5 s, `quellen` 1,1 s. **Écran figé d'un coup** : `quellen` 1,1 s, `szenen` 0,5 à 1,1 s, `einst_wirkung` 0,5 à 0,8 s ; chez moi `wochenpruefung` 0,2 s. Le but du socle est 0,1 s.

`wochenpruefung` : chaque calcul pris seul reste sous 0,1 s (but 40 à 77 ms, point fragile 44 ms, crise 81 ms), avec une pause entre deux ; les 0,2 s venaient du premier passage sur une machine chargée.

## Contrôle R3 de la Réserve, fait
Dates, semaines, identifiants et ‹ORT-…› en dur dans `direkt/`, sur toutes les branches `direkt-…-1223` et h96 : aucun, seulement des exemples dans des commentaires. Des noms écrits en clair ne se cherchent pas ainsi.

## Recherche exhaustive du moteur
La règle de l'horloge contre toutes les combinaisons possibles : 2 500 scènes égales ; la partie « permis perdus et lits rendus » n'a pas fini à 2 500 (limite de temps de 10 min), elle est verte avec 1 000.

FINI
