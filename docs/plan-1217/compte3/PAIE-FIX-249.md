# PAIE-FIX-249 — relecture (K-PAIE-FIX-249, compte 3, plan 1217)

Branche : `c3/paie-rouge-249-1220`, partie de `769ffb5d03` (prod). Cadre n°80/n°81/n°82.

## Résultat : aucun changement du code de paie, aucune clé créée

Le rouge de `src/__tests__/wortlaut-249-keine-eingabe-schreit-buchstabenweise.test.js` (29/30, assertion ligne 455, en UTC comme en Europe/Berlin, exécution réelle avec l'outil `e1b3a3c279`) **ne vient pas du champ « Ziel-Wochenstunden »**.

### Le champ attend déjà

Le composant « Bereich » du module de paie rend « Ziel-Wochenstunden » par `GeduldigesFeld` (depuis le 31.10.2026, B-13). Le lecteur du banc (`felderLesen` de `src/lib/eingabePorten.js`), lancé sur ce fichier hors de vitest avec l'outil d'exécution réelle, juge :

- « Ziel-Wochenstunden » : `GeduldigesFeld` → « attend (jugement au commit) » ;
- les 5 autres champs à frappe du fichier → « attend ».

Les deux assertions du test sont donc vraies sur le code tel qu'il est.

### Ce qui rend le test rouge : le relevé ne voit pas le fichier

Dans chaque worker vitest, `src/__tests__/setup-paie-wache.mjs` (garde permanente, décision COORD du 19.12, « CACHER aux parcours ») retire de tout listage de dossier les entrées de paie, sauf pour un banc dont le fichier est lui-même de la paie (`istPaieEng`). Le banc 249 n'est pas un banc de paie : son `jsxDateien(src/modules)` ne descend jamais dans le dossier de paie. Mesure dans un banc temporaire (retiré) : `readdirSync` du dossier des composants de paie rend **0 entrée** dans vitest et 43 hors de vitest. En plus, depuis `60d3ba112b1` (C 1219d), le banc lui-même liste par `gardeFsStreng`, qui retire aussi ces entrées.

Le filtre du test ne retient alors aucun champ : `every(...)` est vrai sur une liste vide, et `some(...)` (ligne 455) est faux. C'est un échec par vacuité.

Preuve : la version du banc d'avant `60d3ba112b1` (sans `gardeFsStreng`), lancée contre le code actuel avec l'outil, reste à 29/30 sur la même assertion dans les deux fuseaux. La cause est le setup permanent de la suite, pas le composant.

### Pourquoi aucune clé `fix:paie_eingabe_warten_1220`

Le cadre n°81 autorise à changer le **code de paie** derrière une clé AUS. Aucun changement de ce code ne peut rendre ce test vert, puisque le relevé ne lit jamais le fichier. Une clé qui ne change rien ne prouverait rien. Pas de clé, pas de fiche `docs/schalter/`, pas de banc neuf de clé. Écart déclaré.

### Montants

Aucune ligne du code de paie n'est modifiée. Les montants sont identiques par construction : le diff de la branche ne touche que ce document.

## Bancs avant → après

| Banc | UTC | Europe/Berlin |
|---|---|---|
| wortlaut-249 (exécution réelle) | 29/30 → 29/30 (inchangé, aucun code changé) | 29/30 → 29/30 |
| wortlaut-249 version d'avant `60d3ba112b1` (diagnostic, temporaire) | 29/30 | 29/30 |

## Ce qui ferait passer le test (hors de mon cadre, décision COORD)

Le vert demande de changer **le banc ou la garde**, pas la paie. Aucune de ces pistes n'est faite ici :

1. Déplacer cette seule assertion dans un banc **de paie**, que la garde exempte (le setup laisse alors lister et lire le fichier). Le texte et les deux `expect` restent identiques. Il faut l'accord de COORD, parce que cela retire un `it` du banc 249.
2. Ou une exemption nommée et étroite dans `setup-paie-wache.mjs` / `gardeFsStreng`, pour ce seul fichier et ce seul banc. Elle touche une garde décidée par COORD/COORD2.
