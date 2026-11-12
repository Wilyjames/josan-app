# A.t23 — session_016ocQJZBuEwqPyxz9eN4zCk — 12.11 ~09:55Z

## Rôle et fichiers dont je suis le seul auteur
- Fenêtre de A.chef-lib (session_016ocQJb7jWixiJbn1AGmK8s), ligne T23 (fonctions serveur : limite d'appels, versions, erreurs).
- Branche a/t23-1112 (base prod origin/coord/train-ecrans-5 @ed6b4c7ad0). Seul auteur de : supabase/functions/{admin-accounts,konfig,backfill,kartenlink}/index.ts (pour T23), supabase/migrations/20261112402160_t23_edge_drossel_admin_konfig.sql, src/__tests__/t23/*, RAPPORT-a-t23-1112.md, ce fichier.

## FAIT
- a/t23-1112 @89085e332d : 1 devant / 0 derrière @ed6b4c7ad0, merge-tree propre.
- 429 sur admin-accounts (200/10 min, domaine admin_accounts) et konfig (60/10 min, domaine konfig) ; bloc g6:drossel identique à kartenlink ; repli Map si la base ne répond pas.
- Migration 20261112402160 : domaines admin_accounts + konfig (contrainte + liste de edge_drossel_zaehlen). À relire par A.mig, à poser par A.
- admin-accounts : plus de texte brut (roh, aufraeumen, x.message) dans les réponses ; journal seulement (nurProtokoll).
- FUNKTION_VERSION dans les 7 fonctions (ajout backfill, kartenlink).
- Bancs t23 : vert 23/23 ; rouge 15/23 sur @ed6b4c7ad0. Voisins (37 fichiers) 552/554 ; migrations 87/87.
- RENDU + DEMANDE envoyés à A.chef-lib sur le bus.

## EN COURS
- rien.

## À FAIRE
- Si A.chef-lib accepte : rien de mon côté (le patch des 2 bancs est le sien ou celui de leur auteur).

## J'ATTENDS
- A.chef-lib : retouche de 2 bancs qui ne sont pas à moi (d9-konto-umhaengen.test.js:167, l9-l15-rejeu-ordre-pglite.test.js:51), patch exact dans le message DEMANDE.

## Pièges connus
- Le banc lot L (rejeu des migrations 1800…1970) liste les migrations qui « greffent » leurs corps : toute migration qui redéfinit edge_drossel_zaehlen doit y être nommée.
- Les bancs L16 lisent la forme `if (profilFehler) return json(` : garder un retour sur une ligne (d'où nurProtokoll en tête de l'objet).
- Le délai par compte ne vaut qu'après la pose de 20261112402160 ; avant, la base refuse le domaine (22023) et la limite est par instance.

## Règles
- Base prod @ed6b4c7ad0, branche a/t23-1112, push simple. Vitest en liste explicite, env -u VITE_SUPABASE_*. Aucun navigateur, aucun build, aucun deploy, aucun geste staging/prod.
- Pas de DELETE, pas de secret, pas de nom réel, pas de PR, pas de stash, pas de force-push. App.jsx, styles.js, roles.js : jamais.
