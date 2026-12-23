# Z4-APP-START — le calcul au démarrage de l'app (23.12.2026)

Branche `c4/app-start-rechnen-1223`, base 3ad4ba9ac80. **PAS PRÊT : la grande série de tests tourne, mesures finales à faire.** Aucune migration. Rien d'allumé.

## Pour COORD2 : ce que je prends, ce que je laisse
- **Je prends** : les calculs du menu au démarrage dans App.jsx et les fonctions qu'il appelle.
- **Je ne touche pas** : lecture du serveur, SQL, mémoire et vagues du Planspiel, « Lage d'abord » (P1), feuille de style critique (P4), `chunk-plan`.
- **Une ligne chez quelqu'un d'autre** : `zwillingZustand/zustand.js` (la publication attend les calculs, seulement clé allumée).

## Mesuré avant (téléphone 360, processeur ×4, semaine inventée, 26 semaines, Geschäftsführung, écran `/lage`)
| fonction | appels | pour quoi |
|---|---|---|
| `mitFicheEintrag` | 5 257 | parcourait toute la carte des confirmations pour chaque personne et chaque jour |
| `weekEinsaetze` | 97 au démarrage, plus ≈ 200 vers 10 s | dépliait chaque semaine à neuf pour chaque compteur du menu |
| `lohnIstAbweichung` | toutes les semaines | une ligne du menu ; le plus long bloc avant l'écran (≈ 860 ms) |
| `berlinMitternacht` | à chaque ligne de la file | 70 à 160 ms par tour |

## Fait
**Sans clé, même résultat, plus vite**
- La carte des confirmations est lue une fois par semaine dépliée.
- Six compteurs du menu se servent de la semaine déjà dépliée.
- Une semaine hors de la fenêtre demandée, ou sans heure réelle « ok », n'est plus dépliée.
- Minuit de Berlin est gardé par jour.

**Clé `perf:app_start_spaeter_1223` (livrée éteinte)** : cinq sources du menu se calculent après l'écran, par morceaux. Fiche : `docs/schalter/perf-app-start-spaeter-1223.md`.

App.jsx : douze compléments, nommés mot pour mot dans `src/__tests__/c2-reiter-emoji-1222/_komplemente.js` (`START_APP`), aucune ligne ajoutée.

## Même résultat, prouvé
- 14 bancs neufs comparent chaque raccourci à l'écriture d'hier, sur des plans tirés au sort.
- Texte entier de l'écran Lage comparé avant / après, clé éteinte et clé allumée, 8 profils : identique, sauf l'Einsatzleitung (26 ou 28 points). La version d'avant bascule elle-même entre 26 et 28 d'un passage à l'autre.
- Trouvé grâce à cette comparaison et corrigé : clé allumée, la liste partait au serveur avant la fin des calculs, et « Rechnung fehlt » manquait une minute.

## Pour ceux qui tiennent les styles (S5, CSS-SOCLE, COORD2) : la moitié des blocages qui restent
Ce n'est plus du calcul. Au démarrage, le navigateur recalcule une quinzaine de fois le style de **toute** la page (1 200 à 1 450 éléments) : 3,2 s au total, 110 à 370 ms chaque fois.
- **Ajouter un seul `<div>` dans `.content` coûte 300 à 650 ms.** Sans les règles de position (`:nth`, `:first`, `:last`, `:has`, `+`, `~`) : 1 ms.
- Cause : des règles qui finissent par « n'importe quel enfant » après une position, par exemple `… > .addweek > *`, `… > div:first-of-type > *`, `.content > :last-child > :last-child`. Une seule suffit à tout recalculer (jusqu'à 543 ms).
- 63 règles trouvées, liste : `docs/plan-1217/compte4/app-start-1223/regles-css-page-entiere.txt`. **Liste incomplète** : la recherche a été coupée faute de mémoire, et retirer ces 63 règles n'a pas encore été essayé.
- La même feuille `.v2e{…}` (185 règles) est posée au moins cinq fois dans la page.
- Correction probable : nommer l'enfant par une classe au lieu de `*` ou `:last-child`. Outil : `scripts/app-start-1223/stil-schuld.mjs`.
