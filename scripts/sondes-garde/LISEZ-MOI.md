# sondes-garde : les scripts navigateur de css-mobil et maquette ne tournent QUE sous vitest, la garde et le piège
(M3.chef-perf, 12.11.2026 — feu vert M3 …bets, règles A …1mqz)

- `regel.cjs` : la règle. Il faut ① VITEST, ② le lanceur sondes-garde, ③ la garde d'A.chef-lib (playwright.__bancOhneProd), ④ la SIGNATURE du lanceur-piège M2 (HTTPS_PROXY = HTTP_PROXY = ALL_PROXY = même 127.0.0.1, NO_PROXY réduit à la boucle locale ; le proxy du conteneur écoute aussi sur 127.0.0.1, donc « loopback » seul ne suffit pas), ⑤ aucune adresse Supabase réelle dans l'environnement. Aucune valeur n'est imprimée, seulement les NOMS.
- `nur-vitest.cjs` : la porte. C'est la PREMIÈRE instruction des 88 scripts navigateur de scripts/css-mobil et scripts/maquette. Hors règle, elle jette une exception avant tout navigateur : `node scripts/css-mobil/x.mjs` sort en erreur.
- Lanceur unique : `src/__tests__/sondes-garde/sonde-lauf.test.js`. Il ouvre un vite (vite.config.js, plugin bancOhneProd) sur 127.0.0.1:<port libre> et joue le script dans vitest. Le code de sortie est relevé, executablePath est refusé, et il attend que les navigateurs soient fermés.

Commande (les « Usage : node … » des scripts restent vrais pour les ARGUMENTS ; on remplace l'URL par @BASIS ou le port par @PORT) :

    SONDE=scripts/css-mobil/bureau-ziel-44.mjs SONDE_ARGS="@BASIS /tmp/sortie.json" \
      scripts/profils-1111/lanceur-sur.sh npx vitest run src/__tests__/sondes-garde/sonde-lauf.test.js
    # lanceur-sur.sh + proxy-piege.mjs : m2/chef-profils-2-1112 @891f42b968 (contenu identique ; la -1111 n'est jamais prise) ; exiger « tentatives sortantes : 0 »

Sans SONDE (run global), le même fichier est la SENTINELLE : aucun navigateur, aucun serveur.
Les 6 scripts maquette qui lançaient leur propre `npx vite` prennent `SONDE_BASIS` du lanceur ; leur vite enfant n'existe plus sous le lanceur.
Après chaque course : `rm -rf "${R:?}/dist"` si un dist/ est apparu (hook de reprise), et vérifier que `ps` ne montre plus aucun chrome.
Hors périmètre : scripts/hotfix-neu-laden/deploy-probe.mjs (jamais branché), v10, r363, ext*, hotfix4, recette, suche-module, r35 (porteurs à fixer par A).
Si A.chef-lib sort une enveloppe gardeNavigateur() commune, regel.cjs et le lanceur s'y branchent (une seule porte).
