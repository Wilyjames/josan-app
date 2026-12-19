# Mesure à froid « Mein digitaler Zwilling » — faux Supabase local (V2-MZ, 19.12.2026)

`messen.mjs` : build factice servi en local, Chromium, connexion **chefin**, clic sur « Mein digitaler Zwilling » **dès que le
bouton du menu apparaît**, contexte neuf à chaque tour, médiane de N. Le Supabase est un FAUX local : HTTPS auto-signé,
HTTP/1.1, données inventées, toutes les lectures répondent vide (l'écran affiche donc « nicht gelesen »). Aucun hôte réel,
aucune paie lue (les fichiers de dist dont le nom contient « lohn » sont refusés par le surveillant et non servis).

## Préparer (une fois, NE PAS committer les clés)
```
cd docs/plan-1217/outils/mesure
openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 2 -subj "/CN=faux.supabase.co" -addext "subjectAltName=DNS:faux.supabase.co"
openssl x509 -in cert.pem -pubkey -noout | openssl pkey -pubin -outform der | openssl dgst -sha256 -binary | base64 > spki.txt
```
Chromium ne fait confiance qu'à CETTE clé (`--ignore-certificate-errors-spki-list`) ; le proxy de l'environnement reste en
place, avec des exceptions pour `faux.supabase.co` et `*.localhost` seulement.

## Build factice
```
NODE_ENV=production VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=faux \
VITE_SUPABASE_URL_STAGING=https://faux.supabase.co VITE_SUPABASE_KEY_STAGING=faux \
VITE_SUPABASE_URL_PRODUKTION=https://faux.supabase.co VITE_SUPABASE_KEY_PRODUKTION=faux \
npx vite build --outDir <dist> --emptyOutDir
```
L'app est servie sur `http://bank.staging.localhost:<port>` (la garde d'hôte refuse 127.0.0.1).

## Lancer (depuis la racine du dépôt, sous le surveillant de paie)
```
TZ=UTC node --import <wache>/paie-garde.wache.mjs docs/plan-1217/outils/mesure/messen.mjs <dist> <aus|an> <1280|390> [n=5]
```
- défaut : Fast 3G (562,5 ms, 1,6 Mbit/s ×0,9) + CPU ×4 ;
- `OHNE_NETZ=1` : CPU ×4 seul (protocole de P, réseau local) ; `OHNE_DROSSEL=1` : rien ;
- `DEBUG=1` : requêtes après le clic, texte de l'écran ; `MZWARTE=<ms>`, `WARTE=<ms>` : délais.
Sortie (stdout) : `{ menuMedian, mzMedian, tours:[{ menuMs, mzMs, jsNachKlick:[[ms, fichier, octets]] }] }`.
`mzMs` = du clic jusqu'à la fin de `zwilling_mein_zwilling_profil_lesen` (ou `tagesbericht_mein_zwilling_lesen`) ET
l'écran peint (`[data-anker^="mein-zwilling"]`). La clé testée par `an` est `perf:zwilling_vorrang_1219` (à adapter).

Limite : le faux backend répond vide et vite ; il ne reproduit pas la charge serveur de la boot-bank (mesure de P : 9,5 s).
