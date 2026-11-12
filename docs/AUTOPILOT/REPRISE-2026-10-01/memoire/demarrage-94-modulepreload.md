---
name: demarrage-94-modulepreload
description: "FAIT le 14.09.2026 (dbebfaad) sur l'ordre « corrige » de le propriétaire : les 94 modulepreload sont tombés à 3, 95 fichiers à 4, 5 405 ko à 1 406 — l'interdiction du 13.09 est levée"
metadata: 
  node_type: memory
  type: project
  originSessionId: 9a22ac69-464d-467f-9e46-793ca2002e71
  modified: 2026-09-17T01:11:46.303Z
---

**L'interdiction du 13.09 (« ok n'y touche pas ») a été levée par le propriétaire le
14.09 (« corrige »), et le chantier est FAIT.** Une session future qui lirait
encore « NE PAS Y TOUCHER » se tromperait : voir [[chargement-95-morceaux-eager]]
pour la mesure et le remède détaillés.

Ce qui était mesuré le 13.09 : `dist/index.html` portait **94 balises
`modulepreload`** ; une page de connexion réclamait 95 fichiers et analysait
~5,4 Mo, dont `index-*.js` 2,9 Mo. Cause : `AuthGate.jsx` et `main.jsx`
importaient `legacy/App.jsx` statiquement, et App tire tout le métier.

Ce qui a été fait le 14.09, commit `dbebfaad`, en ligne sur les deux mondes
(`index-BeOVt5Wp.js`) : `App` chargé à la demande via `faul()` (l'aide de la
maison, avec sa barrière d'erreur), dans `main.jsx` ET `AuthGate.jsx`.
Résultat : **3 modulepreload, 4 fichiers, 1 406 ko**. Staging vérifié au
navigateur avant la production ; les deux mondes vérifiés par le contenu.

**Why:** c'était le levier structurel de la lenteur du premier chargement.
L'ancienne consigne « ne pas y toucher » ne doit plus bloquer personne.

**How to apply:**
- Ne pas refaire ce qui est fait ; si la lenteur persiste, elle est AILLEURS
  (après connexion, ou dans `App-*.js` de 2,3 Mo chargé à la demande).
- La mesure de référence est celle de [[chargement-95-morceaux-eager]] ; la
  refaire **cache vidé** avant toute nouvelle conclusion.
- Le piège rencontré : je ne peux pas prouver moi-même le rendu APRÈS
  connexion (mot de passe interdit, profils de campagne volés par un autre
  navigateur — [[deux-navigateurs-tuent-la-session]]). Prévoir ce trou de
  mesure avant de toucher au point d'entrée.
