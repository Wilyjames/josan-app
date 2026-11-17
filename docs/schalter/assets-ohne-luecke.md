# Interrupteur `ASSETS_OHNE_LUECKE` — déploiement sans coupure (fichiers du build précédent gardés, 404 propre)

17.11.2026, M6.DIAG. Mission de M6, suite au déploiement prod de 09:24Z (hf/1120 9ffa58e2d0).
- Où il vit : `vars` de `wrangler.jsonc` (production) et de `wrangler.staging.jsonc` (staging). Ce n'est PAS une clé
  d'app_config : il agit au déploiement et dans le Worker, avant que l'app tourne.
- Code : `workers/assets-tor.js` (la porte), `scripts/deploy-alte-assets.mjs` (la reprise), scripts npm `deploy*`.
- Banc : `src/__tests__/deploiement-sans-coupure-1117/a-serveur-alte-assets.test.js`.

## État
17.11.2026, décision M6 : `"an"` dans `wrangler.staging.jsonc` ET `wrangler.jsonc` (staging déployé d'abord).
Le banc ⑥ exige désormais « an » (acte de registre).

## Le constat
Après un déploiement, les `/assets/` du build précédent n'existent plus. Le repli SPA
(`not_found_handling: "single-page-application"`) répondait à `/assets/index-cv2uzlL9.js` par index.html, en 200.
Le navigateur refuse alors le module, et rien ne dit pourquoi.

## Ce que fait l'interrupteur
- `"aus"` (défaut) : comme avant. Un Worker tourne devant `/assets/*` :
  - il laisse passer le repli HTML tel quel ;
  - il donne à un vrai fichier les en-têtes que `public/_headers` lui donnait (immuable, nosniff). Cloudflare
    n'applique pas forcément `_headers` à une réponse de Worker.
  `scripts/deploy-alte-assets.mjs` ne reprend rien.
- `"an"` :
  1. **Reprise.** Avant `wrangler deploy`, les fichiers des DEUX builds précédents sont recopiés dans `dist/assets/`.
     Ils viennent du site en service : `BUILD_ASSETS` de son `/sw.js`, et son `/assets-geerbt.json`. Un fichier
     repris doit répondre 200, jamais en HTML. Sans liste lisible, le déploiement s'arrête : rien n'est publié à
     l'aveugle.
  2. **Porte.** Sous `/assets/`, une réponse HTML (le repli SPA) devient un 404 `text/plain`, `no-store`. Un vrai
     fichier sort avec `Cache-Control: public, max-age=31536000, immutable`.

## Allumer
1. Mettre `"ASSETS_OHNE_LUECKE": "an"` dans `wrangler.staging.jsonc`, puis lancer `npm run deploy:staging`.
2. Vérifier sur le staging :
   - un ancien chunk du build précédent répond 200 en JS ;
   - `/assets/inconnu-x.js` répond 404.
3. Faire de même dans `wrangler.jsonc`, puis lancer `npm run deploy`.

Au premier déploiement « an », le site en service n'a pas encore de `/assets-geerbt.json`. Seul le build en service
est repris : c'est normal.

## Éteindre
Remettre `"aus"` et redéployer. Les fichiers déjà repris disparaissent à ce déploiement-là, comme avant.

## Coûts et limites
- Un appel du Worker par requête `/assets/*` qui atteint le serveur. Les fichiers sont immuables : le navigateur et
  le Service Worker les gardent, donc ces appels sont rares.
- Taille mesurée au build local du 17.11 :
  - un build fait 129 fichiers sous `/assets/`, 26 Mo ;
  - avec 2 générations reprises : environ 390 fichiers et 80 Mo ;
  - plus gros fichier : 4,3 Mo.
  Les limites de Workers sont 20 000 fichiers et 25 Mio par fichier.
- Le `sw.js` du nouveau build ne cite pas les fichiers repris : le Service Worker ne les précharge pas, et son
  ménage les retire en premier.
