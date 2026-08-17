# TEST-ULTIME — DATA LINEAGE / SOURCE UNIQUE

| fait métier | source autoritaire | écrivain(s) | événement/trigger | consommateurs | calcul secondaire détecté ? | preuve | état |
|---|---|---|---|---|---|---|---|
| distance Unterkunft → Baustelle (`unterkunft.entfernungKm`) | `lib/geo.js#distanceKm`, alimenté par `stammdaten.baustellenAdr` via `lib/baustellen-adresse.js#baustellenAdresse` — **jamais** par le nom du chantier (n°175) | `unterkunftRepository.aendern({entfernungKm})` ; saisie manuelle assumée dans le formulaire Ändern (n°176) | clic « 🌍 km berechnen » sur la carte Unterkunft ou dans le formulaire | carte Unterkunft (`🌍 … km`), formulaire Ändern (champ KM) | **oui, et ce n'est PAS le même fait** : `unterkunft/logic.js#optimierungsVorschlaege` reçoit un `dist(a,b)` Unterkunft↔Unterkunft (proximité entre deux logements, pour un regroupement), pas Unterkunft↔Baustelle. Deux concepts distincts, documentés comme tels — aucun consommateur ne les confond | TEST 15, clause finale, 17.08 : 22,7 km à l'écran, recoupés à 0,9 km près par le calcul indépendant du module Kraftstoff (43,6 km A/R Ludwigshafen↔Speyer) | **PROUVÉ** |

Exemples de faits à enregistrer lorsqu'ils sont rencontrés :
heures réelles, coût Kraftstoff, solde Urlaub, stock, coût Unterkunft, budget Projekt, Notation, statut Schicht.

Ne pas pré-remplir la source autoritaire par supposition : la prouver depuis Wortlaut ou le chemin réel de l'application.
