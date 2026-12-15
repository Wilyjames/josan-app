# hotfix:gewohnheit_ruhig_1215 — captures du Wochenplan (Einsatzleitung)

Monde factice (vite dev, `?dev=dispo`, profil Einsatzleitung), carte des clés de prod du 15.12 après la pose d
(`einsatz_ruhig_1215` AN : Abdeckung et Ablauf déjà compactes), horloge figée mardi 15.12.2026 14:30 Europe/Berlin,
127.0.0.1 seulement (0 requête ailleurs). Données inventées (monde démo de l'app).
Script : `HISTORIE=1 node scripts/gewohnheit-ruhig-1215/captures.mjs`. Mesures : `mesures.json`.

Le monde démo n'a qu'une semaine passée : la carte y dit « nicht gemessen » (dossier `ohne-historie/`). Avec
`HISTORIE=1`, le script ajoute 7 semaines passées (clones de la semaine, une Schicht par personne, plus une Baustelle
qui ne tourne plus) — le cas de la capture de la propriétaire : « KW 51: 6 Abweichungen » et « Alle zeigen (7) ».

| largeur | Wochenplan (haut) AUS | AN | remonte de | carte AUS | carte AN | HTML <main> AN − carte = AUS − carte |
|---|---|---|---|---|---|---|
| 1440 clair / sombre | 74,67 rem | 36,81 rem | **37,85 rem** | 41,12 rem | 3,77 rem | oui / oui |
| 390 clair / sombre | 121,58 rem | 62,57 rem | **59,01 rem** | 64,73 rem | 6,22 rem | oui / oui |
| sans historique, 1440 | 37,70 rem | 36,81 rem | 0,88 rem | 4,16 rem | 3,77 rem | oui |
| sans historique, 390 | 64,79 rem | 61,35 rem | 3,44 rem | 7,94 rem | 5,00 rem | oui |

Seul écart neutralisé dans le diff : le compteur « +N » du JosanBand (semence asynchrone du monde factice, AUS comme AN).

- `cote-a-cote-plan-1440-clair.png` : avant (AUS) | après (AN), 1440 clair.
- `plan-<1440|390>-<clair|sombre>-<aus|an>.png` : l'écran à l'ouverture.
- `plan-<1440|390>-clair-an-details-offen.png` : « Details » ouvert — le détail d'aujourd'hui, entier, avec le titre
  qui dit chaque nombre (« KW 51: 7 Hinweise in der Liste — 4 Personen über ihrer Gewohnheit, 2 Baustellen auffällig,
  1 übliche Baustelle diese Woche ohne Stunden »).
