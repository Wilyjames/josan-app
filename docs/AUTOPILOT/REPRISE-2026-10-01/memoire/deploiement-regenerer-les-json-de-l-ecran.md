---
name: deploiement-regenerer-les-json-de-l-ecran
description: "Avant de construire pour un déploiement, régénérer src/diagnose/gate-sweep.json et seiten-abdeckung.json — ils sont IMPORTÉS par l'app et le commit en porte souvent des périmés"
metadata: 
  node_type: memory
  type: project
  originSessionId: 6ffeded5-b99b-4a1f-9795-bafe17252919
  modified: 2026-09-23T16:46:23.021Z
---

13.09.2026, signalé par l'autre fenêtre avant la bascule : le commit portait
encore les deux fichiers du 12.09 à 08h57 (475 portes, 1 710 verts, 1 173
rouges), alors que la suite jouée sur ce commit même en produit d'autres
(477 / 1 711 / 1 177 / 2 359 sans contrôle). `GateSweepTafel.jsx` les
IMPORTE : ils entrent dans le paquet. Construire sans les régénérer met en
ligne un tableau qui parle d'avant-hier avec l'aplomb du jour même.

Ils sont RÉÉCRITS par la suite à chaque passage (`erzeugtAm` change toujours),
donc ils traînent en permanence comme « modifiés » dans l'arbre partagé, et
les copies des différentes fenêtres se contredisent. Aucune ne fait foi.

**Why:** ce qui part en production doit être exactement ce qui est poussé ; et
un tableau de diagnostic qui montre les chiffres d'hier est pire qu'absent, il
rassure.

**How to apply:** dans le worktree de déploiement, la suite complète les
régénère d'elle-même (elle contient `gate-sweep.test.js` et
`seiten-abdeckung.test.js`). Après le `vitest run` et AVANT le build définitif :
`git status` dans le worktree ; si les deux JSON diffèrent, les commiter DEPUIS
le worktree (`git push origin HEAD:v2-socle`), puis reconstruire. Ne jamais
recopier la version d'un autre arbre : on ne sait pas de quel code elle parle.
Ensuite, au retour dans l'arbre partagé : `git fetch` + `git reset --soft
origin/v2-socle`, puis `git reset HEAD -- src/diagnose/*.json` pour désindexer
ce que le déplacement de branche a mis en scène — sans jamais toucher aux
fichiers des autres fenêtres.
**Contre-cas mesuré le 23.09 (bascule e32e85e4, paquet bhP0ixiH) :** la
régénération de l'arbre propre peut être PIRE que la version commitée.
`seiten-abdeckung.json` y est tombé de 162 verts / 0 non joué à 95 verts /
301 non joués (durchAnker 469 → 0), parce que ses preuves
`docs/AUTOPILOT/VT2609/PROBE/BEWEIS-BE-*.jsonl` n'étaient pas suivies par git :
absentes d'un arbre neuf, elles se lisent « non joué ». Avant de commiter un
JSON régénéré, comparer sa ligne `summe` à celle du commit ; si la baisse vient
de fichiers d'entrée absents (et non du code), garder la version commitée
(`git checkout --` dans l'arbre de déploiement seulement), reconstruire, et
prévenir la fenêtre qui produit ces preuves de les commiter.

Lié : [[deploiement-arbre-propre]], [[ne-pas-ecraser-l-autre-fenetre]], [[arbre-partage-avec-proprietaire]].
