---
name: ne-pas-ecraser-l-autre-fenetre
description: "Ordre de le propriétaire (12.09.2026) — ne jamais écraser ce qu'une autre fenêtre modifie dans l'arbre partagé ; git add explicite, jamais -A, et relire git status avant d'écrire"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 65928afb-ad44-4261-8c2f-8e6a2dfbf098
  modified: 2026-09-12T05:02:36.928Z
---

le propriétaire, le 12.09.2026 : « attention n ecrase plus ce que l autre modifie ».
Deux fenêtres travaillent dans le MÊME arbre (C:\Users\wilfr\josan-app) : l'une
programme, l'autre vérifie. Les fichiers modifiés par l'autre sont vivants et
non commités ; un `git add -A`, un `git checkout --`, un `Write` sur un fichier
qu'elle tient, et son travail disparaît sans trace.

**Why:** un travail non commité n'a pas de filet. Et une correction écrasée ne
se voit pas : l'autre fenêtre croit avoir réparé, la production ne porte rien,
et personne ne comprend pourquoi le défaut revient.

**How to apply:**
- `git status --short src/` AVANT toute écriture dans l'arbre partagé ; si le
  fichier visé y figure, NE PAS l'écrire — le signaler à l'autre fenêtre.
- `git add <chemins explicites>` toujours. Jamais `-A`, jamais `.`, jamais
  `git commit -a`. Jamais `git checkout --` ni `git restore` sur un fichier
  qu'on n'a pas soi-même modifié.
- Mes territoires par accord : `docs/ANFORDERUNGEN-WORTLAUT.md`, les recettes
  `scripts/v10/schirm/proben/rz-*`, les rapports `docs/AUTOPILOT/V10/`. Le
  reste de `src/` appartient à la fenêtre qui programme, SAUF ordre direct de
  le propriétaire — et même alors, seulement sur un fichier qu'elle ne tient pas.
- Un fichier peut CESSER d'être modifié entre deux regards (elle revient en
  arrière pour refaire autrement). Ne jamais conclure d'un `git status` ancien.

**Le piège jumeau, mesuré le même jour :** une clause du Wortlaut décrivait un
remède comme fait alors que l'autre fenêtre l'avait défait entre-temps.
Rectifiée aussitôt. Une clause ne décrit jamais du code qui n'existe pas ; si
le correctif n'est pas commité et déployé, la clause le dit.

Lié : [[arbre-partage-avec-proprietaire]], [[correctif-non-deploye]],
[[dokumentation-chronik-konzept]].
