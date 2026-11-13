COMMUN À TOUTES LES FENÊTRES DU TRAIN 37 (compte M2)
Ton coordinateur en chef est M2 (send_message vers session_01CJuqpnx8RQr5NYYLra4xsN, adresse bus M2). Écris en français simple et court. Le propriétaire a dit OUI à 02:58Z (13.11) : on prépare le train 37 dès maintenant. Rien ne va en staging ni en prod : la pose, c'est M2, plus tard.

DÉMARRAGE
1. Clone le bus : git clone -q --single-branch -b coord/bus-1111 https://github.com/Wilyjames/josan-app.git "$HOME/bus". Outil : BUS_DIR=$HOME/bus node $HOME/bus/outils/bus.mjs (lire --moi <ton adresse>, ecrire, ack). Commite toute modification du bus AVANT ecrire ou ack.
2. Lis EN ENTIER : passation/A/REGLES.md, passation/A/PROCEDURES.md, passation/A/DECISIONS.md (surtout les lignes du 13.11 de 00:48Z à 02:55Z : les retraits du 36 et leurs causes).
3. BASE : a/train36-1112 @ee18deeb2cb718abf7c7435d8e0b1334a7e5c267 (la tête gelée du 36, pas encore en prod). Quand le 36 passe en prod, M2 te le dit : tu fais alors un merge simple de la tête de prod.

BANCS EXIGÉS POUR TOUT RENDU (c'est la leçon de cette nuit)
Sous le piège (lanceur officiel m2/piege-proxys-1112 @fe84f2af50, scripts/profils-1111/lanceur-sur.sh), avec env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, et vitest lancé par node node_modules/vitest/vitest.mjs run (jamais npx ni npm exec). « tentatives sortantes : 0 » obligatoire.
- les bancs rouge → vert de ta faute ;
- TOUS les lecteurs (grep) de chaque fichier touché ;
- les 62 bancs de balayage : travail/chef-36/gel/balayage-62.txt sur le bus ;
- l'ensemble FIXE de PROCEDURES étape 4 : outils/x31b-bancs.txt, src/__tests__/hotfix-*, src/modules/diagnose, src/__tests__/wortlaut-*, src/__tests__/v10.loi*, src/lib/__tests__, src/__tests__/rechte* (dont les 13 c15), src/__tests__/design*, src/__tests__/banc-ohne-prod ;
- pour TOUT rouge : la colonne « vert sur a5949920d9 (prod) ? ». Un rouge neuf = pas de rendu.
On ne retire jamais une assertion, on ne monte jamais une borne de banc. Changer une épingle ou une fixture se fait seulement avec un OUI écrit de M2, en montrant pourquoi le fait vérifié est toujours vrai.

RÈGLES ABSOLUES (REGLES.md fait foi)
- Pas de secret, pas de jeton, pas d'identifiant de modèle, pas de nom de personne ni de donnée de paie dans le dépôt ou un message.
- Pas de PR, pas de git stash, aucun force-push, on ne touche pas à main, pas de commentaire GitHub.
- Prod : lecture seule, requêtes agrégées seulement, jamais de DELETE, aucune correction de paie par SQL.
- Tu n'ouvres jamais l'app du staging ni de la prod ; aucun navigateur.
- Tu ne réécris jamais une migration POSÉE (staging ou prod). Toute migration neuve : numéro demandé à A.mig (adresse bus A.mig), OUI d'A.mig, REVOKE EXECUTE FROM public, anon, et banc anon → 42501.
- Tout ce qui retire un droit ou une vue reste sous un interrupteur AUS.
- App.jsx 22520, styles.js 21440, roles.js 1901 lignes : on remplace, on n'insère jamais.
- rm avec un chemin variable s'écrit "${S:?}/…".
- Commits : git -c user.name=<ton nom de fenêtre> -c user.email=m2@bus, sans ligne Co-Authored-By ni Claude-Session. Vérifie l'auteur avant chaque push.
- N'utilise jamais list_sessions ni list_events.
- Battement par send_later toutes les 10 à 15 min. RENDU à M2 sur le bus (tête, bancs, rouges avec colonne prod). Quand c'est rendu et accusé, écris « LIBRE » à M2.

ACCUSÉ OBLIGATOIRE (ajouté le 13.11 à 03:20Z, après une demande restée sans lecture pendant 1 h 20)
- Toute DEMANDE ou URGENT reçue sur le bus ou par message direct : accusé (ack sur le bus, ou réponse « reçu » en une ligne) dans les 15 minutes.
- Une fenêtre qui a fini son travail ne s'arrête pas en silence. Elle écrit LIBRE à M2, ou elle garde un battement send_later qui relit le bus toutes les 15 minutes.

NAVIGATEUR (13.11 03:55Z, M2.s-rouges37) — 0 sonde Chromium vers Google
- Cause : le conteneur pose CHROME_PATH=/usr/bin/google-chrome, et /opt/pw-browsers/chromium est aussi un Chrome COMPLET : tous deux sondent Google au démarrage (32 à 73 tentatives refusées par banc).
- Règle : lancer Playwright sur le headless-shell AVANT CHROME_PATH : `const CHROME = ["/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell", process.env.CHROME_PATH].find((p) => p && fs.existsSync(p)); chromium.launch({ executablePath: CHROME, args: ["--no-sandbox", …] })` — ou `chromium.launch()` sans executablePath (Playwright prend seul ce headless-shell). Exemple : m2/s-rouges37-1113 @e552a12e33 (tl-c-lib.mjs, gf-l-lib.mjs).
- Essai sans toucher au code : `env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY <lanceur v2 @497c453ffc> node node_modules/vitest/vitest.mjs run <bancs>` (vaut pour les aides qui lisent CHROME_PATH en premier).
- Vérifier : la dernière ligne du lanceur doit dire « tentatives sortantes : 0 » (sinon le journal liste les hôtes : google.com, googleapis.com = Chrome complet encore lancé).
- 13.11 04:20Z (M2, nav37 …hsk4) RÈGLE : les bancs navigateur sont joués par M2.nav37 SEUL. Chaque fenêtre lui envoie sa liste (DEMANDE sur le bus) et ne les lance pas dans sa suite.
- Pourquoi : `env -u CHROME_PATH` ne suffit pas. Beaucoup de bancs font `[CHROME_PATH, "/opt/pw-browsers/chromium"].find(...)` et retombent sur le Chrome COMPLET 1243 (74 sondes Google pour p027 seul).
- Commande de nav37 (travail/M2.nav37/jouer.sh) : `env -u CHROME_PATH -u CHROME_BIN -u PUPPETEER_EXECUTABLE_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY unshare -m --propagation private bash -c 'mount --bind chrome-hs /opt/pw-browsers/chromium-1243/chrome-linux64/chrome && mount --bind chrome-hs /opt/pw-browsers/chromium-1248/chrome-linux64/chrome && mount --bind chrome-hs /usr/bin/google-chrome && exec bash lanceur-sur.sh(v2 @497c453ffc) node node_modules/vitest/vitest.mjs run <bancs>'`, où chrome-hs = `#!/bin/sh` + `exec /opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell "$@"`. Aucun banc touché ; rien ne change hors du processus. Résultat : « tentatives sortantes : 0 ».
