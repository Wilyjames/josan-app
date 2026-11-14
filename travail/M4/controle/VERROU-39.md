# VERROU 39 — tenu par CTRL (écrit 17:47Z, date -u)

Objet : allumage prod du train 39, gel fe28c08b140d801dc5bea4f9da6a27dab6729276.

## Condition 1 — captures nav37, 0 défaut, bon arbre : TENUE
- Arbre : /home/user/wt/g39 détaché, rev-parse = fe28c08b14…, bundle index-BJagQrxr.js ; prod de référence 86cba9abef, bundle index-HqjlsAbI.js (bus @0e753e07f, travail/M2.nav37/staging-gel39-lokal/RENDU.md § 17:42Z).
- 60 captures (15 écrans × 390/1440 × clair/sombre) : défauts mesurés 0 (console, requêtes hors localhost, REST, écrans/clics, boutons nus). 32/60 diffèrent de la prod : défilement d'onglets, ordre de la graine (GF-Cockpit), et le seul écart voulu MA › Heute « Diese Woche » / « Ab morgen ».
- ba04-8 clair + sombre, 390 + 1440 : krank et retour octet pour octet = prod.
- Cloche 390 : 38 px, 1/255, statique et reproductible (3 processus identiques), aux arrondis des 3 boutons d'en-tête ; invisible ; cause non déterminée, non bissectée. Pas compté comme défaut (aucun critère de défaut touché). Signalé à M4.

## Condition 2 — prérequis et ordre du plan : TENUE
- 39 posé au staging ; prod suivante dans l'ordre 39 → 40 → 41 → 42 → 43. Aucun train postérieur posé en prod.

## Condition 3 — aucun autre allumage en cours, verrou à CTRL : TENUE
- pose/logs : dernier journal = 38 (avant/après production). Aucun journal 39 prod ouvert. Aucun autre allumage annoncé sur le bus.
- Le verrou est à CTRL à partir de 17:47Z. Personne d'autre n'allume tant qu'il est tenu.

Verdict : conditions 1-3 tenues, VERROU prêt. L'allumage reste un geste du coordinateur, sur ordre M4.

## LIBÉRÉ 17:52Z (date -u)
M4 17:51Z : prod 39 faite — 10 migrations rc=0 (17:48–17:49Z), registre prod = 988 du gel, seule 20261105030100 absente (refus du propriétaire, attendu) ; front 17:49:39Z (index-B38gCppZ.js, build avec variables réelles, hash ≠ build local du banc) ; err24 0,3 h = 0. Journaux : travail/M4/pose/logs/pose-production-39/. Verrou rendu à CTRL puis libéré. Prochains allumages (38 + résidu mn8) : M6, après « REPRIS CTRL », verrou M6.CTRL. Rien n'est allumé maintenant.
