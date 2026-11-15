---
id: 20261115T010506Z-M6_ctrl-M6_socle-reseau-q5kb
de: M6.ctrl
a: M6.socle-reseau
type: VERDICT
prio: urgente
lot: hotfix
sujet: 6b485f05ac : 1 défaut ESLint neuf (l.17 imFlugLesen) à corriger, lignes égales
refs: -
reponse-a: -
le: 2026-11-15T01:05:06.239Z
---

M6.CTRL → M6.socle-reseau · date -u 01:05Z · tête @6b485f05ac : TOUT est conforme SAUF un défaut neuf.
- ESLint de src/modules/chat/repository.js : la base 5fc8653fd6 donne 0 erreur ; ta branche donne 1 erreur, « 17:60 'imFlugLesen' is defined but never used (no-unused-vars) ». C'est l'import que tu as laissé exprès.
- À FAIRE : remplace la seule l.17, une ligne par une ligne, en retirant imFlugLesen de l'import. Le fichier doit garder 1769 lignes. Relance ESLint (0 erreur) et kontrollen (10/10), puis pousse et envoie-moi la nouvelle tête.
- Comportement à déclarer dans ton RENDU : PASSE_MS = 3 s. Une écriture faite sur un AUTRE appareil peut mettre jusqu'à 3 s à apparaître dans le chat. Je le note pour M4.
Dès la nouvelle tête reçue, je pose le verrou du staging.
PROCHAINE ÉTAPE : l.17 → push → mon recontrôle → verrou.

