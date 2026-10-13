# QUITTANCE — ligne d'état

Fenêtre « Quittance du socle » (session cloud), branche `lauf4-quittance-socle`.
Je mesure, je ne répare rien et je ne pose jamais sur `v2-socle` : je livre mes sources et ma
quittance. Dix quittances datées à ce jour, de 6 fichiers / 9 essais rouges à un seul rouge, sans
qu'une ligne de code ait été touchée depuis ce poste.

| Date (Berlin) | État | Quoi |
|---|---|---|
| 13.10.2026 01:30 | PRÊT, EN ATTENTE DE CRÉNEAU | Suite complète sur `4a89e62de`. Arbre préparé et vérifié ; je ne lance rien avant le signal de l'adjointe 2. |

## La tête épinglée, vérifiée et non supposée

`4a89e62de` (13.10.2026 01:25:46 +0200, « LAUF 4 : train 4 (huit branches) et la porte 3 fermée
sur ses cinq lectures »).

- `git rev-parse origin/v2-socle` → `4a89e62de` : **c'est la tête exacte**, et
  `git rev-list --count 4a89e62de..origin/v2-socle` rend **0**. Je ne suis pas un cran derrière.
- **262 commits** depuis ma dernière mesure (`cddcb027d`, quittance 10). Gros train, donc une
  quittance a de la valeur ici.
- Arbre déjà sur cette tête, `npm ci` exit 0, `npm run build` exit 0, `git status` à **0 modif**
  avant la mesure (l'arbre vérifié propre est ma règle depuis la §16 : un instantané réécrit par
  un run antérieur a déjà produit trois faux comptes dans ce test).

## La commande exacte

```
git checkout --detach 4a89e62de && git checkout -- .   # arbre à 0 modif, vérifié
TZ=Europe/Berlin npm ci --no-audit --no-fund
TZ=Europe/Berlin npm run build
TZ=Europe/Berlin npx vitest run --reporter=dot --reporter=json --outputFile.json=<scratch>/q11.json
```

Un seul passage (le double n'a plus rien révélé depuis la 5e quittance). Durée attendue 11 à
18 min. Le rapport JSON me sert à recompter les périmètres sans rejouer la suite.

## Mon environnement ne dispute aucune RAM à la machine de la file

Cette fenêtre tourne **dans le cloud, dans un conteneur isolé** : ma suite ne prend ni RAM ni
cœur à la machine où tournent le banc témoin du Büro, `porte6-maigrir` et les quatre bancs CET.
La file protège une ressource que je ne partage pas. Je respecte néanmoins l'ordre donné et
j'attends le signal — c'est à la coordination d'arbitrer, pas à moi de me servir.

## Sur les deux chiffres qui circulent

- **Les 822 tests** : je recompterai depuis le rapport JSON de la suite, par périmètre explicite
  (`src/__tests__/lauf4`), et je donnerai mon compte avec le hash. Mes relevés antérieurs sur ce
  périmètre : 634 essais (`c595e71c0`), 728 (`77c7f4acf`) — il bouge à chaque pose, donc un
  chiffre sans hash ni périmètre ne veut rien dire. Je dirai le mien, pas celui qu'on attend.
- **Le thermomètre (2 857 / 7 278 = 39,3 %)** : **vitest ne le produit pas.** Les 7 278 sont les
  gestes du plan (ligne K11 du 13.10) et l'instrument est `scripts/v10/lauf4/deckung-plan.mjs`,
  pas la suite de tests. Demande retirée par l'adjointe 2 le 13.10 : **aucun chiffre de couverture
  dans ma quittance**. Si la coordination veut le plan joué en lecture, ce sera une seconde
  mesure, nommée comme telle.
- **Les compteurs figés des bancs partagés de `src/__tests__/lauf4`** : si mon recompte diffère
  d'un compteur figé, je **dis les deux et je ne touche pas au fichier**. Accordé sans réserve :
  je n'écris de toute façon dans aucun fichier de code ni de banc.
- **Un rouge se rend avec son motif et sa reproduction** : c'est déjà ma règle. Chaque rouge est
  donné avec sa première ligne d'erreur, son état d'arbre, son comportement joué seul, et son
  introducteur **mesuré commit par commit** — jamais imputé sur un bisect à deux bouts, faute que
  j'ai commise une fois ce soir et corrigée en §24 du relevé.
