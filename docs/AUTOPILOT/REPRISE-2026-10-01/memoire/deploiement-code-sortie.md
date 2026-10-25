---
name: deploiement-code-sortie
description: ⚠ Ne jamais lire le code de sortie des tests à travers un TUBE — un build rouge est parti en production le 12.08
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 6edc0525-b977-4d59-87c1-5246e1ca689c
  modified: 2026-09-13T18:03:25.713Z
---

`npx vitest run 2>&1 | tail -6 && npm run deploy` **ne protège rien** : dans un
pipeline shell, `$?` et le `&&` portent sur le DERNIER maillon (`tail`), pas sur
vitest. Le 12.08.2026 un build avec **5 tests rouges** est ainsi parti en
production (`index-BXy0fOd-.js`).

**Why:** la casse était bénigne ce jour-là (deux étiquettes non traduites,
attrapées par le garde-fou i18n), mais rien ne garantit que la prochaine le
soit. La règle « tests verts + build propre, puis deploy » de
[[deploiement-toujours-moi]] ne vaut que si le vert est réellement constaté.

**How to apply:** rediriger vers un fichier et lire le code de sortie nu —
`npx vitest run > "$SCRATCH/vitest.log" 2>&1; echo "EXIT=$?"` — puis `tail` le
fichier. Même chose pour `npm run lint`. Ne déployer qu'après avoir VU `EXIT=0`.
Lié : [[banc-nest-pas-navigateur]], [[verification-navigateur-piege]].

**13.09.2026 — DEUX AUTRES FAÇONS DE LIRE UN FAUX VERDICT, payées le même soir :**
- **Ne JAMAIS éditer une source pendant que la suite tourne.** vitest importe
  les fichiers au fil des minutes : ceux lus avant l'édition testent l'ancien
  code, ceux lus après le neuf, et un fichier lu PENDANT une écriture rend une
  erreur de lecture qui ressemble à un défaut (un `readFileSync` qui échoue au
  milieu d'un banc). Fait deux fois dans la soirée. Quand une édition s'impose,
  arrêter la suite (`TaskStop`) et la relancer propre : quatorze minutes
  perdues valent mieux qu'un verdict illisible.
- **Une tâche de fond dont la dernière commande est un `tail` rend le code de
  sortie du `tail`.** La notification annonce « exit code 0 » sur une suite qui
  porte un rouge. Le résumé de la tâche ne fait jamais foi : lire le fichier.
