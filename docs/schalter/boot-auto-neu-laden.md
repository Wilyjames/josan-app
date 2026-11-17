# Interrupteur `boot_auto_neu_laden` — l'écran « Die App startet nicht » recharge seul, une fois

17.11.2026, M6.DIAG. Mission de M6, suite au déploiement prod de 09:24Z (hf/1120 9ffa58e2d0).
- Code : `public/boot-wache.js` (la règle), `src/data/backendFlag.js` (`bootSchalterMerken`, la mémoire).
- L'empreinte CSP de `public/boot-wache.js` est mise à jour dans `public/_headers`.
- Banc : `src/__tests__/deploiement-sans-coupure-1117/b-client-keine-schleife.test.js`.
- Nom sans « : », pour que scripts/echtzeit-karte.mjs ne le prenne pas pour une clé app_state.

## Le constat
Quand le bundle d'entrée ne s'exécute pas (ancien chunk rendu en HTML), `main.jsx` ne tourne jamais. Aucun des
rechargements automatiques n'existe alors :
- `src/lib/neuladung.js` ;
- la Versionswache ;
- FaulerBildschirm.
Après 12 s, `public/boot-wache.js` montre l'écran et un bouton. Il ne recharge jamais seul.

## Ce que fait l'interrupteur
- AUS (défaut) : l'écran et son bouton, à l'identique.
- EIN (`"an"`) : au moment où l'écran parle, la page recharge SEULE, avec la règle de « Neu laden » (hartNeuLaden).
  Ce rechargement suit trois règles :
  - il est inscrit sous la marque `josan-chunk-neuladung` (sessionStorage), celle de `src/lib/neuladung.js` ;
  - il n'a pas lieu si `diag:neuladen` ou `josan-chunk-neuladung` datent de moins de 60 s : on garde alors l'écran ;
  - il n'a pas lieu si la marque ne peut pas s'écrire (stockage plein ou bloqué) : jamais de boucle sans mémoire.

## ⚠ La valeur « an » est GARDÉE SUR L'APPAREIL
`boot-wache.js` tourne avant l'app, donc sans carte. La dernière valeur lue au serveur est gardée dans localStorage
`v2:boot_auto_neu_laden`. Elle est réécrite ou effacée à chaque lecture réussie d'app_config.
Quand A éteint, un appareil qui n'a pas relu la carte garde EIN jusqu'à sa prochaine lecture réussie. Rien côté
serveur ne montre cet état.

## Pire cas, par onglet (banc ③, 10 min où tout échoue chaque seconde)
- Rechargements automatiques : au plus 1 par minute pour la famille « chunk » (neuladung, FaulerBildschirm,
  boot-wache) et 1 par minute pour la Versionswache. Soit 2 par minute au plus ; mesuré 20 en 10 min.
