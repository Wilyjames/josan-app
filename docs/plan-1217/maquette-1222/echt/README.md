# Maquette du Planspiel avec les vraies données : le code, sans les données

Envoyée au Chef le 22.12.2026 à 15:41 (Berlin), avec un PDF de 21 pages. **Elle attend son oui. Rien ne se programme avant.**

Les données réelles (noms, montants) ne sont pas ici et ne doivent jamais y venir. Elles se relisent en lecture seule, puis se calculent avec les modules de l'app.

## Refaire le fichier
1. `rechnen/holen*.mjs` lit la base en lecture seule, `rechnen/saeubern.py` retire paie, téléphone, adresse, PIN, date de naissance, motifs et messages.
2. `rechnen/laden*.mjs` met cette copie dans une base locale, `rechnen/kern.mjs` fait tourner les modules de calcul de l'app dessus (port 8898), `rechnen/f/*.js` écrit les résultats.
3. `bauen.mjs` puis `rest.mjs` transforment ces résultats (`daten.mjs` : fonctions pures, à reprendre telles quelles dans l'app).
4. `bauen.py` assemble un seul fichier HTML, sans réseau.

Les chemins sont ceux du scratchpad de COORD2 ; à adapter.

## Qui fait quoi
| Fichier | Rôle |
|---|---|
| `echt.js` | données → maisons, cas, historique, moteurs |
| `haus.js`, `figuren.js` | bâtiments en coupe, objets et personnes |
| `wege.js`, `app1.js` | carte, rues, trajets, étiquettes |
| `app2.js` | panneaux : Jetzt, Verlauf, Simulation, Vorschau, Einstellen, Autopilot |
| `app3.js` | intérieurs, fiche d'une chose, visite guidée, légende |
| `app4.js` | moteurs, Regelkreis, gares, recherche, profils, clics et doigts |
| `pruefen.mjs` | contrôle complet : 4 tailles × 4 parts, 0 défaut attendu |
| `klick.mjs` | 27 gestes joués avec de vrais clics ou de vrais doigts |

## Étape 2, après le oui
La même maquette dans l'app, sur une page à part, avec la connexion de la personne et les données en direct. Le Planspiel actuel ne bouge pas avant.
