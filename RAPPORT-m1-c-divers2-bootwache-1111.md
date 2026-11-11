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

## Suite de la reprise M1.c-divers2 (11.11) — toutes poussées, signalées au chef (il rend les wagons à A)
| Faute (bus) | Branche @ tête | Banc : avant → après |
|---|---|---|
| audit-knopf-ohne-grund (u62l) | a/rev-anforderungen-1111 @41b1ab62ce | audit-knopf-ohne-grund 1 → 0 |
| P089-1 phasec (dur6) | a/rev-phasec-1111 @607cc04e65 | parcours-089 akte-ohne-dateien 1 → 0 |
| S-INDEX-18 diagnose (j2yt) | a/rev-diagnose-demo-1111 @5cecdfcdba | fautes-js.rouge.mjs 18 : 1 → 0 ; s-index-18-divergenz-begrenzt 1 → 0 |
| F22b eslint anschlaege (x26l) | a/rev-anschlaege-1111 @65507666d2 | eslint (config F22b) 1 → 0 ×2 |
| F22b eslint gemeinsam (x26l) + P043-2 (t9tl) | a/rev-gemeinsam-1111 @0512914331 | eslint (config F22b) 1 → 0 ; parcours-043 1 → 0 |

## Revue en profondeur (pwa, navigation, schale), lue au code
- pwa (a/rev-pwa-1111) : neue-version.js, updateHinweis.js, ziehenZumAktualisieren.js — aucun geste destructeur (pas de cache ni de Worker touché), garde hors ligne et saisie en place. Rien de neuf.
- navigation (a/rev-navigation-1111) : NavFaden, Tastenblatt — couverts par les 3 bancs mod-navigation-1111 (360 px, Zentrale du profil, bords). Rien de neuf.
- schale (train) : zaehler, mobbar, zeitumstellung, wochenziel — compteurs distincts justes, inconnu ≠ zéro. Remarque, non corrigée (pas une faute du Wortlaut) : umstellungsNacht calcule sur le fuseau de l'APPAREIL, pas sur Europe/Berlin (un téléphone réglé sur un fuseau sans heure d'été ne verrait pas l'avis). mitteilung-themen.js gelé (lot C), non lu.
- m1/c-divers2-1111 (schale, tutorial-integriert) : pas créée, aucune faute à y porter.

## POINT D'ARRÊT
Boîte vide, toutes les fautes reçues traitées et poussées. Reste : revue des autres modules (demo, erfahrung, notation, tutorial-integriert) si le chef la demande.
