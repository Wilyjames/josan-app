# Planspiel — ce que la ville MONTRE encore de la maquette (E8, part génération) · 18.12.2026, PLANSPIEL-3

Ordre COORD 22:24 : les « Übungswelt / erfunden » du paquet `src/modules/planspiel1215/host/planspiel.gen.js` disparaissent sous
`planspiel:ohne_maquette_1218`, par le générateur, AUS = paquet à l'octet.

## Mesure (pas une lecture du code : ce que Chromium affiche)
Script : `scripts/planspiel-1218/maquette-sichtbar.mjs` (vite 127.0.0.1, scène du banc navigateur de l'hôte, toute requête externe bloquée).
Canaux relevés :
- le texte du DOM de `.ps1215`, et les attributs `title` / `aria-label` ;
- le texte DESSINÉ (`fillText` / `strokeText` de tout canvas, posé avant la page) ;
- chaque élément de la ville ouvert par `PL_SEITE.oeffne` sur les onglets was / passiert / wenn ;
- les 6 questions du bandeau (ueberblick, laeuft, platz, wenn, stellen, baustellen).

Les noms des DONNÉES INVENTÉES DU BANC (`host/__tests__/browser`, ex. « Nordring 12 (erfunden) », « Person A (erfunden) ») ne viennent pas de la maquette : ils sont comptés à part.

| Scène | relevés « Übungswelt / erfunden » | dont noms du banc | dont **maquette** |
|---|---:|---:|---:|
| `p=chefin&an=1` (sans chantier) | 0 | 0 | **0** |
| `p=chefin&an=1&bau=1&design=1&innen=1` | 65 | 65 | **0** |
| `p=einsatzleiter&an=1&bau=1&innen=1` | 47 | 47 | **0** |

Canvas : 0 dans les trois scènes. Le relevé détaillé est dans `docs/plan-1217/maquette-sichtbar/*.json`.

## Pourquoi 0 : les 108 lignes de planspiel.gen.js
| Origine | lignes | à l'écran dans l'app |
|---|---:|---|
| commentaires | 19 | jamais |
| `PL_DATEI` (daten.json, element-motor.json, zahlen-register.json embarqués) | 3 | données lues par la ville, pas affichées telles quelles |
| `stadt/schicht-*.js` (kette 25, zeit 19, kern 19, netz 7, stell 1, wechsel 1) | 72 | non : depuis la V19, `plan/p0-drei.js` remplace three.js par un stub sans rendu. Leurs étiquettes (`tafel`/`text`) ne sont jamais peintes. Leurs réponses passent par le crible ci-dessous |
| `plan/p*.js` (p1a 3, p4 3, p5 2, p3 1, p6 1, p1 1, p2 1 ; p1b 2 = le crible lui-même) | 14 | non : dans l'app, `p1b-app.js` crible chaque phrase. Il agit dans `sauber`/`ohneUebung` pour la fiche, dans `ohneVerboten` pour les étiquettes et les panneaux, avec `VB` = PL_VERBOTEN + « Übungswelt » + « \(erfunden\) ». S'y ajoutent les branches HOTFIX 16.12 : p1-daten pour bs.A/B/C → « Projekt der Woche », p6-seite pour les dossiers lus, jamais ceux de l'Übungswelt |

## Décision (PLANSPIEL-3, rendue à COORD)
- **Aucune correction du générateur** : rien de la maquette n'atteint l'écran, avec ou sans clé.
  Retirer ces 108 chaînes du paquet le changerait aussi clé AUS, ce que l'ordre interdit (AUS = paquet à l'octet).
  `app-bauen.mjs` et `planspiel.gen.js` restent inchangés.
- La clé `planspiel:ohne_maquette_1218` garde son effet côté fiche : `lesen/fiche.js#ohneMaquette`, E8 part 1.
- **Lignes host/\*\* pour PLANSPIEL** : aucune ligne de l'hôte à corriger. Les seuls « (erfunden) » visibles sont les noms des données du banc navigateur (`host/__tests__/browser/*`), voulus.
- **Garde** : relancer `node scripts/planspiel-1218/maquette-sichtbar.mjs --query=<scène>` après toute régénération. `anzahl.maquette` doit rester à 0.
