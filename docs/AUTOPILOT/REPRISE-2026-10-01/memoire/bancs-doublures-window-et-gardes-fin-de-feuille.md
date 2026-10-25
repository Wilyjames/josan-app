---
name: bancs-doublures-window-et-gardes-fin-de-feuille
description: "Deux pièges de banc du 30.09 — jsPDF veut atob/btoa sur la doublure de window ; le garde D1 lit styles.js jusqu'à la FIN et compte le mot !important même en commentaire"
metadata:
  node_type: memory
  type: reference
  originSessionId: 59825252-f399-4bbe-b0b6-8d4f3a41edfb
  modified: 2026-09-29T22:58:22.298Z
---

① Une doublure `vi.stubGlobal("window", {...})` qui ne porte pas `atob`/`btoa` fait tomber le VRAI moteur PDF au chargement : `TypeError: Cannot read properties of undefined (reading 'bind')` dans `jspdf/src/libs/AtobBtoa.js`. jsPDF lie ces fonctions sur l'objet global qu'il trouve. Ajouter à la doublure `atob: (s) => globalThis.atob(s), btoa: (s) => globalThis.btoa(s)`. C'est mesuré dans f1-das-dokument-geht-hinaus.

② `d1-entscheidungsfeld-21-09-ac23` ④ découpe styles.js de « D1 · 29.09.2026 » jusqu'à la FIN de la feuille, et y cherche le MOT `!important` dans le texte brut, commentaires compris. Tout bloc ajouté après D1 hérite de ce garde : écrire « aucune cascade forcee » plutôt que « aucun !important » dans un commentaire. Le bloc de P2 le faisait rougir depuis a54b211d, corrigé dans 67f3246f. Les autres gardes (p0, p2, charte4b, f4) comptent les `!important` sans les commentaires.

③ Rappel du même soir : styles.js est un gabarit (pas d'accent grave ni de `${` dans un bloc, voir [[styles-js-est-un-gabarit]]). Et un script node passé par `-e` en bash perd ses `${…}` : écrire le script dans un fichier (Write) puis `node fichier.mjs` (voir [[bash-heredoc-barres]]).
