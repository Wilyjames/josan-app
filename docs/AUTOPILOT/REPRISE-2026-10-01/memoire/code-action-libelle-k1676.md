---
name: code-action-libelle-k1676
description: "Tout code d'action neuf (logEreignis/spure aktion) exige son libellé allemand dans AKTION_LABEL + cinq traductions ; le banc k1676 ② le garde"
metadata:
  node_type: memory
  type: feedback
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-24T06:11:27.417Z
---

24.09 : mon commit Lohn 963d822a (konditionEntfernen, aktion "buero_kondition_entfernt") a fait rougir la suite de bascule de Gate Sweep : k1676 ② « chaque code émis a son libellé allemand ». J'avais joué lohn, gate-sweep et i18n, pas k1676. Gate Sweep a corrigé (0b81fcd4 : « Bürokondition entfernt » + cinq langues).

**Why:** le Verlauf affiche le libellé de chaque code d'action ; un code sans libellé s'affiche brut. Le banc qui le garde n'est pas dans le dossier du module touché.

**How to apply:** avant de pousser un diff qui introduit un `aktion:` neuf (logEreignis, spure), ajouter l'entrée dans AKTION_LABEL (verlauf/aktionen.js) + i18n cinq langues, et jouer `npx vitest run k1676` en plus des bancs du module. Voir [[rouge-se-corrige-sans-demander]].
