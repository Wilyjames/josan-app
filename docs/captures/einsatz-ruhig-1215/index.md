# hotfix:einsatz_ruhig_1215 — captures du Wochenplan (Einsatzleitung)

Monde factice (vite dev, `?dev=dispo`, profil Einsatzleitung), carte des clés de prod du 15.12, horloge figée
mardi 15.12.2026 14:30 Europe/Berlin, 127.0.0.1 seulement (0 requête ailleurs). Données inventées.
Script : `node scripts/einsatz-ruhig-1215/captures.mjs`. Mesures : `mesures.json`.

| largeur | Wochenplan (haut, AUS) | Wochenplan (haut, AN) | remonte de | 2 cartes AUS | 2 cartes AN | HTML de la page AN − 2 cartes = AUS − 2 cartes |
|---|---|---|---|---|---|---|
| 1440 clair / sombre | 84,48 rem | 37,70 rem | **46,78 rem** | 53,33 rem | 7,55 rem | oui / oui |
| 390 clair / sombre | 153,84 rem | 64,79 rem | **89,05 rem** | 99,27 rem | 11,22 rem | oui / oui |

(Le seul écart vu en préparant : le compteur « +43 / +44 » du JosanBand, qui bouge d'un cran entre deux ouvertures,
clé AUS comme AN — semence asynchrone du monde factice ; le script refait alors la paire, chaque essai est noté.)

- `cote-a-cote-plan-1440-clair.png` : avant (AUS) | après (AN), 1440 clair.
- `plan-<1440|390>-<clair|sombre>-<aus|an>.png` : l'écran à l'ouverture.
- `plan-<1440|390>-clair-an-details-offen.png` : les deux « Details » ouverts (page entière) — le détail d'aujourd'hui, entier.
