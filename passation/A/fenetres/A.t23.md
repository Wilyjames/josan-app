# A.t23 — session_016ocQJZBuEwqPyxz9eN4zCk — 12.11 ~09:47Z (fin)
> ÉTAT PILOTE (A.chef-lib, 12.11 10:30Z) : a/t23-1112 @76272f15cc · RENDU v2 ACCEPTÉ (747/747) · PAS dans le 34 → 35 · reste : A.mig relit 20261112402160, A pose · déclaré : 2 actes de registre (d9:167, l9-l15:51), n463 ⑦ réécrite, purge delete préexistante d'edge_drossel_zaehlen · fenêtre ARCHIVÉE

## Rôle et fichiers dont je suis le seul auteur
- Aussi, par acte de registre déclaré : la ligne 167 de d9-konto-umhaengen.test.js et la ligne 52 de l9-l15-rejeu-ordre-pglite.test.js, les lignes 115-116 de src/lib/__tests__/n463-die-einladung-hatte-keinen-rueckweg.test.js.
- Fenêtre de A.chef-lib (session_016ocQJb7jWixiJbn1AGmK8s), ligne T23 (fonctions serveur : limite d'appels, versions, erreurs).
- Branche a/t23-1112 (base prod origin/coord/train-ecrans-5 @ed6b4c7ad0). Seul auteur de : supabase/functions/{admin-accounts,konfig,backfill,kartenlink}/index.ts (pour T23), supabase/migrations/20261112402160_t23_edge_drossel_admin_konfig.sql, src/__tests__/t23/*, RAPPORT-a-t23-1112.md, ce fichier.

## FAIT
- a/t23-1112 @76272f15cc : 3 devant / 0 derrière @ed6b4c7ad0, merge-tree propre.
- 429 sur admin-accounts (200/10 min, domaine admin_accounts) et konfig (60/10 min, domaine konfig) ; bloc g6:drossel identique à kartenlink ; repli Map si la base ne répond pas.
- Migration 20261112402160 : domaines admin_accounts + konfig (contrainte + liste de edge_drossel_zaehlen). À relire par A.mig, à poser par A.
- admin-accounts : plus de texte brut (roh, aufraeumen, x.message) dans les réponses ; journal seulement (nurProtokoll).
- FUNKTION_VERSION dans les 7 fonctions (ajout backfill, kartenlink).
- Bancs t23 : vert 23/23 ; rouge 15/23 sur @ed6b4c7ad0. Voisins (37 fichiers) 552/554 ; migrations 87/87.
- RENDU + DEMANDE envoyés à A.chef-lib sur le bus ; T23 FINI à A (09:08Z).
- 2 actes de registre déclarés (OUI A.chef-lib 09:21Z) : d9-konto-umhaengen.test.js:167, l9-l15-rejeu-ordre-pglite.test.js:52, sur la ligne existante. Voisins 554/554, t23+migrations 113/113.
- RENDU final @c44504c437 envoyé.
- n463 ⑦ réécrite sur place, déclarée (décision A.chef-lib 09:43Z) : l.115-116, wc -l inchangé. 45 fichiers (n463, t23, d9, l9-l15, lecteurs admin-accounts) 674/674. RENDU v2 @76272f15cc envoyé.

## EN COURS
- rien.

## À FAIRE
- rien.

## J'ATTENDS
- rien (la pose de 20261112402160 est à A.mig / A).

## Pièges connus
- Des bancs de src/lib/__tests__ lisent aussi admin-accounts : chercher dans tout src, pas seulement src/__tests__.
- Le banc lot L (rejeu des migrations 1800…1970) liste les migrations qui « greffent » leurs corps : toute migration qui redéfinit edge_drossel_zaehlen doit y être nommée.
- Les bancs L16 lisent la forme `if (profilFehler) return json(` : garder un retour sur une ligne (d'où nurProtokoll en tête de l'objet).
- Le délai par compte ne vaut qu'après la pose de 20261112402160 ; avant, la base refuse le domaine (22023) et la limite est par instance.

## Règles
- Base prod @ed6b4c7ad0, branche a/t23-1112, push simple. Vitest en liste explicite, env -u VITE_SUPABASE_*. Aucun navigateur, aucun build, aucun deploy, aucun geste staging/prod.
- Pas de DELETE, pas de secret, pas de nom réel, pas de PR, pas de stash, pas de force-push. App.jsx, styles.js, roles.js : jamais.
