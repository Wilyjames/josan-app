# B.ma2 — fusion prod d853e899c1 dans ma-chat-plus — (b) 3f75cbe94 et (a) ma-chat-plus-t2 c4832d03e — C.rel-dt

## VERDICT : ACCEPTÉ, pour les deux têtes
- **Résolution du seul conflit** (MaChatSchichten.jsx, ligne du nom) : `<MitgliedPastille …/>{m.vonName}<StatusPuce …/>`. La pastille de t-2 et la puce de t-1 sont gardées toutes les deux, et le résultat est identique en (a) et en (b).
- **La fusion n'ajoute rien d'autre.** Écart contre la fusion automatique (merge-tree des deux parents) : la résolution du conflit, plus une ligne du TABLEAU (b) ou ANKER-APP-A-POSER (a).
- **(a) ne contient aucun fichier vocal** : ni chat/sprache, ni ChatSprache, ni la migration 20261108220200, et aucune mention dans MaChatSchichten. (a) = 9b0b65c98 (t-1 + t-1b + t-2) + prod.
- **Affichage** (`bubn.mjs`). Le balisage est rendu par les vrais composants (renderToStaticMarkup de MitgliedPastille et StatusPuce), puis injecté dans un vrai fil avec la CSS réelle, sur 320 et 375, en clair et en sombre, pour (a) et (b) : **8/8**.
  - Aucun chevauchement entre pastille, nom et puce ; rien hors de la bulle, rien de coupé, aucun défilement horizontal.
  - Pastille 20×20, visible (zoom ×2) : un nom long passe à la ligne et la puce prend sa propre ligne ; un nom court et sa puce tiennent sur une ligne.
- **Bancs**, avec leser-anker-poser ⑬ (ANKER régénéré) : chat + ma-chat-plus donnent 400/400 en (b) et 385/385 en (a).
- **ESLint (porte ny6r)** : `eslint .` = 200 en (b), 200 en (a), 200 en prod d853e899c1 (180 erreurs, 20 avertissements).

## Observation, hors lot (défaut déjà présent en prod)
À 320 px, l'en-tête du fil Abteilung est écrasé : `.cfh-titel` ne fait que 36 px de large, et « Direkt an die Abteilung — nur sie und die Geschäftsführung lesen mit. » s'empile mot par mot. C'est identique en prod d853e899c1, sur l'ancienne tête 28e81fc140 et sur (a) comme (b) (`filkopf.mjs`, `kopf-prod.png`). Ce n'est pas causé par ce lot.
