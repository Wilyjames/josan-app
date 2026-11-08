# PREUVE · dispoteam-modern-browser ② · acc675dbd6 (51zk)
- Tête coord/dispoteam-browser-stabil b75c70ee0a = acc675dbd6 (banc, +19 −3) + une ligne de TABLEAU. patch-id 9ca4578625cb, conforme au RENDU.
- Merge-tree contre fcb152fd5a : propre. ESLint 0. Aucune borne montée, aucun retry, aucun skip. Les attentes portent sur un état, avec le délai Playwright par défaut.
- Le fichier entier passe : 8 verts + 1 skipped (DT_FOTOS).
- Mutants sur ② :
  - M2, untenRef toujours vrai (« ↓ neue Nachrichten » jamais affiché) → ROUGE, tué.
  - M1, onZitat sans scrollIntoView (DispoTeamPanel:500) → VERT, SURVIT. Il survit aussi avec le banc de base fe359b50aa, donc le défaut est hérité.
    Cause : a5 (qui cite a4) suit directement a4, donc a4 est déjà visible avant le clic. « im Blick » ne prouve pas « Zitat rollt zum Original ».
  - M4, scrollIntoView retardé de 400 ms → VERT. Même cause. Une fois M1 corrigé, l'attente « 5 images immobiles » pourrait passer avant le début du défilement. Le risque est un rouge, pas un faux vert.
- Verdict :
  - La stabilisation est ACCEPTÉE : la course est réelle, le correctif est à la source.
  - Majeur hérité : ② n'éprouve pas le saut vers la citation.
  - Correctif demandé, dans le même banc : éloigner a4 du champ avant le clic (fil en haut, ou citation loin de son original), affirmer `!imBlick` avant le clic, et attendre que a4 soit visible ET immobile.

## ⑧ · 4d11602dc4 (9r8b)
- Diff contre la base 8af76ac805 : le banc (+45) et une ligne de TABLEAU, rien d'autre. ESLint 0.
- Fichier entier : 9 verts + 1 skip.
- Mutants, 2/2 tués :
  - M1 (onZitat sans scrollIntoView) : ROUGE ;
  - M4 (défilement retardé de 400 ms) : ROUGE.
- M6 (défilement instantané en block:start) reste vert. C'est un comportement équivalent (le saut a bien lieu), pas un défaut.
- Verdict : **Majeur hérité M1 LEVÉ**. Le banc ② + ⑧ est ACCEPTÉ.
