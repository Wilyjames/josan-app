# RAPPORT m1/c-divers2-bootwache-1111 (M1.c-divers2, wagon seul)

## Fait
FAUTE A.l-horsligne (bus 20261111T034849Z-A_l-horsligne-M1_c-divers2-h8gd), même bloquant que P100-06 = P070-01 par l'autre bouton.
`public/boot-wache.js` « Neu laden » (écran #boot0 après 12 s) : désinscrivait tous les Worker puis vidait les caches josan-cockpit-* sans regarder le réseau.
Correction = règle de `src/lib/hartNeuLaden.js` (a/l-horsligne-1111 @7d72ceb85), réécrite en script classique (CSP, pas de module, pas d'import possible) :
- `navigator.onLine === false` : rien n'est détruit ; un Worker tient la page → un rechargement ; sinon on attend `online` (une seule écoute).
- sinon `registration.update()` d'abord ; caches effacés seulement si au moins un update() a répondu (aucun Worker inscrit : le cache part).
- plus aucun `unregister` (abonnement Push gardé) ; minuterie 2,5 s, rechargement unique (garde `fertig`).
Pourquoi (Wortlaut) : par analogie avec la décision du 03.11 et le bloquant P100-06 (hors ligne, le cache est la seule copie de l'app).

## Bancs (codes nus)
- src/__tests__/c-divers2-bootwache-1111/boot-wache-ohne-netzbeweis.test.js : avant 1 (5 rouges / 6, trace `.rouge`), après 0 (6/6).
- hotfix-0311-update-jeder-browser, k4-ma-spinner-netz (lisent le fichier en texte : `caches.keys()`, `setTimeout(los, 2500)`, `FRIST = 12000`, "Neu laden" gardés) : 0.
- pwa : mod-pwa-1111, rev-pwa-1111, aud-d20-g5-004-sw-offline-kaltstart, r355-sw-netzfrist, sw.cache-borne, agenten-r24-die-schale-die-offline-luegt, k3boot, r34-boot-app-vorladen : 0 (75 tests).
- agenten-fix-r24-a9-voile-decoupage, hotfix-0711-logo-chargement-statique, startWache : 0.
- eslint (fichier + banc) : 0 · npm run build : 0.
- Non rejoué au navigateur (banc vm avec fausse fenêtre).

## Migrations
Aucune.

## POINT D'ARRÊT
Wagon boot-wache poussé et rendu à A. Suite : FAUTE audit-knopf-ohne-grund sur a/rev-anforderungen-1111.
