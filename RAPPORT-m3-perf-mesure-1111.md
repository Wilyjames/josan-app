# RAPPORT m3/perf-mesure-1111 — M3.chef-perf : mesure de départ par écran

Branche partie de la prod `origin/coord/train-ecrans-5` @ba579f7185 (express 32j).

## Outil
`scripts/r33/boot-bank/bank.mjs`, ajouts M3.perf (rien de retiré, aucune borne touchée) :
- `--pfad "view:<clé>"` / `"anker:<x>"` / texte de menu (séparés par `>`) : ouvre UN écran après le menu ;
  relève ms du clic au dernier octet, Ko gz statiques (total depuis le chargement, et de l'écran),
  requêtes Supabase de l'écran (+ doublons), nœuds DOM, tâches longues (avec `--cpu 4`).
- `--vor-klick-ms N` : attente avant le clic (la queue du démarrage ne tombe pas dans l'écran).
- Ko gz : chaque fichier statique compté UNE fois. Raison : Playwright coupe le cache HTTP dès qu'une
  route existe, le préchargement au repos retéléchargeait index/geteilt/stil (artefact C7 de A.l-perf).
  La prod sert /assets/ en cache immuable : un fichier n'est payé qu'une fois.

Profils (tranché par M3.chef-perf, PROTOCOLE §5) : Dispo = einsatzleiter, Büro = verwaltung, GF = chefin.
Écrans : Team = `anker:dispoteam.kopf`, Stammdaten = `view:stamm`, Material = `view:material`,
Wochenplan = `view:plan`, Lohn = `view:lohnauto`.
Commande d'une case :
`TZ=Europe/Berlin node scripts/r33/boot-bank/bank.mjs --dist <dist> --rollen <rôle> --cpu 4 --vor-klick-ms 10000 --pfad view:stamm --json <f>`

## Tableau
(en cours — série prod, puis prod + a/l-perf-1111 fusionné en local)

## POINT D'ARRÊT
Série prod et série prod+l-perf en cours (scratchpad de M3.chef-perf). Ensuite : tableau ici, classement des gains.
