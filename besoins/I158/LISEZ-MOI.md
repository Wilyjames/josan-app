# besoins/I158 — C2-REGLES-ECRAN (compte 2, 19.12.2026)

## V2LageVoll-stand-datum.patch (pas appliqué)

- **Constat (règle 4, date ISO à l'écran)** : la Lage V2 complète affiche « Stand: 2026-12-18 ». Le banc
  `src/__tests__/c2-regles-ecran-1219/regles-ecran-1219.test.js` le voit dans les scènes lage et terrainLeitung, pour les
  3 profils, en 390 et en 1280.
- **Origine** : `src/modules/v2/ansicht/lage/V2LageVoll.jsx:56` (`{q.stand}`) et `:133` (`{ex.stand}`), dans le commit
  REPRISE 80e7c451c1. Ce n'est pas du code du compte 2.
- **Pourquoi pas appliqué ici** : la clé qui montre cet écran, `concept:v2_ecran_lage_voll_1218`, est une clé BASIS (elle
  date d'avant le compte 2 et vaut « an » dans la scène B d'I132). Corriger ici changerait l'app alors que les clés c2
  sont AUS, ce qui contredit la preuve AUS = octet.
- **Patch** : écrit les deux dates avec `anzeigeDatum` (`src/modules/v2/zeit/anzeigeDatum.js`, livré par I158). On
  obtient TT.MM.JJJJ, et « nicht gelesen » si la valeur manque. Deux possibilités pour l'appliquer : le propriétaire de
  la Lage le passe, avec l'accord du Chef ; ou on le met derrière une clé c2 AUS.
- **Après application** : retirer l'entrée `GEERBT` correspondante du banc. Le test « hérités … encore observé » rougit
  tant qu'elle reste.
