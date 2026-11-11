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

## Tableau (prod 32j @ba579f7185 → même arbre + a/l-perf-1111 fusionné en local)
Une course par case, à froid, CPU ×4 après le menu, RTT 250 ms, 6 connexions, 10 s d'attente avant le clic.
Monde : boot-bank (PGlite, données inventées). « clic→dernier octet » = du clic au dernier fichier / dernière requête de l'écran.

| écran | profil | menu ms | clic→dernier octet ms (prod → +l-perf) | req écran | doubles | nœuds | tâches longues n / max / Σ ms (CPU×4) |
|---|---|---|---|---|---|---|---|
| Team | Dispo | 2249 | 2415 → 2398 | 25 | 0 | 865 | 6 / 189 / 616 |
| Team | Büro | 2277 | 2453 → 2386 | 25 | 0 | 781 | 6 / 214 / 662 |
| Team | GF | 1981 | 2420 → 2353 | 25 | 0 | 1091 | 6 / 184 / 594 |
| Stammdaten | Dispo | 2186 | 696 → 764 | 1 | 0 | 1393 | 4 / 260 / 775 |
| Stammdaten | Büro | 2213 | 1561 → 2116 | 7 | 0 | 1764 | 7 / 288 / 1032 |
| Stammdaten | GF | 1948 | 2160 → 2141 | 5 | 0 | 2572 | 6 / 563 / 1261 |
| Material | Dispo | 2187 | 924 → 941 | 2 | 0 | 660 | 2 / 218 / 297 |
| Material | Büro | — | pas dans le menu du profil | — | — | — | — |
| Material | GF | 2004 | 964 → 979 | 2 | 0 | 886 | 2 / 227 / 311 |
| Wochenplan | Dispo | 2211 | 2011 → 1953 | 12 | POST rpc/verlauf_seite ×2 | 1087 | 4 / 532 / 786 |
| Wochenplan | Büro | 2173 | 1164 → 945 | 3 | 0 | 840 | 5 / 247 / 557 |
| Wochenplan | GF | 1907 | 1122 → 1058 | 3 | 0 | 1211 | 3 / 234 / 402 |
| Lohn | Dispo | — | pas dans le menu du profil | — | — | — | — |
| Lohn | Büro | — | pas dans le menu du profil | — | — | — | — |
| Lohn | GF | 2036 | 1330 → 1360 | 7 | 0 | 1032 | 9 / 364 / 995 |

Ko gz : le JS ARRIVE avant le menu dans les deux arbres ; avec l-perf, App + geteilt + stil partent pendant
la saisie du login (voulu, AuthGate), donc mon compteur après connexion ne les voit plus. Le chiffre honnête
du lot l-perf est celui de A.l-perf (Dispo 2533 → 2144 Ko gz avant « utilisable », −389). Je ne le republie pas.
Temps : ±200 ms d'une course à l'autre (même constat que A.l-perf). Aucun écran ne bouge au-delà du bruit avec l-perf,
sauf Wochenplan Büro (1164 → 945) et Stammdaten Büro (1561 → 2116), tous deux dans le bruit d'une course unique.

## Ce que la mesure dit (classé par ms ressenties)
1. **Team (tous profils) : 2,4 s, 25 requêtes à l'ouverture** (rpc team_*/dispo_* une par une, plus chatindex, fotos,
   chat:konv). C'est l'écran le plus lent pour les trois profils, et l-perf ne le touche pas.
2. **Wochenplan Dispo : 2,0 s contre 1,0 s pour Büro/GF.** 12 requêtes dont `verlauf_seite` ×2, `state:monatsabschluss`
   lu 3 fois (GET, eigen_viele, eigen_lesen), chunk `AssistentFrage` (64 Ko gz) tiré à l'ouverture, tâche longue 501–532 ms.
3. **Stammdaten Büro/GF : 2,1 s, 1764 / 2572 nœuds, tâches longues Σ 0,8–1,4 s.** `state:dispoprofiles` et
   `state:buerokonfig` lus 3 fois chacun, appel à la fonction edge `admin-accounts` à l'ouverture, `VerlaufView` tiré pour Büro.
   (Les 3 matrices de droits GF : PR-gf-l-04, chez A.u-app3 — pas refait.)
4. **Lecture en double systématique** : un GET groupé sur des clés, puis `app_state_eigen_viele_lesen` sur les MÊMES clés
   (Lohn, Stammdaten, Wochenplan). Couche src/lib → A.
5. **Lohn GF : 1,3 s, 9 tâches longues (Σ 0,8–1,0 s).** Material : < 1 s, sain.
- Démarrage : menu à 1,9–2,3 s partout, l-perf ne le déplace pas au-delà du bruit.
- **Artefact écarté** : la lecture de 8 Mo `dokumente_koepfe_stand_seit` vue dans les 10 s après le menu vient du monde
  de banc (`welt.mjs` met les lignes dans `positionen`, que `dokument_kopf_aus` ne retire pas ; l'app réelle a `tabellen`/`felder`, retirés).
  Ce n'est pas un défaut de l'app.

## POINT D'ARRÊT
Mesure de départ faite (prod 32j et +l-perf). Branche fusionnée avec la prod 32l @a8a8357607.
Suite : wagons ouverts par M3.chef-perf (voir bus) — Team, Wochenplan Dispo, Stammdaten, lecture double, tâches longues.
