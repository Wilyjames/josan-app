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

## Wagons rendus à A (12.11, ~01:17Z)
| wagon | branche @tête | gain mesuré (local, boot-bank, CPU×4, RTT 250, médiane de 3) | dépend de | interrupteur |
|---|---|---|---|---|
| perf-team | m3/perf-team-1111 @0607d0f201 | Team, état prod frische EIN : 22 → 5 requêtes ; Dispo 2063 → 1370 ms, Büro 2043 → 1302, GF 1963 → 1316 | migration 20261111431000 (staging/prod par A) | lesen:team_buendel AUS |
| perf-plan | m3/perf-plan-1111 @ff23a9f665 | Wochenplan Dispo 1966 → 1514 ms (1383 avec 2 FAUTES App.jsx / verlaufTabelle.js), 12 → 10 req, 73 → 10 Ko gz | FAUTES perf-plan-1/2 ; BA-07 F2 (texte d'aide de la coquille) | aucun |
| perf-stamm | m3/perf-stamm-1111 @88b575aac9 | Stammdaten Büro 2243 → 1586 ms (1261 EIN), GF 2159 → 1387 ; nœuds Büro 1764 → 1389 (EIN) | FAUTE perf-stamm-01 (App.jsx, 9 lignes) | stamm:faul AUS |
| perf-rendu-1 | m3/perf-rendu-1111 @37f30a8ac9 | tâche longue d'ouverture : Stammdaten GF 606 → 419 ms, Wochenplan Dispo 499 → 307, Lohn GF 384 → 292 | — | aucun |
| perf-double | m3/perf-double-1111 @c8cdbc90f1 | parts eigen lues en série par tournée : 59 → 22, attente 15,2 → 5,6 s | FAUTE perf lecture double (src/supabase.js, kvEigen.js, eigenVorab.js) | aucun (garde « leer → false » proposée) |
Chaque gain qui dépend d'une FAUTE se date de sa fonte : à remesurer sur l'arbre fusionné.
Mesuré, non corrigé (rendu à A) : lohn/nachweis.js:245 137 ms (paie) ; KommVollbild.jsx:78 95 ms (hotfix KOMM-12) ; KommTeam.jsx:367 32 ms.
Écarté, chiffres à l'appui : :has() et invalidation par le haut sur Stammdaten (le style suit les 4 vagues de données).

## POINT D'ARRÊT
5 wagons rendus à A. Fenêtres archivées : perf-team, perf-stamm, perf-rendu, perf-double. Ouverte en attente : M3.perf-plan (VERDICT FAUTES + BA-07).
Suite de M3.chef-perf : VERDICTS de A ; à chaque fonte, remesure de l'écran sur l'arbre fusionné (outil de cette branche) et passage des .rouge en .test.

## RÈGLE NAVIGATEUR (M3, 12.11 …8eg9) — appliquée
Clés Supabase bidon au build (URL/KEY STAGING = bank.supabase.co, PRODUKTION et VITE_SUPABASE_URL = http://127.0.0.1:9 / bidon), toute requête non locale coupée (route → abort, compteur `fremd`), tout WebSocket intercepté (routeWebSocket), et garde : le banc refuse de servir un build qui porte un hôte Supabase réel.
Constat honnête : les builds du 11.11 (21:52–23:25Z) avaient la vraie URL PROD dans le bundle (prise dans l'environnement de la machine) ; elle n'a jamais servi : l'app tournait sous bank.staging.localhost (config staging = bank.supabase.co), `fremd` = 0 sur les 30 courses, WebSocket interceptés. Builds effacés le 12.11 ~06:15Z. Aucun navigateur lancé par M3.chef-perf ni ses fenêtres après 04:25Z.

## FEU VERT NAVIGATEUR (A …dtsn / M3 …8swk), 12.11 06:47–06:55Z — preuves
Arbres de test LOCAUX (garde fusionnée, jamais poussée) ; env -u VITE_SUPABASE_* + bidon ; un fichier à la fois.
- prod 8ccb1e3112 + garde = 6dfaaf9adb : `git merge-base --is-ancestor 6dfaaf9adb HEAD && echo GARDE-OK` → GARDE-OK 6dfaaf9adb
- m3/perf-team-1111 + garde → GARDE-OK 3d67c9de4c
- m3/perf-stamm-1111 + garde → GARDE-OK a0b9cacdd2 ; + FAUTE perf-stamm-01 → GARDE-OK ec8185ea93
- m3/perf-rendu-1111 + garde → GARDE-OK 6f26bd3411
Résultats :
- p047-team-schirm-browser : prod+garde 1 rouge (①) / 2 ; perf-team+garde 1 rouge (①) / 2, même message. → rouge PRÉEXISTANT en prod, pas causé par le wagon. Cause : à l'ouverture de Team (bureau 1366×768, Verwaltung), `[data-anker=team.rail.chats]` est dans le DOM, aria-current, mais caché pendant 30 s au premier passage ; vu au second.
- stamm-oeffnen-browser : wagon seul 5 rouges / 9 (le banc mesure la FAUTE App.jsx) ; wagon + FAUTE perf-stamm-01 : 9/9. → banc de FAUTE ; il voyage déjà avec elle sur a/chef-uniques-perfstamm-1111 (qui contient le wagon).
- perf-rendu-1111-zentraleband-browser : 2/2.
Aucun processus chrome restant après chaque course.

## Reprise conforme aux décisions A …1mqz (12.11 06:58–07:04Z)
Un fichier à la fois, par vitest (`npx vitest run <fichier>`). L'arbre local contient la garde (is-ancestor → GARDE-OK). Lanceur-piège M2 (m2/chef-profils-2-1111 @dbe02f51c0, lanceur-sur.sh) : env -u des VITE_SUPABASE_*, puis clés bidon, proxy-piège. dist/ supprimé avant et après.
- p047-team-schirm-browser :
  - prod + garde (GARDE-OK 6dfaaf9adb) : ① rouge, tentatives sortantes **39** ;
  - perf-team + garde (GARDE-OK 2f2489ef80) : ① rouge, tentatives sortantes **38** ;
  - les tentatives vont toutes vers des hôtes Google (accounts, www, content-autofill, update, android.clients) ; 0 vers Supabase. Le piège les a toutes refusées.
  - Cause : le banc (déjà en prod) lance le Chromium COMPLET (`executablePath` /opt/pw-browsers/chromium), qui sort tout seul (constat M2). N≠0, donc ce banc n'est PAS conforme en l'état.
- stamm-oeffnen-browser, wagon + FAUTE perf-stamm-01 + garde (GARDE-OK c6bd1fcf77) : 9/9, tentatives sortantes **0**.
- perf-rendu-1111-zentraleband-browser + garde (GARDE-OK b88f124068) : 2/2, tentatives sortantes **0**.
Antérieur, sans piège : p047 joué à ~06:24Z (dans la suite dispoteam) et à 06:47–06:50Z (isolé). Dans ces deux courses, le Chromium complet a pu joindre les hôtes Google ci-dessus par le proxy du conteneur. Aucune adresse Supabase réelle n'était dans l'environnement (bidon).
