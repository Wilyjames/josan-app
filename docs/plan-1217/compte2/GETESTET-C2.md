# C2-GETESTET (lot F27) — ce qui fait passer les sections C2 de « codiert » à « getestet »

Écrit le 18.12.2026 par la fenêtre C2-GETESTET (compte 2). Branche `reprise/c2-getestet-1219` = `origin/reprise/pose-1217-l` + `origin/reprise/c2-integration-1219` (fichiers générés `schalterManifest.json` et `fichenIndex.json` refaits par leur script). Le REGISTRE n'est PAS régénéré ici : c'est le compte 1.

## Le critère (lu dans `scripts/v2-registre/registre.mjs`, lecture seule)

- Une **fonction** = un dossier de `src/modules/v2` (ou un écran / sous-dossier de `ansicht`).
- `integriert` = **tous** les fichiers de code du dossier existent dans la branche PROD (`--prod`, par défaut `origin/reprise/pose-1217-k`).
- `getestet` = `integriert` + au moins un banc du dossier dans PROD + aucun résultat rouge dans les fichiers `--tests`.
- Le Stand d'une **section** = le plus bas de toutes les fonctions dont le code ou les bancs citent « concept N.M ».

Donc un banc de plus ne fait PAS passer une section : tant qu'un seul fichier de code d'un dossier qui la cite n'est pas en PROD, la section reste « codiert ».

## Simulation (sortie dans un dossier temporaire, rien d'écrit dans le dépôt)

`node scripts/v2-registre/registre.mjs --prod HEAD --integration HEAD --aus <tmp>` sur cette branche (comme si le compte 1 l'avait posée) :
41 fonctions · codiert 0 · getestet 29 · aktiviert 11 (la valeur « aktiviert » vient du read_from actuel).

| Sections | Stand aujourd'hui (PROD = pose-1217-k) | Stand une fois posée |
|---|---|---|
| 3.2, 3.3, 4.1, 4.2, 5.1, 5.2, 6.2, 6.3, 6.4, 6.7, 7.7, 7.8, 7.9, 8.1, 8.5, 11.1, 11.2, 11.3, 13.1, 13.2, 13.3, 14.5, 14.6, 14.7, 15.1, 15.2, 15.3 | codiert | getestet |
| 4.3, 7.1, 7.2, 7.5, 7.6, 8.2, 13.5 | codiert | getestet (aktiviert si les clés lues restent « an ») |

Chacune a déjà au moins un banc qui la cite (liste : colonne « Bancs qui citent » de la simulation, identique au REGISTRE-C2 plus les bancs anciens). Aucun banc ne manque.

## Ce qui bloque aujourd'hui : uniquement la pose

Fichiers de code V2 absents de `pose-1217-k` :
- déjà dans `pose-1217-l` (pose du compte 1 en cours) : anschluss 3, ansicht/ergebnis 5, ansicht/krise 6, ansicht/libellen 1, ansicht/mz 4, ansicht/ueberwachung 4, ansicht/warum 7, gedaechtnis 3, modell 7, szenario 1, ziel 1 ;
- seulement dans les branches C2 (via `c2-integration-1219`) : ansicht/inverse 3, ansicht/nutzen 2, ansicht/pilot 2, ansicht/ressourcen 2, ansicht/tafel 5, arbeit 3, ausfuehrung 1, autonomie 1, dossier 1, gedaechtnis 1, messen 5, modell 7, personal 3, pilot 2, propagation 1, referenzen 2, ressourcen 3, szenario 4, zeit 1, ziel 1.

## BESOIN COMPTE 1

1. Poser `reprise/c2-getestet-1219` (ou `c2-integration-1219` sur `pose-1217-l`) dans la prochaine pose PROD.
2. Régénérer `docs/v2-1216/REGISTRE-LIVRAISON.md` avec `--prod <nouvelle pose>` et `--tests <résultats de la série complète>` : les sections ci-dessus passent « getestet » si aucun banc n'est rouge.
