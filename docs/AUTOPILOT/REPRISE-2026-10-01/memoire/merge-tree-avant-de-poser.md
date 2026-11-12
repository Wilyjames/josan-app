---
name: merge-tree-avant-de-poser
description: "Avant de commiter sur des fichiers que des agents non fusionnés ont touchés, jouer git merge-tree contre leurs têtes finales et poser ses ajouts sur des lignes à part"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 59825252-f399-4bbe-b0b6-8d4f3a41edfb
  modified: 2026-09-29T22:58:15.950Z
---

Quand des agents de l'autre fenêtre ont fini mais ne sont pas encore fusionnés (branches `worktree-wf_*`), leurs hunks et les miens se rencontrent au moment de l'intégration. Le 30.09 (commit c9d831a8), S1/L1/P1 avaient inséré des lignes JUSTE APRÈS celles que je modifiais dans zusatz.js, woche.js, SchichtDetail.jsx et pdf.js.

**Why:** git déclare conflit dès que deux changements se touchent (ligne modifiée contre insertion adjacente). Une ligne inchangée entre les deux suffit à fusionner proprement. le propriétaire a demandé explicitement si j'étais « synchrone avec les autres fenêtres » parce qu'elles travaillaient sur les mêmes fichiers.

**How to apply:**
- Demander à la fenêtre voisine les TÊTES FINALES des agents (pas leurs commits intermédiaires).
- Comparer les zones : `git diff -U0 $(git merge-base HEAD <tête>) <tête> -- <fichier> | grep "^@@"` contre `git diff -U0 HEAD -- <fichier>`.
- Laisser intacte la ligne qu'un agent prolonge, et poser son ajout sur une ligne à part, avant elle (par exemple `if (txt(z.betra)) return false;` avant la ligne qu'S1 suivait).
- Après le commit : `git merge-tree --write-tree --name-only --no-messages <mon-sha> <tête>` pour chaque tête et pour origin/v2-socle. Envoyer le résultat fichier par fichier avec le sha.
- Les ajouts de fin de fichier (styles.js, Wortlaut, i18n.auto.js) restent en conflit d'union : c'est attendu, la fenêtre voisine les réunit.

Voir aussi [[arbre-partage-avec-proprietaire]], [[deploiement-prevenir-les-autres-fenetres]].
