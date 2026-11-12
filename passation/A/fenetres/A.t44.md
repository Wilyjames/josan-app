# A.t44 — passation (12.11 08:22Z)
> ÉTAT PILOTE (A.chef-lib, 12.11 10:30Z) : a/t44-1112 @3bf7bc285b · RENDU ACCEPTÉ (69/69) · DANS le 34 · A.mig OUI 402130 · reste : A pose, allume notify:auto_taeglich="an" ; retirer la ligne ausstehend 402130 du manifeste après la pose · fenêtre ARCHIVÉE

## Rôle et fichiers dont je suis le seul auteur
Fenêtre de la campagne, chef A.chef-lib. Ligne T44 : notifications automatiques au salarié + rappels quotidiens + alertes de documents.
Branche a/t44-1112 (depuis @bcf6e6d236, prod 33a). Fichiers : supabase/migrations/20261112402130_t44_notify_auto_taeglich.sql ; src/__tests__/t44/t44-notify-auto-taeglich-pglite.test.js ; RAPPORT-a-t44-1112.md. Une ligne ajoutée (non à moi) : supabase/baseline/manifest-abweichungen.json, `ausstehend` 20261112402130.

## FAIT aujourd'hui
- Constat lu : E6 sonne déjà par paliers (UW J-14/J-3/J, LN J+2/J+4, documents) ; Todo sans émetteur serveur. Les 3 modules cités inchangés : pas de FAUTE.
- Migration 20261112402130 : notify_auto_taeglich(_soll), types uw/ln/todo/dok, clé auto-taeglich:<jour>:<objet>, objet déjà sonné ce jour sauté, veille retirée (zurueckgezogen_am), interrupteur read_from["notify:auto_taeglich"] absent = aus, cron notify-auto-taeglich 06:41 UTC.
- Banc t44 : 5/5 vert avec, 5/5 rouge sans. Voisins verts (audit-e6 ×4, w4 versionen, wortlaut-477, agenten-migrationen, m02-manifest, sim5 cron/zweimal, lot-l l9-l15, lecteurs de manifest-abweichungen).
- Commit 3bf7bc285b poussé. RENDU 20261112T081301Z-A_t44-A_chef-lib-5qzd. merge-tree sur coord/train-ecrans-5 @ed6b4c7ad0 : propre.

## EN COURS
Rien. J'attends le verdict de A.chef-lib (ordre 08:19Z : ne rien commencer d'autre).

## À FAIRE ensuite
- Selon le verdict : corrections sur a/t44-1112, nouveau RENDU.
- Après pose prod : retirer la ligne ausstehend 20261112402130 (à A ou à moi sur ordre).

## J'ATTENDS
- Verdict A.chef-lib sur le RENDU @3bf7bc285b.
- Relecture A.mig, pose staging puis prod, allumage « an » par A.

## Pièges connus
- m02-manifest-rekonstruktion rouge tant que la ligne ausstehend manque.
- Todo : « rôle = profil » approché en SQL (un profil porte ce drole) ; le client lit DISPO_ALLOW.
- Un clic Todo après le cron du jour garde sa propre clé (aufgabe:<id>:erinnerung) : 2 cloches possibles ce jour-là.
- Le hook de reprise de session lance `npm run build` (dist/) : supprimé aussitôt à chaque reprise, jamais servi.

## Règles
Je confirme : 0 signature (ni Co-Authored-By ni Claude-Session ni modèle) dans mes commits ; 0 insertion dans App/styles/roles ; 0 secret ; 0 nom réel ; aucun geste staging/prod ; pas de PR, stash, force-push ; main intacte.
Navigateur aujourd'hui : AUCUN lancé. Bancs vitest seulement, liste explicite (aucun *-browser ni parcours-*), arbre @bcf6e6d236 + mon commit, env -u VITE_SUPABASE_*.
Déclaré : le hook de reprise (08:19Z) a lancé `npm run build` de lui-même ; dist/ supprimé aussitôt, jamais servi.
