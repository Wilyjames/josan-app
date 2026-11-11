# VIDEO-28 — Plan → Push : la boîte « Benachrichtigungen aktivieren » a la corbeille et le bouton rouges

**= train** — texte AVANT identique sur 2a8b95bc09 (train) et sur a/u-app1-1111 0d6154d05.

- Parcours : Vidéo MA (captures 390×844, monde palette)
- Rapport : `origin/a/video-ma-1111:video-ma/Defauts-vus-dans-l-app.md`, n°28
- État : **prêt** (préparé par A.u-prep2 ; App.jsx non touché sur cette branche)

## Lignes

| ligne sur `origin/claude/coord-trains-27-28-pamhni` (2a8b95bc09) | ligne sur `origin/a/u-app1-1111` (0d6154d05) | le Lot C a touché cette ligne ? |
|---|---|---|
| 20775 | 20775 | non (texte identique sur les deux branches) |

Chaque ligne se retrouve par son TEXTE (unique dans le fichier) si un train décale les numéros.

## App.jsx:20775 — AVANT (1 ligne)

```jsx
    const a=await frage({titel:tt("Benachrichtigungen aktivieren"),
```

## App.jsx:20775 — APRÈS (1 ligne)

```jsx
    const a=await frage({titel:tt("Benachrichtigungen aktivieren"),gefahr:false,   /* Vidéo n°28 : allumer les avis n est pas une suppression — « ? » et bouton primaire */
```

Numstat attendu : 1/1 ; `wc -l src/legacy/App.jsx` reste 22520.

## Pourquoi

Clause 460 (citée App.jsx:20774 : « dire à quoi elle sert AVANT de la demander ») : la question existe pour inviter, pas pour avertir d'une perte. `FrageHost.jsx:67` peint 🗑 + rouge toute boîte sans `gefahr:false`. Par analogie avec P095-F3 / P015-F9 (Lot C 9965a220de : « un accord n'est pas une suppression ») et avec la décision du 04.09 citée par le parcours 055 F5.

## Effet sur un droit ou la paie

Aucun droit, aucune paie. Aucun interrupteur.

## À savoir pour le porteur

Banc existant `src/lib/__tests__/wortlaut-477-notifikationen.test.js:288` épingle `frage({titel:tt("Benachrichtigungen aktivieren")` : le texte reste (on ajoute après la virgule).

## Banc

`src/__tests__/u-prep2-1111/video-28-push-frage-nicht-gefahr.rouge.test.js` (exécute les vraies lignes d'App.jsx ; `UPREP2_APP=<fichier>` choisit l'App.jsx jugée).

| passage | commande | code de sortie |
|---|---|---|
| ROUGE — App.jsx du dépôt (2a8b95bc09) | `npx vitest run src/__tests__/u-prep2-1111/video-28-push-frage-nicht-gefahr.rouge.test.js` | 1 |
| ROUGE — App.jsx d'`a/u-app1-1111` (0d6154d05) | `UPREP2_APP=<copie app1> npx vitest run …` | 1 |
| VERT — copie corrigée de la base, hors dépôt | `UPREP2_APP=<scratch>/App.base.corrige.jsx npx vitest run …` | 0 |
| VERT — copie corrigée d'app1, hors dépôt | `UPREP2_APP=<scratch>/App.app1.corrige.jsx npx vitest run …` | 0 |

Les deux copies corrigées (22520 lignes) passent `transformWithOxc` (syntaxe JSX valide).

Après la pose : renommer le banc sans `.rouge` (il devient vert sur l'App.jsx du dépôt).
