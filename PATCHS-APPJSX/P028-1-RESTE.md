# P028-1-RESTE — « Frage an Josan » du Wochenplan : la 3e porte `gehZu` jette encore la réponse de l'hôte

**zone Lot C** — texte AVANT identique sur 2a8b95bc09 (train) et sur a/u-app1-1111 0d6154d05. Faute de la file du Lot C / reste d'une faute dite corrigée.

- Parcours : 028 (et 083)
- Rapport : `origin/a/parcours-028-1111:docs/PARCOURS-1111/028.md`, P028-1 (MAJEUR), correction « l.11217 » ; Lot C : P083-F1 CORRIGÉE 07ed8e405a (portes l.5977 et l.6172 seulement), P028-1 « probablement couvert »
- État : **prêt** (préparé par A.u-prep2 ; App.jsx non touché sur cette branche)

## Lignes

| ligne sur `origin/claude/coord-trains-27-28-pamhni` (2a8b95bc09) | ligne sur `origin/a/u-app1-1111` (0d6154d05) | le Lot C a touché cette ligne ? |
|---|---|---|
| 11217 | 11217 | non (texte identique sur les deux branches) |

Chaque ligne se retrouve par son TEXTE (unique dans le fichier) si un train décale les numéros.

## App.jsx:11217 — AVANT (1 ligne)

```jsx
      tueren={{sende:(n)=>notificationsRepository.sende(n),logEreignis,gehZu:(z)=>{if(oeffneZiel)oeffneZiel(z);}}}/></DispoFalte>
```

## App.jsx:11217 — APRÈS (1 ligne)

```jsx
      tueren={{sende:(n)=>notificationsRepository.sende(n),logEreignis,gehZu:(z)=>oeffneZiel?oeffneZiel(z):false}}/></DispoFalte>
```

Numstat attendu : 1/1 ; `wc -l src/legacy/App.jsx` reste 22520.

## Pourquoi

Vérification demandée des fautes dites CORRIGÉES : 07ed8e405a a corrigé `oeffneZiel` (l.4731-4735 : `{ziel}` vaut `{view}`, un refus rend false) et deux portes ; la troisième, que le parcours 028 nommait (l.11217), est restée `{if(oeffneZiel)oeffneZiel(z);}`. Là, un écran refusé (ex. Lohn-Monat pour l'Einsatzleitung, G40) se dit encore « durchgeführt ». Règle n°119 (un refus ne se dit pas réussi).

## Effet sur un droit ou la paie

Aucun droit, aucune paie. Aucun interrupteur.

## À savoir pour le porteur

ZONE LOT C (reste d'une faute dite corrigée). Le texte de la l.11217 est identique sur le train ; sur le train seul (sans 07ed8e405a) le patch est sans effet visible (`oeffneZiel` n'y rend rien), il prend son sens sur a/u-app1-1111.

## Banc

`src/__tests__/u-prep2-1111/p028-1-frage-an-josan-tuer-antwortet.rouge.test.js` (exécute les vraies lignes d'App.jsx ; `UPREP2_APP=<fichier>` choisit l'App.jsx jugée).

| passage | commande | code de sortie |
|---|---|---|
| ROUGE — App.jsx du dépôt (2a8b95bc09) | `npx vitest run src/__tests__/u-prep2-1111/p028-1-frage-an-josan-tuer-antwortet.rouge.test.js` | 1 |
| ROUGE — App.jsx d'`a/u-app1-1111` (0d6154d05) | `UPREP2_APP=<copie app1> npx vitest run …` | 1 |
| VERT — copie corrigée de la base, hors dépôt | `UPREP2_APP=<scratch>/App.base.corrige.jsx npx vitest run …` | 0 |
| VERT — copie corrigée d'app1, hors dépôt | `UPREP2_APP=<scratch>/App.app1.corrige.jsx npx vitest run …` | 0 |

Les deux copies corrigées (22520 lignes) passent `transformWithOxc` (syntaxe JSX valide).

Après la pose : renommer le banc sans `.rouge` (il devient vert sur l'App.jsx du dépôt).
