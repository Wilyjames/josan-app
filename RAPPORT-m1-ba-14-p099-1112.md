# RAPPORT M1.ba-14 — garde navigateur des 4 bancs p099 (12.11.2026)

Branche `m1/ba-14-p099-garde-1112`, tirée de la prod @ed6b4c7ad0 (express 33b). Ligne donnée par M1 (08:09Z), annoncée « pris » sur le bus (20261112T081533Z-M1_ba-14-A-obec). Modèle : p047 de M1.ba-02 (@4abd4751e5). Aucun fichier de l'app touché.

| banc | avant | après |
|---|---|---|
| parcours-099-1111/fuehrerschein-formular-telefon | Chromium COMPLET (`executablePath` /opt/pw-browsers/chromium), WebSocket ouverts, `define` ignoré par rolldown 1.x (au premier niveau : « Invalid key define ») | headless-shell par défaut, `ctx.routeWebSocket(/.*/, ws => ws.close())`, `transform.define` (efficace) avec TOUTES les VITE_SUPABASE_* à `undefined` (6 noms connus + toute clé ^VITE_SUPABASE_ du conteneur), + 1 vérif : aucune valeur VITE_SUPABASE_* du conteneur dans le paquet |
| parcours-099-1111/fuehrerschein-geprueft-von | idem | idem |
| rev-fuhrpark-1111/p099-fuehrerschein-formular-telefon | idem | idem |
| rev-fuhrpark-1111/p099-fuehrerschein-geprueft-von | idem | idem |

## Preuve

- (a) garde @6dfaaf9adb dans l'arbre (`git merge-base --is-ancestor`) ; (b) lancés par vitest (setupFiles de vite.config.js) ; (c) les VITE_SUPABASE_* retirées (les 6 du lanceur + les 4 présentes dans le conteneur, par env -u).
- Sous le lanceur-piège de M2 (`m2/chef-profils-2-1111:scripts/profils-1111/lanceur-sur.sh`, gardé hors dépôt) : **4/4 fichiers, 14/14 verts, tentatives sortantes : 0**.
- Pas de rouge « avant » rejoué : il faudrait relancer le chrome complet, ce qui est interdit (p047 en avait mesuré 39 sorties).
- Limite : la vérif « aucune valeur dans le paquet » est triviale quand l'env est vidé ; elle mord si le banc est lancé sans env -u.
- `define` devenu efficace : NODE_ENV production, DEV false, PROD true dans le paquet (ce que l'auteur voulait). Les 10 assertions d'origine restent vertes.

## POINT D'ARRÊT

Livré ; WAGON au 34 (RENDU à A). Ligne suivante : à demander à M1.

## Correctif (12.11.2026, accord de M1 09:56Z) : adresses mortes, jamais `undefined`

Les VITE_SUPABASE_* du paquet valent désormais les adresses MORTES de `scripts/lib/banc-ohne-prod.mjs` (FAUX_URL / FAUX_KEY, règle d'A.chef-lib). Avec `undefined`, `src/supabase.js` retombait sur la prod écrite en dur ; le réseau était coupé et la course passait sous le piège, mais ce n'était pas conforme. La vérification « garde » ignore les valeurs mortes que banc-ohne-prod pose lui-même sous vitest. Sous le piège (garde @6dfaaf9adb, vitest, env -u) : 4/4 fichiers, 14/14 verts, tentatives sortantes : 0.
