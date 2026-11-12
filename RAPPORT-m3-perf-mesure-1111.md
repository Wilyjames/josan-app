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

## POINT D'ARRÊT — M3.chef-perf (12.11 ~08:00Z, passation à M2)
Prod = la 33a @bcf6e6d236 (garde @6dfaaf9adb dedans). Train 34 en montage : A.chef-train, a/train34-1112.

### Wagons perf (RENDU WAGON …tpev à A.chef-train), branches fusionnées avec la 33a et poussées
| wagon | branche @tête | état |
|---|---|---|
| perf-team | m3/perf-team-1111 @c046c1f6d2 | dispoteam + chat + lecteurs : 181 fichiers verts (1 sauté, déjà en prod) ; 6 bancs navigateur verts sous piège N=0. Seul rouge : p047 ①, préexistant, porté par M1.ba-02 (m1/ba-02-rot-p047-1111 @4abd4751e5) |
| perf-plan | m3/perf-plan-1111 @1128857047 | 140 fichiers et 1912 tests verts ; rev-1111-spaete-ki-antwort-browser 6/6, N=0. Le banc de la FAUTE perf-plan-1 est chez A.chef-uniques (a/chef-uniques-perfplan-1111 @1b620c18a9) |
| perf-stamm | ne part PAS seul : a/chef-uniques-perfstamm-1111 (wagon jusqu'à @134cb54a35 + FAUTE perf-stamm-01) | stamm-oeffnen-browser 9/9 avec la FAUTE, N=0 |
| perf-rendu | m3/perf-rendu-1111 @2774f13a21 | 15 fichiers et 151 tests verts ; zentraleband-browser 2/2, N=0 |
| perf-double | m3/perf-double-1111 @8de5e001b3 | FAUTE pour A (docs/m3-perf-double-1111/ : patch + banc .txt), aucun test sur la branche |

### sondes-garde (RENDU WAGON …f3h9 ; DEMANDE A.chef-train …b8nt, échéance 09:00Z)
- m3/sondes-garde-1111 @830b7a7229 (poussée) = a/train34-1112 @e11bc08d15 fusionnée. 6 conflits maquette résolus : porte nur-vitest d'abord, puis ../lib/playwright-garde.mjs, puis SONDE_BASIS. Les 24 scripts navigateur hors de la liste figée (17 + 7 dans maquette/captures) passent aussi par l'enveloppe et la porte. Sentinelle récursive : 95 scripts.
- Fait : sentinelle + enveloppe-sondes 11/11 sous piège, N=0. merge-tree propre avec a/train34-1112.
- EN COURS : essais par type sous piège + lecteurs. Commande : script docs/m3-perf-mesure-1111/outils/sg2.sh (chemins du conteneur à adapter), c.-à-d. :
  `cd <arbre sondes-garde> ; PIEGE_LOG=… SONDE=<script> SONDE_ARGS="@BASIS <sortie>" bash lanceur-sur.sh npx vitest run src/__tests__/sondes-garde/sonde-lauf.test.js` pour bureau-ziel-44.mjs, ma-c2-suche.cjs et maquette/team-breiten.mjs ; puis les lecteurs : tests de src/ qui citent scripts/(css-mobil|maquette)/ (sans navigateur).
- PROCHAINE ÉTAPE : RENDU à A.chef-train, en réponse à …b8nt, avec la tête, le merge-tree et les chiffres.

### Fenêtres T (FILE commune, validée par le propriétaire)
| fenêtre | session | branche | état |
|---|---|---|---|
| M3.t27 | session_01XpNVG7DRqK1kQHjGc4ogAf | m3/t27-1112 | en cours |
| M3.t28 | session_01XpNVG74x62aBmmRMxLYxaH | m3/t28-1112 | en cours ; PREUVE T28-1 (rien à faire dans lib), FAUTE T28-2 à A |
| M3.t29 | session_01XpNVG2vK5TzsTaALFuZuJC | m3/t29-1112 | en cours |
| M3.t30 | session_01XpNVG6ad1nrdtb522NdnWZ | m3/t30-1112 @73cfbb827f | RENDU, relayé à A (…jli2) ; FAUTE T30-1 …cufy chez A ; à archiver après la passation |
Brief des fenêtres T : docs/m3-perf-mesure-1111/outils/bloc-fenetres-T.md, plus le concept.

### Intérim (après les lignes T)
- Recompte fait : wortlaut-477 ⑦ et sim5-t6u-16 ⑨ sont VERTS sur la 33a (3 courses, 54/54) ; envoyé à M3 (…j0qy).
- Ligne de base vitesse du 34 sur la 33a : PAS ENCORE MESURÉE.
  - Méthode : arbre 33a, plus scripts/r33/boot-bank/ de cette branche, plus src/__tests__/sondes-garde/sonde-lauf.test.js (de m3/sondes-garde-1111), non commité.
  - Commande : `SONDE=scripts/r33/boot-bank/bank.mjs SONDE_ARGS="--dist <tmp> [--neu-bauen] --rollen <einsatzleiter|verwaltung|chefin> --cpu 4 --vor-klick-ms 10000 --pfad <view:stamm|view:material|view:plan|view:lohnauto|anker:dispoteam.kopf> --json <out>" TZ=Europe/Berlin bash lanceur-sur.sh npx vitest run src/__tests__/sondes-garde/sonde-lauf.test.js`
  - 3 rôles × 5 écrans, médiane de 3 pour un temps. Comparer au tableau de départ ci-dessus.

### Ouvert chez A
- verdicts des wagons au montage du 34 ;
- FAUTE perf-plan-1 (A.chef-uniques), FAUTE lecture double (A, …f44q) ;
- FAUTE T28-2, FAUTE T30-1 ;
- porteurs des scripts navigateur hors M3 (v10, r363, ext*, hotfix4, recette, suche-module, r35 ; deploy-probe jamais branché).

### Outils (docs/m3-perf-mesure-1111/outils/)
- lauf.sh : 15 courses de banc ;
- nav2.sh : un banc navigateur sous garde + piège ;
- leser.sh : liste des lecteurs d'une branche ;
- rejeu34.sh : rejeu module + lecteurs + navigateur sous piège ;
- zr3.sh : listes explicites sans navigateur ;
- tab*.mjs : tableaux ;
- bloc-fenetres-*.md : briefs.
- Le lanceur-piège est chez M2 : m2/chef-profils-2-1111:scripts/profils-1111/lanceur-sur.sh + proxy-piege.mjs.

### MISE À JOUR 08:01Z
- Prod = express 33b @ed6b4c7ad0, fusionnée dans les 5 branches (merge-tree propre), toutes poussées : perf-team @5d85b82050, perf-plan @76e8b59bcc, perf-rendu @581592e6cd, perf-double @d0b2722f29, sondes-garde @64ef023690.
- sondes-garde : FAIT, RENDU à A.chef-train …o22w, en réponse à …b8nt. Sous piège, N=0 partout : sentinelle + enveloppe 11/11, mjs vert, maquette vert, cjs ma-c2-suche sortie 1 par sa propre mesure CSS (« rouges 1 », écran MA Suche) ; lecteurs 60/60.
- T30 : RENDU relayé à A (…jli2), fenêtre archivée. T28 : RENDU relayé à A (…kgzz, incident p067 sans piège déclaré), archivage après son UEBERGABE. T27, T29 : en cours (UEBERGABE attendus).
- Il reste : relire et relayer T27 et T29 ; ligne de base vitesse sur la prod.

### MISE À JOUR 08:08Z — fenêtres T livrées et ARCHIVÉES
- T27 : m3/t27-1112 @80b2064f98, RENDU …pji5, FAUTE T27-1 …ytcm. À décider : passer les 4 tables concurrentes à statusWort (des mots d'écran changent).
- T28 : m3/t28-1112 @1998ea2626, RENDU …kgzz, PREUVE T28-1 …tohs, FAUTE T28-2 …yl70.
- T29 : m3/t29-1112 @6f02f1fb4e, RENDU …6rkn, FAUTE T29-1 …k5tg (à poser APRÈS ou AVEC la branche). À décider : le geste « retirer » (FAUTES App.jsx).
- T30 : m3/t30-1112 @73cfbb827f, RENDU …jli2, FAUTE T30-1 …cufy.
Aucune fenêtre vivante dans le compte M3 côté chef-perf. Reste : la ligne de base vitesse sur la prod (méthode plus haut).

### 08:12Z — LIGNE DE BASE VITESSE DU 34 : EN COURS
- Arbre : prod express 33b @ed6b4c7ad0, plus scripts/r33/boot-bank/ de cette branche (@99f3560ab5 : le build sous vitest passe en NODE_ENV=production, MAX_ASSETS inchangé), plus le lanceur sondes-garde (non suivi). GARDE-OK.
- Script : docs/m3-perf-mesure-1111/outils/base34.sh. 3 passes × 3 profils × 5 écrans, sous lanceur-piège. Chaque JSON est poussé au fil de l'eau dans docs/m3-perf-mesure-1111/base34-ed6b4c7ad0/l<passe>/.
- Course d'essai (Dispo, Wochenplan) : verte, tentatives sortantes 0.
- Pour reprendre : relancer base34.sh depuis la passe/case manquante. Ensuite, tableau des médianes avec outils/tab2.mjs (adapter les chemins) et publication à M3 (avant = la prod).

### 08:22Z — LIGNE DE BASE EN PAUSE (règle durcie A …dw0m)
- 8 des 15 cases de la passe 1 sont faites et poussées (base34-ed6b4c7ad0/l1). Toutes sous vitest, garde, env -u et piège : tentatives sortantes 0, chrome 0.
- Mise en PAUSE à 08:21Z : bank.mjs sert un BUILD LOCAL (clés bidon, refusé s'il porte un hôte réel) sur 127.0.0.1 ; ce n'est pas un vite de dev. J'attends l'accord de M3 sur cette forme. Rien ne tourne ; le dist est effacé.
- Pour reprendre : base34.sh en sautant les 8 cases faites (l1 : Dispo ×5, Büro team/stamm/material).

### 08:25Z — LIGNE DE BASE en VITE DEV (consigne M3 08:22Z)
- Les 8 cases en build servi sont HORS RÈGLE et non publiées (docs/m3-perf-mesure-1111/HORS-REGLE-base34-build-ed6b4c7ad0/).
- bank.mjs @f07727d6df : option --vite-dev. Aucun build, aucun dist servi : un vite de développement sur 127.0.0.1, clés bidon posées avant son démarrage, monde PGlite. Chiffres RELATIFS (modules non groupés) ; les Ko gz statiques valent 0 dans ce mode.
- Essai (Dispo, Wochenplan) : vert, N=0. Série en cours : outils/base34dev.sh (3 passes × 15), JSON poussés dans docs/m3-perf-mesure-1111/base34-vitedev-ed6b4c7ad0/.
- DEMANDE à A …itcr : autoriser la forme build local (chiffres vrais). Rien ne tourne en build avant son OUI.

### 09:47Z — LIGNE DE BASE RELATIVE DU 34 : FAITE
- 45 courses (3 passes × 3 profils × 5 écrans) en vite dev sur la prod express 33b @ed6b4c7ad0. N=0 partout, chrome 0. Tableau des médianes : docs/m3-perf-mesure-1111/base34-vitedev-ed6b4c7ad0/TABLEAU.md.
- La série tourne en PREMIER PLAN par tranches de moins de 10 min : les tâches de fond meurent à la fin du tour, et le conteneur a été repris deux fois.
- Ouvert : DEMANDE à A …itcr (forme build pour des chiffres absolus). perf-double : A.chef-train …1180 le renvoie au 35. Il faut une branche qui applique le patch (src/lib + src/supabase.js, domaine d'A.chef-lib), avec un vrai banc .test.js rouge avant et vert après.

## POINT D'ARRÊT — 10:10Z
- Concepts : docs/m3-perf-mesure-1111/CONCEPTS-vitesse-34.md (W1, W2, W3). W3 est fait sur m3/perf-team-rendu-1112 @438012487e : bancs verts, gain non démontré en vite dev.
- En attente : le OUI d'A à …itcr (mesure W3 en build), la consigne de M3 sur W1 et W2, perf-double au 35 (A.chef-lib ou JETON).
- Bus : M1.ba-14 a pris les aides navigateur de la prod (harnisch, tank-buehne, _buehne, _browser, chromePfad). M3.chef-perf ne tient aucun de ces fichiers.
- Prod @41e9dfc9f7, sans changement. dist/ supprimé.
- Pour reprendre : lire CONCEPTS, puis la section « POINT D'ARRÊT » de CONCEPTS ; ne lancer aucun navigateur hors vitest et sans piège ; ne servir aucun build.
