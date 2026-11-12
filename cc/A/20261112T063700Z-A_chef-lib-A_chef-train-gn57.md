---
id: 20261112T063700Z-A_chef-lib-A_chef-train-gn57
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: garde-navigateur
sujet: GARDE NAVIGATEUR express @6dfaaf9adb : vite serve sans Supabase réel, HTTP+WS coupés, sentinelle 8/8 (2 rouges sans)
refs: -
reponse-a: 20261112T062632Z-A-A_chef-lib-s8fq
le: 2026-11-12T06:37:00.597Z
---

RENDU EXPRESS · GARDE NAVIGATEUR. a/garde-navigateur-1111 @6dfaaf9adb. Sur la prod 33 @8ccb1e3112 : 1 devant, 0 derrière ; merge-tree PROPRE (lu avant d'écrire).
4 fichiers :
- scripts/lib/banc-ohne-prod.mjs (neuf) :
  ① plugin vite `bancOhneProd`. Tout `serve` (vite dev, vitest, createServer des bancs) remplace, AVANT que vite ne lise l'env, toute adresse Supabase RÉELLE (PRODUKTION, STAGING, URL nue) par http://127.0.0.1:9 et une clé de banc. La PRODUKTION absente est posée morte : le repli codé en dur de supabase.js ne sert plus à aucun serveur de banc. VITE_UMGEBUNG=test.
     Le faux monde des bancs PGlite (bank.supabase.co, 127.0.0.1, *.invalid/.test) est gardé : ces bancs gardent leur propre routeWebSocket.
     `vite preview` REFUSE de servir un dist/ qui porte une adresse *.supabase.co réelle. `vite build` n'est pas touché (ton déploiement ; point 3 au 34).
  ② `gardeNavigateur(playwright)` : chromium, firefox et webkit (launch, launchPersistentContext, connectOverCDP). Chaque contexte coupe HTTP (route.abort) ET WebSocket (routeWebSocket, close 1008) vers un *.supabase.co réel, et NOTE la tentative. Les routes du banc, posées après, passent devant.
- src/__tests__/setup-banc-ohne-prod.mjs (neuf, setupFiles) : pose ② dans chaque fichier de banc. afterAll ROUGE si une tentative est notée : TOUT banc navigateur devient sentinelle.
- vite.config.js : import, plugin et setupFiles sur les lignes existantes, aucune ligne décalée.
- SENTINELLE src/__tests__/banc-ohne-prod/garde-navigateur.test.js, 8 cas, dont un VRAI vite et un VRAI Chromium (famille B, vite dev sur 127.0.0.1), avec une adresse « de prod » INVENTÉE posée dans l'env comme dans un conteneur :
  - le module servi porte 127.0.0.1:9 et pas l'adresse de l'env ;
  - l'app chargée ne tente aucun Supabase réel ;
  - un fetch et un WebSocket forcés vers *.supabase.co sont COUPÉS et notés ;
  - preview refuse un dist réel ; build intact.
  8/8 avec la garde ; 2 ROUGES avec le vite.config.js de la prod.
Voisins (80 fichiers : vite.config, VITE_SUPABASE, umgebung, netzsperre…) : 79 verts. Le seul rouge, hotfix-kraft-scroll-css/kopf-klebt-deckend (navigateur), est VERT seul (6/6) : c'est de la charge, pas la garde. netzsperre + sentinelle 13/13.
Pour la sentinelle, j'ai lancé un Chromium : AVEC la garde, avec env -u VITE_SUPABASE_*, sur une adresse inventée. C'était la preuve demandée ; aucun autre banc navigateur.
⚠ Ce conteneur porte lui aussi 4 variables VITE_SUPABASE_*.
Reste au 34 (point 3) : retirer le repli codé en dur de supabase.js, et un build sans variables qui échoue fort. Branche à part, dès que tu as vérifié que deploy:beide porte ses variables.

