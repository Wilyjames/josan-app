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

## Mise à jour I130f (19.12, rebase sur la tête 7f29601cca ; d’abord 4a74b6a282) — SANS OBJET

- `V2LageVoll-stand-datum.patch` est **SANS OBJET** : la tête corrige déjà `V2LageVoll.jsx:56` par **n1-stand/02**
  (clé `fix:lage_voll_datum_1219`, AUS ; propriétaire SELBST côté C1 — cité, pas posé ici). Ne pas appliquer ce patch.
- R4 de `PilotBranche.jsx` (« Gemessen an ») et `V2Tafel.jsx` (« Stand ») : la tête porte **I146c 944d4625f9**
  (`ansicht/datumAnzeige.js`, clé `fix:datum_anzeige_1219`, AUS = valeur telle quelle) qui appelle `zeit/anzeigeDatum.js`.
  Le correctif SANS clé d'I158 (09873ecc77) n'est donc **pas** repris : les deux fichiers restent ceux de la tête (AUS = octet).
- Le banc `regles-ecran-1219` met les deux clés de date à « an » dans le rendu (`DATUM_SCHLUESSEL`) et les prouve :
  AN → aucune date ISO (lageVoll, pilot) ; `fix:lage_voll_datum_1219` AUS → la date ISO revient dans lageVoll ;
  `fix:datum_anzeige_1219` AUS → elle revient dans pilot. `GEERBT` est vide. 10/10 UTC et Berlin.
- `aus-octet-global-1219.json` : la branche ne change plus aucun code d'app (diff tête..branche = docs, besoins, ce banc) →
  rien à régénérer. NB : sur la tête nue 4a74b6a282, `aus-octet-global-1219` est déjà 6/11 rouge (référence remise par C1
  18c9bbc916, ordre COORD 07:40 « une seule référence, TERRAIN à la fin ») ; identique avec la branche.
