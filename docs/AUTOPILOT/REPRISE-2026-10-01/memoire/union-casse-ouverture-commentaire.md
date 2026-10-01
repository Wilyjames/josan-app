---
name: union-casse-ouverture-commentaire
description: "Fusionner styles.js ou i18n.auto.js par union de conflit perd l'ouverture d'un commentaire CSS (ligne commune hors conflit) et pose des clés en double — vérifier postcss.parse et dédoublonner après chaque union"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 33aff0b5-b813-476f-ac3e-8f088232a30f
  modified: 2026-09-30T15:57:58.113Z
---

Quand deux branches ajoutent chacune un bloc qui COMMENCE par la même ligne (`/* ====…` dans styles.js, ou la tête d'un bloc de langue dans i18n.auto.js), git sort cette ligne commune du conflit ; l'union des deux côtés garde alors le premier bloc entier et le second SANS son ouverture : le texte du commentaire devient du CSS (« Unknown word ANKER-… », postcss), et sept bancs de rendu tombent au chargement de la feuille. Vu le 30.09.2026 sur F2 (ANKER-F2-UNTERKUNFT-ENTSCHEIDUNG) et, avant, par E4 sur ANKER-Z5-BUEROKALENDER. Même union sur i18n.auto.js : une clé posée par deux agents apparaît deux fois (15 puis 10 doublons le 30.09).

**Why:** l'union est le bon outil (rien ne se perd), mais elle ne connaît pas la syntaxe ; le défaut est silencieux jusqu'au banc.

**How to apply:** après chaque union de styles.js, jouer `scratchpad/styles-kommentar-reparieren.mjs <branches…>` (remet l'ouverture manquante devant chaque en-tête `== ANKER-… ==`, puis parse la feuille avec postcss) ; après chaque union de i18n.auto.js, jouer `i18n-doppel.mjs` (garde la première traduction, nomme les divergences) puis `i18n-nachtragen.mjs <branches…>` (repose toute clé qu'une branche portait et que la tête a perdue). Ne jamais retirer une écriture UNKNOWN (errno -4094) sur ces gros fichiers : c'est un verrou passager, réessayer suffit. Voir [[reprise-30-09-soir]].
